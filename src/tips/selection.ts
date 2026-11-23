import { game, get, lib, ui, _status } from "noname";
import { setPrompts, type PromptItem, type PromptType } from "./prompt.js";

/**
 * 选牌 / 选目标联动。
 *
 * 目标：玩家每勾选 / 取消一张牌（或一个目标），角色上的提示立刻跟随；
 * 选择结束（确认 / 取消 / 超时 / 自动结算）自动收尾。
 *
 * 挂载点（都是 `lib.hooks` 的追加数组，不覆盖引擎已有逻辑，见 `game/index.js:829-842`）：
 * - `checkEnd`（`game/index.js:7476`）：每次 `game.check()` 后 diff `ui.selected.cards` /
 *   `ui.selected.targets`；此时 class 与选中集都已更新（`game/check.js:42-85` 先跑完）；
 * - `uncheckEnd`（`game/index.js:7550`）：只在 `args.length === 3`（全量 teardown）时收尾。
 *
 * 刻意**不用** `event.custom.add.card`：引擎在 `chooseCard` 里用它刷 promptbar 计数器
 * （`content.ts:7848-7852`），覆盖会打断 `0/2` 显示；也**不用** `checkCard`（每张候选牌回调一次）。
 */

export interface SelectionPromptContext {
	event: GameEvent;
	/** 发起选择的角色 */
	player: Player;
	/** 当前候选牌（与 `game/check.js:115` 同口径：`event.player.getCards(event.position || "h")`） */
	candidates: Card[];
	/** 当前已选牌（`ui.selected.cards` 快照） */
	selected: Card[];
	/** 当前候选目标（可点选 / 已选中的角色） */
	targetCandidates: Player[];
	/** 当前已选目标（`ui.selected.targets` 快照） */
	targets: Player[];
	/** 本次 diff 发生变化的牌 */
	changed: Card[];
}

/** 一张牌算到哪些角色头上；返回 null / undefined / [] 表示这张牌不归任何人 */
export type SelectionAssign = (card: Card, ctx: SelectionPromptContext) => Player | Player[] | null | undefined;

/** 角色提示：cards 是按 assign 聚合到该角色名下的已选牌（可能为空，来自 extraTargets） */
export type SelectionPlayerText = (player: Player, cards: Card[], ctx: SelectionPromptContext) => string | null | undefined;

/** 候选目标自身的提示（对应旧 `filterTarget` 里的写法） */
export type SelectionTargetText = (target: Player, ctx: SelectionPromptContext) => string | null | undefined;

/** 一条角色提示；同一角色要显示多条时给不同 id */
export interface SelectionPromptItem {
	id?: string;
	text: string;
	type?: PromptType;
	keepOnLeave?: boolean;
}

export interface SelectionPromptEntry {
	player: Player;
	items: SelectionPromptItem[];
}

export interface SelectionPromptOptions {
	id: string;
	/** 绑定到具体事件；与 `match` 二选一 */
	event?: GameEvent;
	/** 未绑定事件时，用谓词匹配引擎自建的选择（如 enable 技能的 `filterCard` / `filterTarget`） */
	match?: (event: GameEvent) => boolean;
	/** ① 牌 → 角色。缺省：所有已选牌归给 `event.player` */
	assign?: SelectionAssign;
	/**
	 * ② 角色 → 文本（聚合）。同一角色多条来源用 `<br>` 连接。
	 * 只在 `assign` 聚合出至少一张牌时调用；没有已选牌时不会调用（要显示「0 张」状态，
	 * 用 `extraTargets` 返回该角色，框架会以空数组调用 `playerText`）。
	 */
	playerText?: SelectionPlayerText;
	/** ③ 候选目标 → 文本（对应旧 `filterTarget` 里的副作用） */
	targetText?: SelectionTargetText;
	/** ④ 不依赖牌的额外角色 */
	extraTargets?: (ctx: SelectionPromptContext) => Player[];
	/** ⑤ 完全自定义，优先级最高；返回完整计划时忽略 ①~④ */
	plan?: (ctx: SelectionPromptContext) => SelectionPromptEntry[];
	/**
	 * 候选牌自身提示（对应旧 `filterCard` 里的副作用）。
	 * 对 `ctx.candidates`（`event.player.getCards(position)` 的全部牌）调用，**不按 `filterCard` 过滤** ——
	 * 与旧写法一致（旧代码在 `filterCard` 里遍历全部手牌加提示）。只想标记可选牌的话，
	 * 在回调里自己判断 `card.classList.contains("selectable")` 或 `get.selectableCards()`。
	 */
	cardText?: (card: Card, ctx: SelectionPromptContext) => string | null | undefined;
	/**
	 * 结束回调（ok / cancel / 超时 / 惰性清扫都会调用一次）。
	 * 入参是 `{ ...ctx, result }`；`ctx.selected` / `ctx.targets` 会在 `result` 可用时
	 * 用 `result.cards` / `result.targets` 回填（自动确认路径下 `ui.selected` 会先被清空）。
	 */
	onEnd?: (ctx: SelectionPromptContext & { result: any }) => void;
}

export interface SelectionPromptSession {
	/** 立即结束并清理（正常结束会自动调用） */
	stop(): void;
	readonly active: boolean;
}

interface Session {
	opts: SelectionPromptOptions;
	owner: string;
	event: GameEvent | null;
	appliedPlayers: Map<Player, string>;
	appliedCards: Map<Card, string>;
	touchedPlayers: Set<Player>;
	touchedCards: Set<Card>;
	lastSelected: Set<Card>;
	/** 最近一次应用时的上下文（`onEnd` 用；`game.uncheck()` 会先清空 `ui.selected`） */
	lastContext: SelectionPromptContext | null;
	/** `match` 形式：一次选择结束后保留会话，等下一次匹配事件 */
	persistent: boolean;
	ended: boolean;
	/** 回调抛错的日志只打一次（`plan` / `playerText` 是调用方代码） */
	errorLogged: boolean;
}

/** dev 计数（`window.whichWayTipsStats.selection`） */
export const selectionStats = { sessions: 0, registered: 0, applies: 0, playerWrites: 0, cardWrites: 0 };

const sessions: Session[] = [];

/** 把一组提示序列化成稳定字符串，用于「内容没变就不写 DOM」 */
function serialize(items: PromptItem[]): string {
	return items
		.map(item => `${item.id ?? ""}\u0000${item.type ?? ""}\u0000${item.keepOnLeave ? "1" : "0"}\u0000${item.text}`)
		.sort()
		.join("\u0001");
}

function buildContext(session: Session, event: GameEvent): SelectionPromptContext {
	const player = event.player as Player;
	const position = typeof event.position === "string" && event.position ? event.position : "h";
	const candidates = player ? player.getCards(position) : [];
	const selected = ui.selected.cards.slice();
	const targets = ui.selected.targets.slice();
	//目标候选与 game.Check.target 的 items 同口径（game/check.js:130-146）：
	//有 filterTarget 时是 game.players（deadTarget 时加 game.dead），而不是「只挑 selectable」——
	//旧写法（char_2012_typhon.ts:79-80）连「不是合法目标」都要显示，过滤掉非 selectable 会少提示。
	const card = get.card();
	const includeDead = !!event.deadTarget || !!(card && get.info(card)?.deadTarget);
	//目标阶段是否已经真正开始：`game.Check.target` 会给合法目标加 `selectable`；
	//选牌阶段 `ok` 为 false，`game.uncheck("target")` 会把它们摘掉（game/index.js:7398-7399, 7524-7529）。
	//没有这个门控，`targetText` 会在选牌阶段就显示目标提示，与旧 `filterTarget` 的时机不一致。
	const targetPhaseActive = (game.players ?? []).some(target => {
		const el = target as unknown as HTMLElement;
		return !!el.classList?.contains("selectable") || !!el.classList?.contains("selected");
	});
	const targetCandidates =
		typeof event.filterTarget === "function" && targetPhaseActive
			? (game.players ?? []).concat(includeDead ? (game.dead ?? []) : [])
			: [];
	const changed: Card[] = [];
	const last = session.lastSelected;
	for (const card of selected) if (!last.has(card)) changed.push(card);
	for (const card of last) if (!selected.includes(card)) changed.push(card);
	return { event, player, candidates, selected, targets, targetCandidates, changed };
}

/** ①~④ 的默认计划：牌 → 角色 → 文本 */
function buildPlan(opts: SelectionPromptOptions, ctx: SelectionPromptContext): SelectionPromptEntry[] {
	const groups = new Map<Player, Card[]>();
	const texts = new Map<Player, string[]>();
	const pushText = (target: Player, text: string | null | undefined) => {
		if (!text) return;
		const list = texts.get(target) ?? [];
		list.push(text);
		texts.set(target, list);
	};
	if (ctx.selected.length) {
		for (const card of ctx.selected) {
			const assigned = opts.assign ? opts.assign(card, ctx) : ctx.player;
			const players = assigned == null ? [] : Array.isArray(assigned) ? assigned : [assigned];
			for (const target of players) {
				if (!(target as unknown as HTMLElement).parentNode) continue;
				const list = groups.get(target) ?? [];
				list.push(card);
				groups.set(target, list);
			}
		}
		for (const [target, cards] of groups) pushText(target, opts.playerText?.(target, cards, ctx));
	}
	if (opts.targetText) {
		for (const target of ctx.targetCandidates) pushText(target, opts.targetText(target, ctx));
	}
	if (opts.extraTargets) {
		for (const target of opts.extraTargets(ctx) ?? []) {
			if (groups.has(target)) continue;
			if (!(target as unknown as HTMLElement).parentNode) continue;
			pushText(target, opts.playerText?.(target, [], ctx));
		}
	}
	const entries: SelectionPromptEntry[] = [];
	for (const [target, list] of texts) {
		entries.push({ player: target, items: [{ id: opts.id, text: list.join("<br>"), type: "character" }] });
	}
	return entries;
}

function applyPlayers(session: Session, entries: SelectionPromptEntry[]) {
	const next = new Map<Player, PromptItem[]>();
	for (const entry of entries) {
		const items = next.get(entry.player) ?? [];
		for (const item of entry.items) {
			const normalized: PromptItem = {
				id: item.id ?? session.opts.id,
				text: item.text,
				type: item.type ?? "character",
				keepOnLeave: item.keepOnLeave === true,
			};
			//同一角色同 id 只保留一条（`set()` 本身也按 id 去重，这里先归一化，保证序列化键稳定）
			const index = items.findIndex(current => current.id === normalized.id);
			if (index < 0) items.push(normalized);
			else items.splice(index, 1, normalized);
		}
		next.set(entry.player, items);
	}
	const nextKeys = new Map<Player, string>();
	for (const [target, items] of next) nextKeys.set(target, serialize(items));
	//该角色退出本次计划：清掉
	for (const target of Array.from(session.appliedPlayers.keys())) {
		if (nextKeys.has(target)) continue;
		setPrompts(target, session.owner, []);
		session.appliedPlayers.delete(target);
	}
	//只写内容真的变了的角色
	for (const [target, key] of nextKeys) {
		if (session.appliedPlayers.get(target) === key) continue;
		setPrompts(target, session.owner, next.get(target)!);
		selectionStats.playerWrites++;
		session.appliedPlayers.set(target, key);
		session.touchedPlayers.add(target);
	}
}

function applyCards(session: Session, ctx: SelectionPromptContext) {
	if (!session.opts.cardText) return;
	const next = new Map<Card, PromptItem[]>();
	for (const card of ctx.candidates) {
		const text = session.opts.cardText(card, ctx);
		if (text) next.set(card, [{ id: session.opts.id, text, type: "card" }]);
	}
	const nextKeys = new Map<Card, string>();
	for (const [card, items] of next) nextKeys.set(card, serialize(items));
	for (const card of Array.from(session.appliedCards.keys())) {
		if (nextKeys.has(card)) continue;
		setPrompts(card, session.owner, []);
		session.appliedCards.delete(card);
	}
	for (const [card, key] of nextKeys) {
		if (session.appliedCards.get(card) === key) continue;
		setPrompts(card, session.owner, next.get(card)!);
		selectionStats.cardWrites++;
		session.appliedCards.set(card, key);
		session.touchedCards.add(card);
	}
}

function applySession(session: Session, event: GameEvent) {
	const ctx = buildContext(session, event);
	const entries = session.opts.plan ? session.opts.plan(ctx) : buildPlan(session.opts, ctx);
	selectionStats.applies++;
	applyPlayers(session, entries);
	applyCards(session, ctx);
	session.lastSelected = new Set(ctx.selected);
	session.lastContext = ctx;
}

/**
 * 会话计数：
 * - `registered`：会话总数（常驻 `match` 会话空闲时也算，用来区分「没注册」和「注册了没匹配」）；
 * - `sessions`：当前正在跟随事件的会话数（常驻 `match` 会话空闲时不计）。
 */
function syncSessionStats() {
	selectionStats.registered = sessions.length;
	selectionStats.sessions = sessions.filter(session => !!session.event && !session.ended).length;
}

/** 清掉本会话写过的提示与本次事件的跟随状态；常驻会话可以继续匹配下一次事件 */
function resetSession(session: Session) {
	for (const target of session.touchedPlayers) setPrompts(target, session.owner, []);
	for (const card of session.touchedCards) setPrompts(card, session.owner, []);
	session.touchedPlayers.clear();
	session.touchedCards.clear();
	session.appliedPlayers.clear();
	session.appliedCards.clear();
	session.lastSelected = new Set();
	session.lastContext = null;
	session.event = null;
	session.errorLogged = false;
	syncSessionStats();
}

/** 一次选择结束：清提示、回调 `onEnd`；会话本身是否保留由调用方决定 */
function finishEvent(session: Session) {
	const event = session.event;
	const ctx = session.lastContext;
	resetSession(session);
	if (event && session.opts.onEnd) {
		try {
			//`ui.click.ok/cancel` 会先 `game.uncheck()`（清空 `ui.selected`）再触发 `uncheckEnd`，
			//所以这里用最近一次 `checkEnd` 的快照，而不是重新 buildContext。
			//自动确认 / 托管路径下，默认 checkEnd 钩子可能已经 ok 并清空 ui.selected，
			//lastContext 里看不到最终选择 —— 以 result 为准回填一次。
			const base = ctx ?? buildContext(session, event);
			const result = event.result;
			const selected = Array.isArray(result?.cards) && result.cards.length ? result.cards.slice() : base.selected;
			const targets = Array.isArray(result?.targets) && result.targets.length ? result.targets.slice() : base.targets;
			session.opts.onEnd({ ...base, selected, targets, result });
		} catch (error) {
			console.error("[WhichWayTips] bindSelectionPrompt onEnd 出错", error);
		}
	}
}

/** 彻底移除会话（`stop()` / 事件绑定会话结束 / 建场重置） */
function disposeSession(session: Session) {
	if (session.ended) return;
	finishEvent(session);
	session.ended = true;
	const index = sessions.indexOf(session);
	if (index >= 0) sessions.splice(index, 1);
	syncSessionStats();
}

/**
 * 尝试把会话绑定到当前事件。
 *
 * 关键：常驻 `match` 会话可能卡在**之前某个 `chooseToUse`** 上 —— 那个事件既没走到
 * `uncheckEnd`，`result` 又是 undefined（例如被自动结算 / 中途取消但没写 result）。
 * 旧实现只按 `result !== undefined` 判断，会一直 `continue`，之后所有事件都匹配不上。
 * 这里改为：只要旧事件**已经不是当前事件**（`_status.event !== session.event`）就收尾，
 * 常驻会话随即尝试匹配当前事件。
 */
function tryMatch(session: Session, event: GameEvent): boolean {
	if (session.event) {
		if (session.event === event) return true;
		//旧事件仍是当前事件（例如嵌套 check）：先不动
		if (session.event.result === undefined && _status.event === session.event) return false;
		if (session.persistent) finishEvent(session);
		else {
			disposeSession(session);
			return false;
		}
	}
	//已经结算的事件不再匹配：否则常驻会话会在 uncheckEnd 收尾后，被同一事件后续的
	//checkEnd 重新挂上并再次触发 onEnd（实测 phase4 单次完成出现 2 条 onEnd）
	if (event.result !== undefined) return false;
	if (!session.opts.match?.(event)) return false;
	session.event = event;
	syncSessionStats();
	return true;
}

function onCheckEnd(event: GameEvent, _info: any) {
	if (_status.video || !game.me) return;
	if (!event || typeof event.isMine !== "function" || !event.isMine()) return;
	for (const session of sessions.slice()) {
		if (session.ended) continue;
		if (!tryMatch(session, event)) continue;
		try {
			applySession(session, event);
		} catch (error) {
			//`plan` / `playerText` 是调用方代码：这里抛错会顺着 callHook 掀掉引擎的
			//`game.check()`（整次选牌卡死），所以必须自己吃掉；同一事件只打一次日志。
			if (!session.errorLogged) {
				session.errorLogged = true;
				console.error(`[WhichWayTips] bindSelectionPrompt "${session.opts.id}" 应用提示出错`, error);
			}
		}
	}
}

function onUncheckEnd(event: GameEvent, args: string[]) {
	if (_status.video) return;
	if (!Array.isArray(args) || args.length !== 3) return;
	for (const session of sessions.slice()) {
		if (session.event !== event) continue;
		if (session.persistent) finishEvent(session);
		else disposeSession(session);
	}
}

function ensureHooks() {
	const hooks = lib.hooks as any;
	const key = Symbol.for("whichWayTips.selection.hooks");
	if (hooks[key]) return;
	hooks[key] = true;
	hooks.checkEnd.push(onCheckEnd);
	hooks.uncheckEnd.push(onUncheckEnd);
}

/**
 * 绑定一次选牌 / 选目标联动。
 * @param opts 选项；`event` 与 `match` 至少给一个
 * @returns 会话句柄（`stop()` 立即收尾）
 */
export function bindSelectionPrompt(opts: SelectionPromptOptions): SelectionPromptSession {
	if (!opts.event && !opts.match) throw new Error("[WhichWayTips] bindSelectionPrompt 需要 event 或 match");
	ensureHooks();
	const session: Session = {
		opts,
		owner: `selection:${opts.id}`,
		event: opts.event ?? null,
		appliedPlayers: new Map(),
		appliedCards: new Map(),
		touchedPlayers: new Set(),
		touchedCards: new Set(),
		lastSelected: new Set(),
		lastContext: null,
		persistent: !opts.event,
		ended: false,
		errorLogged: false,
	};
	sessions.push(session);
	syncSessionStats();
	return {
		stop() {
			disposeSession(session);
		},
		get active() {
			return !session.ended;
		},
	};
}

/**
 * 建场重置：清掉所有会话写过的提示。
 *
 * ⚠️ 常驻 `match` 会话（`bindSelectionPrompt({ match })`）必须**保留**：
 * 它们通常在 `packs` 阶段的模块顶层注册，而 `onArenaReady` 是**开局建场时**才触发
 * （`lib.arenaReady` 在 `ui.create.arena()` 里排空，见 `apps/core/noname/ui/create/index.js:3133`），
 * 此时销毁会话会让「模块顶层注册」的联动在这一整局里彻底失效（且没有任何报错）。
 * 常驻会话只做 `finishEvent`（清提示、丢事件、保留会话本身），下一次匹配照常工作。
 */
export function resetSelectionPrompts(): void {
	for (const session of sessions.slice()) {
		if (session.persistent) finishEvent(session);
		else disposeSession(session);
	}
}

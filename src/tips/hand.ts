import { game, get, lib } from "noname";
import { cancelFrame, isCardInHand, nextFrame, setPrompts, type PromptItem } from "./prompt.js";
import { consumeHandRules, type HandPromptContext, type HandPromptRule } from "./rules.js";

/**
 * 手牌规则调度器。
 *
 * 职责：
 * 1. 监听每个玩家的 `node.handcards1/2`（`library/element/player.js:57-58`），把一次变更里的
 *    `added` / `removed` 收集成差集；
 * 2. 下一帧（rAF）合并后，只对**新增 / 移走**的牌求值，不遍历没变的牌；
 * 3. 通过 `prompt.ts` 的 `setPrompts(card, "rule:<id>", items)` 写入，容器复用、内容不变不碰 DOM。
 *
 * 依赖方向：`hand.ts → prompt.ts → vue`，不反向依赖 `index.ts`，避免与 `nonameEx` 成环。
 */

const OWNER_PREFIX = "rule:";

/** 一次手牌差集 */
export interface HandChangeInfo {
	player: Player;
	/** 变更后的手牌（`getCards("h")` 快照） */
	hand: Card[];
	/** 新增的牌；`full` 为 true 时等于当前手牌 */
	added: Card[];
	/** 移走的牌；`full` 为 true 时为空 */
	removed: Card[];
	/** 是否是一次全量重算（手动 `refreshHand` / 建场重置 / 技能变化） */
	full: boolean;
}

/** dev 计数（`window.whichWayTipsStats.hand`） */
export const handStats = { refresh: 0, cardEvaluations: 0 };

/** 已注册的规则（id → rule） */
const rules = new Map<string, HandPromptRule>();
/** 手牌变化订阅者 */
const listeners = new Set<(info: HandChangeInfo) => void>();

let observer: MutationObserver | null = null;
const watched = new WeakSet<HTMLElement>();
let frame: number | null = null;
/** 待刷新的玩家 → 本帧内的差集 */
const pendingPlayers = new Map<Player, { added: Set<Card>; removed: Set<Card> }>();
/** 待全量重算的玩家 */
const pendingFull = new Set<Player>();

function allPlayers(): Player[] {
	return (game.players ?? []).concat(game.dead ?? []);
}

function isCardNode(node: Node): node is Card {
	return node.nodeType === 1 && !!(node as HTMLElement).classList?.contains("card");
}

function isInPosition(card: Card, position: "h" | "hs"): boolean {
	if (isCardInHand(card)) return true;
	return position === "hs" && get.position(card) === "s";
}

/** 监听所有玩家的手牌容器（新玩家 / 新容器在下一次 flush 时补挂） */
function ensureObserver() {
	if (typeof MutationObserver !== "function") return;
	observer ??= new MutationObserver(onRecords);
	for (const player of allPlayers()) {
		for (const node of [player.node?.handcards1, player.node?.handcards2]) {
			if (!node || watched.has(node)) continue;
			observer.observe(node, { childList: true });
			(node as any).__wwHandOwner = player;
			watched.add(node);
		}
	}
}

function onRecords(records: MutationRecord[]) {
	for (const record of records) {
		const player = (record.target as any).__wwHandOwner as Player | undefined;
		if (!player) continue;
		let entry = pendingPlayers.get(player);
		if (!entry) {
			entry = { added: new Set(), removed: new Set() };
			pendingPlayers.set(player, entry);
		}
		for (const node of Array.from(record.addedNodes)) {
			if (isCardNode(node)) entry.added.add(node);
		}
		for (const node of Array.from(record.removedNodes)) {
			if (isCardNode(node)) entry.removed.add(node);
		}
	}
	scheduleFlush();
}

function scheduleFlush() {
	if (frame != null) return;
	frame = nextFrame(() => {
		frame = null;
		flush();
	});
}

function flush() {
	ensureObserver();
	const entries = new Map(pendingPlayers);
	const full = new Set(pendingFull);
	pendingPlayers.clear();
	pendingFull.clear();
	const players = new Set<Player>([...full, ...entries.keys()]);
	for (const player of players) {
		refreshPlayer(player, full.has(player) ? undefined : entries.get(player));
	}
}

/**
 * 刷新一个玩家：全量（entry 缺省）或只处理差集。
 */
function refreshPlayer(player: Player, entry?: { added: Set<Card>; removed: Set<Card> }) {
	if (!player?.node) return;
	handStats.refresh++;
	const full = !entry;
	const diff = entry ?? { added: new Set<Card>(), removed: new Set<Card>() };
	for (const rule of rules.values()) {
		const owner = OWNER_PREFIX + rule.id;
		if (rule.playerFilter && !rule.playerFilter(player)) {
			//规则不适用于该角色：把之前写过的提示收掉（全量时扫手牌；差集时只处理本帧碰到的牌）
			if (full) {
				for (const card of player.getCards("hs")) setPrompts(card, owner, []);
			} else {
				for (const card of diff.added) setPrompts(card, owner, []);
				for (const card of diff.removed) setPrompts(card, owner, []);
			}
			continue;
		}
		const position = rule.position ?? "h";
		const hand = player.getCards(position);
		const ctx: HandPromptContext = { player, hand, reason: full ? "reset" : "handChange" };
		//全量：扫当前所有牌；差集：只算本帧新增的牌
		const targets = full ? hand : Array.from(diff.added).filter(card => isInPosition(card, position));
		for (const card of targets) {
			handStats.cardEvaluations++;
			//单条规则抛错不能中断整批刷新
			try {
				const text = rule.filter(card, player) ? rule.text(card, player, ctx) : null;
				if (text) {
					const item: PromptItem = { id: rule.id, text, type: "card", keepOnLeave: rule.keepOnLeave === true };
					setPrompts(card, owner, [item]);
				} else {
					setPrompts(card, owner, []);
				}
			} catch (error) {
				console.error(`[WhichWayTips] handRule "${rule.id}" 求值出错`, error);
			}
		}
		if (full) continue;
		//移走的牌：没声明保留、且确实已不在手牌区（排除 handcards1 ↔ handcards2 的内部移动）
		for (const card of diff.removed) {
			if (rule.keepOnLeave) continue;
			if (isCardInHand(card)) continue;
			setPrompts(card, owner, []);
		}
	}
	const info: HandChangeInfo = {
		player,
		hand: player.getCards("h"),
		added: full ? player.getCards("h") : Array.from(diff.added),
		removed: full ? [] : Array.from(diff.removed),
		full,
	};
	for (const listener of Array.from(listeners)) {
		try {
			listener(info);
		} catch (error) {
			console.error("[WhichWayTips] onHandChange 回调出错", error);
		}
	}
}

/** 清掉某条规则已写入的所有提示（注销规则时用） */
function clearRule(id: string) {
	const owner = OWNER_PREFIX + id;
	for (const player of allPlayers()) {
		for (const card of player.getCards("hs")) setPrompts(card, owner, []);
	}
}

/**
 * 注册一条手牌规则（运行期）。
 * @returns 注销函数
 */
export function registerHandRule(rule: HandPromptRule): () => void {
	if (rules.has(rule.id)) console.warn(`[WhichWayTips] handRule "${rule.id}" 重复注册，后者覆盖前者`);
	rules.set(rule.id, rule);
	refreshHand();
	return () => {
		rules.delete(rule.id);
		clearRule(rule.id);
	};
}

/** 手动重算：不传 player 则全场重算 */
export function refreshHand(player?: Player): void {
	if (player) pendingFull.add(player);
	else for (const current of allPlayers()) pendingFull.add(current);
	scheduleFlush();
}

/** 手牌变化统一回调（已按玩家合并、按差集触发） */
export function onHandChange(fn: (info: HandChangeInfo) => void): () => void {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

/** 建场重置：清待处理队列、重新挂监听、全场重算 */
export function resetHandPrompts(): void {
	pendingPlayers.clear();
	pendingFull.clear();
	if (frame != null) {
		cancelFrame(frame);
		frame = null;
	}
	ensureObserver();
	refreshHand();
}

/**
 * 技能增删会改变 `playerFilter` 的结果（`player.hasSkill(...)`），
 * 这里挂一次性的全局钩子，把该玩家的规则重算一遍。
 * `lib.hooks` 的数组与 `defaultHooks` 共享引用，push 不可回滚，所以用全局标记防重复。
 */
function ensureSkillHooks() {
	const key = Symbol.for("whichWayTips.hand.skillHooks");
	const hooks = lib.hooks as any;
	if (hooks[key]) return;
	hooks[key] = true;
	hooks.addSkillCheck.push((_skill: string, player: Player) => refreshHand(player));
	hooks.removeSkillCheck.push((_skill: string, player: Player) => refreshHand(player));
}

ensureSkillHooks();
consumeHandRules(registerHandRule);

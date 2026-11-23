import { onArenaReady, onSetDev } from "../hooks/index.js";
import { whichWayAPIOverride } from "../override/index.js";
import { lib, game, ui, get, ai, _status } from "noname";
import { addPromptTo, removePromptsFrom, promptStats } from "./prompt.js";
import { handStats, onHandChange as onHandChangeImpl, refreshHand as refreshHandImpl, registerHandRule, resetHandPrompts } from "./hand.js";
import type { HandChangeInfo } from "./hand.js";
import type { HandPromptRule } from "./rules.js";
import { bindSelectionPrompt as bindSelectionPromptImpl, resetSelectionPrompts, selectionStats } from "./selection.js";
import type { SelectionPromptOptions, SelectionPromptSession } from "./selection.js";

type delPromptFitler = boolean | ((event: GameEvent, trigger: delTrigger, player: Player) => boolean);

type autoDelPrompt = {
	card: Record<string, delPromptFitler>;
	player: Record<string, delPromptFitler>;
};
type delTrigger =
	| "addGroup"
	| "addNature"
	| "checkBegin"
	| "checkCard"
	| "checkTarget"
	| "checkButton"
	| "checkEnd"
	| "uncheckBegin"
	| "uncheckCard"
	| "uncheckTarget"
	| "uncheckButton"
	| "uncheckEnd"
	| "checkOverflow"
	| "checkTipBottom"
	| "checkDamage1"
	| "checkDamage2"
	| "checkDamage3"
	| "checkDamage4"
	| "checkDie"
	| "checkUpdate"
	| "checkSkillAnimate"
	| "addSkillCheck"
	| "removeSkillCheck"
	| "refreshSkin";

/**
 * 需要「全场扫描」的 trigger。
 *
 * 这几个的语义是「只要 id 命中就清，不管提示挂在哪张牌 / 哪个角色上」——
 * 例如 `char_2012_typhon.ts:79-80` 把提示挂在**目标角色**上、靠 `uncheckBegin` 清除，
 * 如果按 `event.player` 做实体定位，目标角色上的提示就会漏清。
 *
 * 其余 16 个 trigger 走「按实体定位」，只扫参数里那张牌 / 那个角色上的登记，
 * 避免 `checkCard` 对每张候选牌都回调一次时退化成 O(P·H²)。
 */
const GLOBAL_DEL_TRIGGERS = new Set<delTrigger>([
	"addGroup",
	"addNature",
	"checkBegin",
	"checkEnd",
	"uncheckBegin",
	"uncheckEnd",
	"checkOverflow",
	"refreshSkin",
]);

/** 从 hook 参数里取出「被操作的实体」（Card / Player）；取不到返回 null */
function resolveDelEntity(trigger: delTrigger, args: any[]): Card | Player | null {
	switch (trigger) {
		case "checkCard":
		case "uncheckCard":
		case "checkTarget":
		case "uncheckTarget":
		case "checkButton":
		case "uncheckButton":
		case "checkUpdate":
		case "checkTipBottom":
		case "checkSkillAnimate":
			return (args[0] as Card | Player) ?? null;
		case "checkDamage1":
		case "checkDamage2":
		case "checkDamage3":
		case "checkDamage4":
		case "checkDie":
		case "addSkillCheck":
		case "removeSkillCheck":
			return (args[1] as Card | Player) ?? null;
		default:
			return null;
	}
}

/** 从 hook 参数里取出「当前事件」；取不到时回退到 `_status.event` */
function resolveDelEvent(trigger: delTrigger, args: any[]): GameEvent | null {
	switch (trigger) {
		case "checkBegin":
		case "checkEnd":
		case "uncheckBegin":
		case "uncheckEnd":
		case "checkDamage1":
		case "checkDamage2":
		case "checkDamage3":
		case "checkDamage4":
		case "checkDie":
			return (args[0] as GameEvent) ?? null;
		case "checkCard":
		case "uncheckCard":
		case "checkTarget":
		case "uncheckTarget":
		case "checkButton":
		case "uncheckButton":
			return (args[1] as GameEvent) ?? null;
		default:
			return (_status.event as GameEvent) ?? null;
	}
}

class WhichWayTips {
	registerHook(name: delTrigger, fn?: (triggerName: delTrigger, ...args: [GameEvent, Card, Player, any]) => any) {
		if (!fn) fn = this._hookTriggerDefaultFunc;
		if (this.triggerHooks[name]) {
			console.warn(`[WhichWayTips] hook ${name} already registered`);
			return;
		}
		this.triggerHooks[name] = fn;
		//@ts-ignore
		if (lib.hooks[name]) lib.hooks[name].push((...args) => fn(name, ...args));
		else throw new Error(`[WhichWayTips] hook ${name} not found`);
	}

	private _hookTriggerDefaultFunc(triggerName: delTrigger, ...args: any[]) {
		whichWayTips._dispatch(triggerName, ...args);
	}

	/**
	 * 自动清除的分发入口。
	 *
	 * 24 个 trigger 分两类：
	 * - **全局触发**（`GLOBAL_DEL_TRIGGERS`）：语义是「id 命中就清」，保持旧的全量扫描；
	 * - **实体触发**：只扫参数里那个卡牌 / 角色上的登记，避免 `checkCard` 每张牌回调一次时
	 *   退化成 O(P·H²)。
	 */
	private _dispatch(triggerName: delTrigger, ...args: any[]) {
		const prompts = this.autoDelPrompt;
		if (!prompts) return;
		if (Object.keys(prompts.card).length === 0 && Object.keys(prompts.player).length === 0) return;
		const event = resolveDelEvent(triggerName, args);
		if (!event) return;
		if (GLOBAL_DEL_TRIGGERS.has(triggerName)) {
			this._sweepAll(event, triggerName);
			return;
		}
		const entity = resolveDelEntity(triggerName, args);
		if (!entity) return;
		this._sweepEntity(entity, event, triggerName);
	}

	/** 旧的「全场扫描」：只给全局 trigger 用，语义与改造前一致 */
	private _sweepAll(event: GameEvent, triggerName: delTrigger) {
		const prompts = this.autoDelPrompt;
		const pendingDelete = { player: new Set<string>(), card: new Set<string>() };
		for (const char of game.players.concat(game.dead)) {
			for (const id in prompts.player) {
				const filter = prompts.player[id];
				if (filter === true || (typeof filter === "function" && filter(event, triggerName, char))) {
					this.removePrompt(char, id);
					pendingDelete.player.add(id);
				}
			}
			for (const card of char.getCards("h")) {
				for (const id in prompts.card) {
					const filter = prompts.card[id];
					if (filter === true || (typeof filter === "function" && filter(event, triggerName, char))) {
						this.removePrompt(card, id);
						pendingDelete.card.add(id);
					}
				}
			}
		}
		for (const id of pendingDelete.player) delete prompts.player[id];
		for (const id of pendingDelete.card) delete prompts.card[id];
	}

	/** 新的「按实体扫描」：只扫参数指向的卡牌 / 角色上的登记 */
	private _sweepEntity(entity: Card | Player, event: GameEvent, triggerName: delTrigger) {
		const regs = this.entityRegs.get(entity);
		if (!regs) return;
		const kind = this.isPlayer(entity) ? "player" : "card";
		const owner = (this.isPlayer(entity) ? entity : get.owner(entity as Card)) as Player | undefined;
		for (const [id, filter] of Array.from(regs)) {
			if (!this.autoDelPrompt[kind][id]) {
				regs.delete(id);
				continue;
			}
			if (filter !== true && !(typeof filter === "function" && filter(event, triggerName, owner as Player))) continue;
			this.removePrompt(entity, id);
			regs.delete(id);
			delete this.autoDelPrompt[kind][id];
		}
	}

	getID(el: Card | Player): string {
		//@ts-ignore
		return get.itemtype(el) === "player" ? el.playerid : el.cardid;
	}

	registerDel(el: Card | Player, del: delTrigger, id: string, filter?: delPromptFitler) {
		const isPlayer = this.isPlayer(el);
		this.autoDelPrompt ??= { player: {}, card: {} };
		this.autoDelPrompt[isPlayer ? "player" : "card"][id] = filter || true;
		let regs = this.entityRegs.get(el);
		if (!regs) {
			regs = new Map();
			this.entityRegs.set(el, regs);
		}
		regs.set(id, filter || true);
		if (!this.triggerHooks[del]) this.registerHook(del);
	}

	isPlayer: (el: Card | Player) => boolean = el => get.itemtype(el) === "player";

	/**
	 * 在卡牌 / 角色上添加一条提示（同 id 则更新文本）。
	 *
	 * 提示的 DOM 与样式由 `src/tips/promptSJZX.vue` 组件负责（原 `css/extension.css` 里的
	 * `.promptSJZX` 系列已挪进该组件，`.promptSJZX-Wrapper` 也由组件渲染 —— 不会再出现
	 * "只挂了 `.promptSJZX`、导致 `.promptSJZX-Wrapper .promptSJZX` 匹配不上"的情况），
	 * 这里只负责登记与（配合 `registerDel` 的）自动清除。
	 *
	 * **卡牌提示默认「离手自动清除」**：卡牌离开手牌区（进弃牌堆 / 装备区 / 判定区 / 牌堆 / 特殊区…）后，
	 * 该牌上所有未声明保留的提示都会被清掉；需要让提示跟着牌走时把 `keepOnLeave` 传 `true`。
	 *
	 * @param el 目标卡牌 / 角色
	 * @param str 提示内容（按 HTML 渲染，与改造前 `innerHTML` 一致）
	 * @param id 提示 id，缺省用内容本身；同 id 视为更新
	 * @param del 自动清除的触发时机
	 * @param keepOnLeave 仅对卡牌提示有意义：离开手牌区后是否保留，默认 false（自动清除）
	 */
	addPrompt(el: Card | Player, str: string, id?: string, del?: delTrigger, keepOnLeave = false): Card | Player {
		const promptID = id || str;
		addPromptTo(el as unknown as HTMLElement, {
			id: promptID,
			text: str,
			type: this.isPlayer(el) ? "character" : "card",
			keepOnLeave,
		});
		if (del) this.registerDel(el, del, promptID);
		return el;
	}

	/**
	 * 移除卡牌 / 角色上的提示（删空后容器会自动收掉）
	 * @param el 目标卡牌 / 角色
	 * @param id 只移除该 id 的提示；不传则移除全部
	 */
	removePrompt(el: Card | Player, id?: string): Card | Player {
		removePromptsFrom(el as unknown as HTMLElement, typeof id === "string" ? id : void 0);
		return el;
	}

	/**
	 * 声明式手牌规则：作者只描述「哪些牌 / 什么条件 / 显示什么」，
	 * 框架在手牌变动时自动重算，不需要写技能监听手牌。
	 *
	 * 模块顶层（`packs` 阶段）请用 `tips/rules.ts` 的 `handRule`（此时 tips 还没加载）；
	 * 运行期（技能 `init` / `content`）用这个方法。
	 * @returns 注销函数
	 */
	handRule(rule: HandPromptRule): () => void {
		return registerHandRule(rule);
	}

	/** 手牌变化统一回调（已按玩家合并、按差集触发） */
	onHandChange(fn: (info: HandChangeInfo) => void): () => void {
		return onHandChangeImpl(fn);
	}

	/** 手动重算手牌规则；不传 player 则全场重算 */
	refreshHand(player?: Player): void {
		refreshHandImpl(player);
	}

	/**
	 * 绑定一次选牌 / 选目标联动。
	 *
	 * - `assign(card, ctx)`：一张牌算到哪些角色头上（返回数组表示一张牌关联多个角色）；
	 * - `playerText(target, cards, ctx)`：该角色名下已选的牌 → 显示文本；
	 * - `targetText(target, ctx)`：候选目标自身的文本（替代旧 `filterTarget` 里的副作用）；
	 * - `extraTargets(ctx)`：不依赖牌的额外角色；
	 * - `plan(ctx)`：完全自定义（同一角色可给多条不同 id 的提示）。
	 *
	 * 每次 `game.check()` 后按 `checkEnd` 重算，只写内容变化的角色 / 牌；
	 * 确认 / 取消 / 超时 / 自动结算都会自动收尾。
	 * @returns 会话句柄（`stop()` 立即收尾）
	 */
	bindSelectionPrompt(opts: SelectionPromptOptions): SelectionPromptSession {
		return bindSelectionPromptImpl(opts);
	}

	/**
	 * 清理本局运行期状态（建场时由 `onArenaReady` 调用）。
	 *
	 * 只清「登记表」，不动 `lib.hooks` 里已经 push 的 dispatcher（`lib.hooks` 是
	 * `defaultHooks` 的浅拷贝、数组共享引用，push 无法回滚，见 `apps/core/noname/library/index.js:436`）。
	 */
	reset() {
		this.autoDelPrompt = {
			player: {},
			card: {},
		};
		this.entityRegs = new WeakMap();
		resetHandPrompts();
		resetSelectionPrompts();
	}

	autoDelPrompt: autoDelPrompt = {
		player: {},
		card: {},
	};

	/** 实体 → 该实体上登记的 id（只给「实体触发」用；WeakMap 不阻止卡牌 / 角色回收） */
	entityRegs: WeakMap<Card | Player, Map<string, delPromptFitler>> = new WeakMap();

	//@ts-ignore
	triggerHooks: Record<delTrigger, Function> = {};
}

export const whichWayTips = new WhichWayTips();

onSetDev({
	name: "WhichWayTips_dev",
	fn() {
		//@ts-ignore
		window.whichWayTips = whichWayTips;
		//@ts-ignore 容器创建 / 销毁计数，用于验证「不再 destroy→create」
		const stats = promptStats as any;
		stats.hand = handStats;
		stats.selection = selectionStats;
		window.whichWayTipsStats = stats;
	},
});

onArenaReady({
	name: "WhichWayTips_reset",
	fn: () => {
		whichWayTips.reset();
	},
});

/**
 * 战报卡 / 摸牌飞行卡：`card.copy()` 用 `cloneNode(true)`（`apps/core/noname/library/element/card.js:872`），
 * 会把 `.promptSJZX-Wrapper` 一起复制；克隆体不在 `hosts` 里，`removePromptsFrom` 找不到它，
 * 留着就是孤儿 DOM（飞行卡上会重复显示提示）。这里在克隆完成后剥掉提示容器。
 */
const CARD_COPY_HOOK = Symbol.for("whichWayTips.cardCopyHook");
if (!(window as any)[CARD_COPY_HOOK]) {
	(window as any)[CARD_COPY_HOOK] = true;
	whichWayAPIOverride
		.appendHook("lib.element.Card.prototype.copy", {
			after(result: HTMLElement) {
				result?.querySelectorAll?.(".promptSJZX-Wrapper").forEach(node => node.remove());
				return result;
			},
		})
		.catch(error => console.warn("[WhichWayTips] 无法挂载 Card.prototype.copy 清理钩子", error));
}

window.whichWay.register("tips", whichWayTips);

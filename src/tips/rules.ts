/**
 * 手牌提示规则登记队列（零依赖）。
 *
 * 为什么单独一个文件：干员模块在 `packs(新)` 阶段求值（`src/init.js:126`），早于 `tips` 阶段
 * （`src/init.js:141`），此时 `window.whichWay.tips` 还不存在。这里只做「入队」，不碰运行时；
 * `tips` 阶段加载 `hand.ts` 时再把队列取走注册。
 *
 * 用法（干员模块顶层）：
 * ```ts
 * import { handRule } from "../../../tips/rules.js";
 * handRule({
 *   id: "yirenmrfz_tips",
 *   playerFilter: player => player.hasSkill("yirenmrfz"),
 *   filter: card => get.name(card) === "sha",
 *   text: (card, player) => `使用次数:${player.getCardUsable("sha")}`,
 * });
 * ```
 *
 * ⚠ 规则只在「手牌增删 / 技能增删 / 手动刷新」时求值。判定依赖**手牌以外**的状态（本局上一张使用的牌、
 *   使用次数、是否出牌阶段…）时，手牌差集算不出来 —— 必须在那些状态变化处自己调
 *   `whichWayTips.refreshHand(player)`（现成写法见 `char_4170_hdbell.ts` 的〖驼术〗、`char_4098_vvana.ts` 的〖韵脚〗）。
 */

/** 规则求值时的上下文 */
export interface HandPromptContext {
	/** 该规则正在处理的角色 */
	player: Player;
	/** 该角色当前位置的牌（`position: "h"` 时是手牌，`"hs"` 时含特殊区） */
	hand: readonly Card[];
	/** 本次求值原因：手牌变化 / 手动刷新 / 建场重置 */
	reason: "handChange" | "manual" | "reset";
}

/** 一条声明式手牌提示规则 */
export interface HandPromptRule {
	/** 规则 id，同时作为提示 id（同一张牌上同 id 覆盖） */
	id: string;
	/** 只在这些角色上生效；缺省 = 所有角色 */
	playerFilter?: (player: Player) => boolean;
	/** 取牌范围，缺省 `"h"`（手牌）；`"hs"` 含特殊区 */
	position?: "h" | "hs";
	/** 哪些牌需要提示 */
	filter: (card: Card, player: Player) => boolean;
	/** 显示文本；返回 null / undefined / "" 表示这张牌不需要提示 */
	text: (card: Card, player: Player, ctx: HandPromptContext) => string | null | undefined;
	/** 牌离开手牌后是否保留，缺省 false */
	keepOnLeave?: boolean;
}

type HandRuleConsumer = (rule: HandPromptRule) => void;

/** 尚未被 `hand.ts` 接管的规则 */
const pending: HandPromptRule[] = [];
/** `hand.ts` 加载后注册的消费者；之后的规则直接交给它，避免「先 drain、后注册」丢规则 */
let consumer: HandRuleConsumer | null = null;

/**
 * 登记一条手牌规则（模块顶层可调用）。
 *
 * 不假设 `hand.ts` 一定晚于本调用：`hand.ts` 加载时会调用 `consumeHandRules` 接管队列，
 * 之后再登记的规则直接交给它 —— 这样无论 `tips/index.ts` 被哪个阶段先 import，规则都不会丢。
 * @returns 注销函数
 */
export function handRule(rule: HandPromptRule): () => void {
	const dispose = () => {
		(rule as HandPromptRule & { __dispose?: () => void }).__dispose?.();
	};
	if (consumer) {
		(rule as HandPromptRule & { __dispose?: () => void }).__dispose = consumer(rule);
	} else {
		pending.push(rule);
	}
	return () => {
		const index = pending.indexOf(rule);
		if (index >= 0) {
			pending.splice(index, 1);
			return;
		}
		dispose();
	};
}

/**
 * 由 `hand.ts` 调用：接管队列，并把之前排队的规则一次性注册。
 * @param register 注册函数（返回注销函数）
 */
export function consumeHandRules(register: HandRuleConsumer): void {
	consumer = register;
	for (const rule of pending.splice(0, pending.length)) {
		(rule as HandPromptRule & { __dispose?: () => void }).__dispose = register(rule);
	}
}

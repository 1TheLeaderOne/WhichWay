import { createApp, reactive } from "vue";
import type { App } from "vue";
import PromptSJZX from "./promptSJZX.vue";

/**
 * 卡牌 / 角色提示条的创建与维护（基于 `promptSJZX.vue` 组件）。
 *
 * 用法（宿主元素通常是卡牌 / 角色节点本身，它们都是 HTMLDivElement）：
 * ```ts
 * const handle = addPromptTo(card, { id: "shenci", text: "可摸牌", type: "card" });
 * handle.upsert({ id: "shenci", text: "可摸牌（2）", type: "card" }); // 同 id 更新
 * handle.set("rule:foo", [{ id: "foo", text: "…", type: "card" }]);   // 整组替换（只动该 owner）
 * handle.remove("shenci");                                            // 删单条
 * handle.remove();                                                    // 删全部（容器延迟一帧移除）
 * ```
 *
 * 约定：
 * - **同一个宿主元素只有一个容器**（`WeakMap` 缓存），多条提示在容器里依次排列 —— 与改造前的 DOM 结构一致；
 * - **卡牌提示默认「离手自动清除」**：卡牌离开手牌区（进弃牌堆 / 装备区 / 判定区 / 牌堆 / 特殊区…）后，
 *   该牌上所有 `type: "card"` 的提示会被自动清掉；需要让提示跟着牌走时传 `keepOnLeave: true`。
 *   判定口径与引擎 `get.position` 一致（父容器或移动目标带 `handcards` 类），并且只在**曾经在手牌区**
 *   的牌上触发 —— 刚生成、还没进过手牌的牌（如 `directgains` 前的副本）不会被误清；
 * - **删空后延迟一帧再销毁**：`remove()` 删空时不会立刻 `destroy`，而是挂到下一帧；期间只要同 id 又被
 *   `upsert` 回来就取消销毁。这样「先 remove 再 add」的旧写法（`char_252_bibeak.ts:132/137` 等）
 *   不会再把 Vue 实例、`ResizeObserver`、字号缓存整套重建，也就不会闪；
 * - **owner 分组**：每条提示带 `owner`（缺省 `"legacy"`），`set(owner, items)` 只替换自己这一组，
 *   不会误删其它来源（旧接口 / 手牌规则 / 选牌联动）的提示；
 * - 模块只依赖 vue，不 import 扩展内其它模块（避免与 `nonameEx` 形成循环依赖）。
 */

/** 提示条类型：`card` 黑底白字，`character` 黑底红字 */
export type PromptType = "card" | "character";

/** 一条提示 */
export interface PromptItem {
	/** 同一宿主元素内、同一 owner 下的唯一标识（相同 id 视为更新，而非新增） */
	id: string;
	/** 提示内容（按 HTML 渲染，与改造前 `innerHTML` 的行为一致） */
	text: string;
	/** 提示类型 */
	type: PromptType;
	/**
	 * 卡牌离开手牌区时是否保留这条提示（默认 `false`，即自动清除）。
	 * 只对 `type: "card"` 有意义；角色提示不受影响。
	 */
	keepOnLeave?: boolean;
	/**
	 * 归属分组。
	 * - 缺省 `"legacy"`：`whichWayTips.addPrompt()` / `card.addPromptSJZX()` 等旧接口；
	 * - `"rule:<id>"`：手牌规则（`hand.ts`）；
	 * - `"selection:<id>"`：选牌联动（`selection.ts`）。
	 *
	 * `PromptHandle#set(owner, items)` 只替换自己这一组；`remove(id)` 不带 owner 时按 id 跨组删除
	 * （保持旧接口语义）。
	 */
	owner?: string;
}

/** 一个宿主元素上的提示容器句柄 */
export interface PromptHandle {
	/** 容器元素（`.promptSJZX-Wrapper`），已被插入宿主元素内部 */
	readonly el: HTMLElement;
	/** 当前所有提示（每次读取返回快照） */
	readonly items: readonly PromptItem[];
	/** 新增或更新一条提示（owner + id 相同则更新文本 / 类型） */
	upsert(item: PromptItem): void;
	/**
	 * 整组替换某个 owner 的提示：按 id diff，只改变化的条目。
	 * 传空数组等价于「删掉该 owner 的全部提示」（若容器随之删空，则延迟一帧销毁）。
	 */
	set(owner: string, items: readonly PromptItem[]): void;
	/** 删除提示：不传 id 时删除全部；删空后容器会延迟一帧移除 */
	remove(id?: string): void;
	/** 立即销毁整个容器（卸载组件并移除 DOM）；一般不直接调用 */
	destroy(): void;
}

/** 旧接口（`addPrompt` / `addPromptSJZX`）的默认归属 */
export const LEGACY_OWNER = "legacy";

/** dev 计数（`onSetDev` 下挂到 `window.whichWayTipsStats`，用于验证「不再重建容器」） */
export const promptStats = {
	createApp: 0,
	destroy: 0,
	upsert: 0,
	skipped: 0,
	setCalls: 0,
	setDiff: 0,
	deferredDestroy: 0,
};

/** 宿主元素 → 句柄：同一个元素上的提示共用一个容器 */
const hosts = new WeakMap<HTMLElement, PromptHandle>();

/** 宿主元素 → 「离手复核」登记（只有卡牌提示会登记） */
const handGuards = new WeakMap<HTMLElement, { verify: () => void; ref: WeakRef<HTMLElement> }>();

/** 已登记宿主的弱引用（`WeakMap` 无法遍历，这里额外存一份以便统一复核；取不到即已回收） */
const handGuardRefs = new Set<WeakRef<HTMLElement>>();

/** 手牌容器的类名（引擎 `get.position` 判 "h" 的口径） */
const HAND_CLASS = "handcards";

/** 全局共享的手牌容器监听：牌进 / 出手牌都会在这些容器上产生变更 */
let handObserver: MutationObserver | null = null;
/** 复核定时器（同一批变更合并成一次复核） */
let handTimer: number | null = null;

/** 下一帧（rAF 优先；非浏览器环境回退到 setTimeout） */
export function nextFrame(callback: () => void): number {
	if (typeof requestAnimationFrame === "function") return requestAnimationFrame(callback);
	return window.setTimeout(callback, 0);
}

/** 取消 `nextFrame` 排的帧 */
export function cancelFrame(id: number): void {
	if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(id);
	else window.clearTimeout(id);
}

/**
 * 卡牌是否在手牌区。
 *
 * 与引擎 `get.position` 保持一致：移动动画期间（`card.timeout` + `card.destiny`）以**目标容器**为准，
 * 其余时候看当前父容器；容器带 `handcards` 类就算在手牌区。
 * 这里刻意不直接调 `get.position()` —— 它对带 `glows` 类的手牌返回 "s"（特殊区），
 * 会把手牌上被高亮的牌误判成"已离手"。
 *
 * @param el 卡牌元素
 * @returns 是否在手牌区
 */
export function isCardInHand(el: HTMLElement): boolean {
	//@ts-ignore 引擎在移动动画期间挂在牌上的内部字段
	const moving = el.timeout && el.destiny?.classList ? el.destiny : null;
	const container = (moving ?? el.parentNode) as HTMLElement | null;
	return !!container?.classList?.contains(HAND_CLASS);
}

/** 监听所有手牌容器（新玩家 / 新容器会在复核时补挂；重复 observe 同一节点是安全的） */
function observeHandContainers() {
	handObserver ??= new MutationObserver(scheduleHandVerify);
	for (const node of document.querySelectorAll<HTMLElement>(`.${HAND_CLASS}`)) {
		handObserver.observe(node, { childList: true });
	}
}

/**
 * 延迟一帧再复核：引擎整理手牌时会「先摘掉节点再放回」，立即判定会误清提示；
 * 合并同一批变更后统一复核所有登记的牌。
 */
function scheduleHandVerify() {
	if (handTimer != null) return;
	handTimer = window.setTimeout(() => {
		handTimer = null;
		observeHandContainers();
		for (const ref of Array.from(handGuardRefs)) {
			const host = ref.deref();
			if (!host) handGuardRefs.delete(ref);
			else handGuards.get(host)?.verify();
		}
	}, 0);
}

/**
 * 登记某个卡牌宿主的「离手复核」（已在登记则复用）。
 * @param target 卡牌元素
 * @param verify 复核函数
 * @returns 该宿主的弱引用（用于 `destroy` 时从集合里摘掉）
 */
function registerHandGuard(target: HTMLElement, verify: () => void): WeakRef<HTMLElement> {
	const existing = handGuards.get(target);
	if (existing) return existing.ref;
	const ref = new WeakRef(target);
	handGuards.set(target, { verify, ref });
	handGuardRefs.add(ref);
	observeHandContainers();
	return ref;
}

/**
 * 取（必要时创建）某个宿主元素的提示容器。
 * @param target 宿主元素（卡牌 / 角色节点）
 * @returns 容器句柄
 */
export function getPromptHandle(target: HTMLElement): PromptHandle {
	const exists = hosts.get(target);
	if (exists) return exists;

	const state = reactive<{ prompts: PromptItem[] }>({ prompts: [] });
	//组件挂载到游离节点上，再把根元素（`.promptSJZX-Wrapper`）挪进宿主元素，
	//这样 DOM 里不会多出一层无意义的容器
	const container = document.createElement("div");
	const app: App = createApp(PromptSJZX, state);
	app.mount(container);
	promptStats.createApp++;
	const el = container.firstElementChild as HTMLElement;
	target.appendChild(el);

	/** 上次复核时是否在手牌区；只有"曾经在手牌区"的牌才判离手（避免误清刚生成、还没进手牌的牌） */
	let wasInHand = isCardInHand(target);
	/** 延迟销毁的帧 id */
	let destroyFrame: number | null = null;
	/** 是否已销毁（销毁后残留的 handle 调用一律 no-op） */
	let destroyed = false;

	/** 是否还有需要「离手自动清除」的提示 */
	const hasAutoClearPrompt = () => state.prompts.some(prompt => prompt.type === "card" && !prompt.keepOnLeave);

	/** 离手复核：离开手牌区则清掉未声明保留的卡牌提示 */
	const verifyHandLeave = () => {
		if (destroyed) return;
		if (!hasAutoClearPrompt()) return;
		const inHand = isCardInHand(target);
		if (wasInHand && !inHand) {
			state.prompts = state.prompts.filter(prompt => prompt.type !== "card" || prompt.keepOnLeave);
			if (!state.prompts.length) {
				handle.destroy();
				return;
			}
		}
		wasInHand = inHand;
	};

	/** 卡牌提示：登记「离手自动清除」（登记时以当前是否在手牌区为基准） */
	const ensureGuard = (item: PromptItem) => {
		if (item.type !== "card" || item.keepOnLeave || handGuards.has(target)) return;
		wasInHand = isCardInHand(target);
		registerHandGuard(target, verifyHandLeave);
	};

	const cancelScheduledDestroy = () => {
		if (destroyFrame == null) return;
		cancelFrame(destroyFrame);
		destroyFrame = null;
	};

	/** 删空后延迟一帧销毁；同一帧内又被 upsert 回来则取消 */
	const scheduleDestroy = () => {
		if (destroyFrame != null || destroyed) return;
		promptStats.deferredDestroy++;
		destroyFrame = nextFrame(() => {
			destroyFrame = null;
			if (!destroyed && !state.prompts.length) handle.destroy();
		});
	};

	const normalize = (item: PromptItem): PromptItem => ({
		...item,
		owner: item.owner ?? LEGACY_OWNER,
		keepOnLeave: item.keepOnLeave === true,
	});

	const isSameItem = (a: PromptItem, b: PromptItem) => a.text === b.text && a.type === b.type && a.keepOnLeave === b.keepOnLeave;

	const handle: PromptHandle = {
		el,
		get items() {
			return state.prompts.map(prompt => ({ ...prompt }));
		},
		upsert(item) {
			if (destroyed) return;
			cancelScheduledDestroy();
			const next = normalize(item);
			const index = state.prompts.findIndex(current => current.owner === next.owner && current.id === next.id);
			if (index < 0) {
				state.prompts.push(next);
				promptStats.upsert++;
			} else if (isSameItem(state.prompts[index], next)) {
				//内容没变：不标脏响应式数组，Vue 不会重渲染
				promptStats.skipped++;
				return;
			} else {
				state.prompts.splice(index, 1, next);
				promptStats.upsert++;
			}
			ensureGuard(next);
		},
		set(owner, items) {
			if (destroyed) return;
			cancelScheduledDestroy();
			promptStats.setCalls++;
			const desired = new Map<string, PromptItem>();
			for (const item of items) {
				const next = normalize({ ...item, owner });
				desired.set(next.id, next);
			}
			//先删掉该 owner 下不再需要的
			for (let index = state.prompts.length - 1; index >= 0; index--) {
				const current = state.prompts[index];
				if (current.owner === owner && !desired.has(current.id)) {
					state.prompts.splice(index, 1);
					promptStats.setDiff++;
				}
			}
			//再按 id 更新 / 新增
			for (const next of desired.values()) {
				const index = state.prompts.findIndex(current => current.owner === owner && current.id === next.id);
				if (index < 0) {
					state.prompts.push(next);
					promptStats.setDiff++;
				} else if (!isSameItem(state.prompts[index], next)) {
					state.prompts.splice(index, 1, next);
					promptStats.setDiff++;
				}
				ensureGuard(next);
			}
			if (!state.prompts.length) scheduleDestroy();
		},
		remove(id) {
			if (destroyed) return;
			if (id == null) state.prompts.length = 0;
			else {
				for (let index = state.prompts.length - 1; index >= 0; index--) {
					if (state.prompts[index].id === id) state.prompts.splice(index, 1);
				}
			}
			//删空后延迟一帧再销毁：同 tick 内「先 remove 再 add」会取消销毁、复用容器
			if (!state.prompts.length) scheduleDestroy();
		},
		destroy() {
			if (destroyed) return;
			destroyed = true;
			cancelScheduledDestroy();
			hosts.delete(target);
			const guard = handGuards.get(target);
			if (guard) {
				handGuardRefs.delete(guard.ref);
				handGuards.delete(target);
			}
			promptStats.destroy++;
			app.unmount();
			el.remove();
		},
	};
	hosts.set(target, handle);
	return handle;
}

/**
 * 新增 / 更新一条提示。
 * @param target 宿主元素
 * @param item 提示内容
 * @returns 该宿主元素的容器句柄
 */
export function addPromptTo(target: HTMLElement, item: PromptItem): PromptHandle {
	const handle = getPromptHandle(target);
	handle.upsert(item);
	return handle;
}

/**
 * 删除提示。
 * @param target 宿主元素
 * @param id 只删除该 id；不传则删除全部
 */
export function removePromptsFrom(target: HTMLElement, id?: string): void {
	hosts.get(target)?.remove(id);
}

/**
 * 整组替换某个 owner 的提示（内部 diff，只改变化的条目）。
 * 宿主上还没有容器且 items 为空时直接 no-op。
 * @param target 宿主元素
 * @param owner 归属分组（如 `"rule:yirenmrfz_tips"`）
 * @param items 该组的完整提示列表
 */
export function setPrompts(target: HTMLElement, owner: string, items: readonly PromptItem[]): void {
	const handle = hosts.get(target);
	if (!handle) {
		if (!items.length) return;
		getPromptHandle(target).set(owner, items);
		return;
	}
	handle.set(owner, items);
}

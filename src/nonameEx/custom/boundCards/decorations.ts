import { whichWayTips } from "../../../tips/index.ts";
import { skillCustomFunc } from "../skill.ts";
import type { BoundCardDecoration, BoundCardDecorationContext } from "./types.ts";

/**
 * 一个绑定牌装饰器：把可序列化的 `data` 还原成卡牌上的视觉/行为附加物。
 *
 * 装饰器只在宿主运行时注册；录像与客机不携带函数，只携带 `{ name, data }`，
 * 由两边已加载的同一份注册表重新执行。
 */
export type BoundCardDecorator = (card: Card, data: any, context: BoundCardDecorationContext) => void;

const decorators = new Map<string, BoundCardDecorator>();

/**
 * 按名注册装饰器（同名覆盖）。
 * @param name 装饰描述里的 `name`
 * @param decorator 实际执行函数；可读取 `data` 与 `context.player` / `context.entry`
 */
export function registerDecoration(name: string, decorator: BoundCardDecorator): void {
	if (typeof name !== "string" || !name) throw new Error("[WhichWay][boundCards] 装饰器名称不能为空");
	if (typeof decorator !== "function") throw new Error(`[WhichWay][boundCards] 装饰器 ${name} 必须是函数`);
	decorators.set(name, decorator);
}

/** 读取已注册的装饰器（调试 / 单测用）。 */
export function getDecoration(name: string): BoundCardDecorator | undefined {
	return decorators.get(name);
}

/** 已注册的装饰器名列表（诊断用）。 */
export function listDecorations(): string[] {
	return Array.from(decorators.keys());
}

/**
 * 对一张镜像牌依次执行装饰器。
 *
 * 未知装饰器只警告、不抛错：录像回放不能因为一个缺失的视觉注册项整段中断。
 * 但每条失败都会打印带名字的日志，避免静默丢装饰。
 */
export function applyBoundCardDecorations(card: Card, list: BoundCardDecoration[] | undefined, context: BoundCardDecorationContext): void {
	if (!list || !list.length) return;
	for (const decoration of list) {
		if (!decoration || typeof decoration.name !== "string") continue;
		const decorator = decorators.get(decoration.name);
		if (!decorator) {
			console.warn(`[WhichWay][boundCards] 未注册的装饰器: ${decoration.name}`);
			continue;
		}
		try {
			decorator(card, decoration.data, context);
		} catch (error) {
			console.error(`[WhichWay][boundCards] 装饰器 ${decoration.name} 执行失败`, error);
		}
	}
}

// ── 内置装饰器 ──────────────────────────────────────────────────────────

registerDecoration("prompt", (card, data) => {
	const { text, id, keepOnLeave } = data ?? {};
	whichWayTips.addPrompt(card, String(text ?? ""), typeof id === "string" ? id : undefined, undefined, Boolean(keepOnLeave));
});

// 圣聆初雪【圣威】/ 耶拉【圣侍】的牌面需要隐藏花色与数字（原 skillCustomFunc.invisableJiZhan）。
registerDecoration("invisableJiZhan", (card, _data, context) => {
	skillCustomFunc.invisableJiZhan(card, context.player);
});

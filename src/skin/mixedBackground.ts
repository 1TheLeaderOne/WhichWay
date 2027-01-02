import { get } from "noname";
import { whichWayArknight } from "../arknight/index.ts";

/**
 * 混合背景（自动两层背景）开关的运行时判定。
 *
 * 两层背景模块（`avatarBackground.ts`：外层默认背板 + 内层装着完整原图/皮肤的裁切画布）
 * 不再只对「明日方舟官方实装干员」开放，而是由角色属性 `mixedBackground` 决定：
 *
 * - 顶层 `char.mixedBackground` 为准；`char.whichWay.mixedBackground` 是兼容别名（顶层优先）；
 * - 缺省值为 `false`（普通武将、自定义角色与其它扩展角色默认走引擎原流程）；
 * - 明日方舟官方角色在注册时若没有显式声明，`initCharArknight` 会自动补成 `true`；
 *   显式写 `mixedBackground: false` 可单独关闭；
 * - 非官方角色显式写 `mixedBackground: true` 也会启用。
 */

/** 读取角色数据上显式声明的 `mixedBackground`；未声明时返回 `undefined` */
export function readDeclaredMixedBackground(char: any): boolean | undefined {
	if (!char || typeof char !== "object") return;
	if (typeof char.mixedBackground === "boolean") return char.mixedBackground;
	if (typeof char.whichWay?.mixedBackground === "boolean") return char.whichWay.mixedBackground;
	return;
}

/**
 * 该武将是否开启混合背景（绘制两层背景、皮肤拖拽、皮肤位置调整共用这一判据）。
 *
 * 先看角色数据里显式声明的值（含注册阶段自动补写的值）；角色数据尚未带上该字段时，
 * 再按「官方干员未显式关闭默认启用」兜底，保证任何一条绘制入口的判定口径一致。
 */
export function isMixedBackgroundEnabled(name: unknown): name is string {
	if (typeof name !== "string" || name.length === 0) return false;
	let char: any;
	try {
		char = get.character(name);
	} catch (error) {
		char = void 0;
	}
	const declared = readDeclaredMixedBackground(char);
	if (declared !== undefined) return declared;
	if (whichWayArknight.isArknght(name)) return true;
	const arkId = char?.whichWay?.arknight?.charId;
	return typeof arkId === "string" && arkId.length > 0 && whichWayArknight.isArknght(arkId);
}

import { whichWayUtil } from "../utill.js";

/**
 * 武将卡技能面板里「衍生技能 / 衍生卡牌」的展示方式。
 *
 * - `inline`：内嵌（默认）——点「衍生技能 / 衍生卡牌」标题，在技能条目下方折叠 / 展开；
 * - `window`：浮窗——点标题在**标题文字的左边**弹出一个可拖拽、可关闭的窗口，
 *   条目内容（描述、试听、台词、自动发动、牌面）改在窗口里展示。
 */
export type DerivationDisplayMode = "inline" | "window";

/** 配置项名（运行时键为 `lib.config.extension_WhichWay_<它>`） */
export const DERIVATION_DISPLAY_CONFIG_NAME = "whichWayCharacterCardDerivationDisplay";

/**
 * 读取当前的衍生内容展示方式。
 *
 * 老存档里没有这一项、或玩家手动改坏了值，一律按默认的内嵌展示处理
 * —— 未知值不能让面板变成「什么都没显示」。
 */
export function getDerivationDisplayMode(): DerivationDisplayMode {
	return whichWayUtil.config(DERIVATION_DISPLAY_CONFIG_NAME) === "window" ? "window" : "inline";
}

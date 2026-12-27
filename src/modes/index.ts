import { onContent } from "../hooks/index.js";
import { ensureWhichWayModeLoaders, registerWhichWayModes, WHICHWAY_MODE_METAS } from "./framework.js";
import { installModeSelectorVisibility } from "./selectorVisibility.js";

export { WHICHWAY_MODE_METAS, getModeMeta, registerWhichWayMode, ensureWhichWayModeLoaders } from "./framework.js";
export type { WhichWayModeMeta, WhichWayModeBody } from "./framework.js";
/** 模式管理器（旧版 modeManager 的等价物：模式清单 + 上次/当前模式） */
export { modeManager } from "./manager.js";

/**
 * 注册 WhichWay 恢复的全部旧版模式（危机合约 / 矢量突破 / 泰拉大典）。
 *
 * 由 src/init.js 的「modes(旧版模式)」阶段调用，必须早于引擎构建启动页
 * （lib.config.all.mode 决定轮播里有哪些模式）。
 * 注册完成后，再把大典内的子模式从所有「模式选择入口」里隐藏。
 *
 * @returns 本次新注册的模式 id
 */
export function registerAllWhichWayModes(): string[] {
	const ids = registerWhichWayModes(WHICHWAY_MODE_METAS);
	installModeSelectorVisibility();
	return ids;
}

/**
 * 每局开局重新装回 `lib.init.setMode_*`。
 *
 * 引擎在 game.ready 开头会删掉所有 setMode_*（为了不让上一局扩展模式残留），
 * 而扩展只加载一次 —— 不补装的话第二局起就进不去模式了。
 * content 钩子在扩展 content 阶段执行，晚于那次删除、早于玩家下一次选模式。
 */
onContent({
	name: "whichWayModesEnsureLoaders",
	priority: -1000,
	fn: () => {
		ensureWhichWayModeLoaders();
	},
});

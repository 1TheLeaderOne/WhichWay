/**
 * modes/terra/mode.ts —— 「泰拉大典」模式本体
 *
 * 旧版 `mode/main.ts` 的 TerraEncyclopediaLoader 的现版本实现：
 * 从普通主页选择「泰拉大典」模式 → 引擎加载本模式 → `start` 把大典界面全屏挂上并暂停游戏。
 * 在大典里选好 危机合约#1 / 矢量突破 后保存 `mode` 并 `game.reload()`（reload 会设置
 * show_splash_off，重载后直接进入所选模式，不再经过启动页）。
 */
import { game } from "noname";
import { createApp, type App } from "vue";
import TerraEncyclopedia from "./TerraEncyclopedia.vue";
import { getTerraModeItems, resolveAssetUrl, TERRA_BACKGROUND } from "./index.js";
import { modeManager } from "../manager.js";

let app: App | null = null;
let host: HTMLDivElement | null = null;
let picking = false;

/** 初始选中：当前模式 → 上次模式 → 第一个（与旧版启动页的逻辑一致） */
function getInitialMode(ids: string[]): string {
	const current = modeManager.currentMode;
	const last = modeManager.lastMode;
	if (current && ids.includes(current)) return current;
	if (last && ids.includes(last)) return last;
	return ids[0] ?? "";
}

/**
 * 把大典界面挂到 `<html>` 上（而不是 body）：界面缩放时 body 会被 transform: scale(...)，
 * 挂在 body 里的 position: fixed 会跟着缩放。旧版启动页的节点是插在 body 的，这里用 html
 * 保证在任意缩放下都铺满视口。
 */
function openTerraEncyclopedia(): boolean {
	if (app) return true;
	const items = getTerraModeItems();
	if (!items.length) {
		console.error("[terra] 没有可选的模式，无法显示泰拉大典");
		return false;
	}
	host = document.createElement("div");
	host.id = "terra-encyclopedia-mode";
	host.style.cssText =
		"position:fixed!important;inset:0!important;left:0!important;top:0!important;" +
		"width:100vw!important;height:100vh!important;overflow:hidden!important;background:#07090f!important;" +
		"z-index:2147483000!important;";
	document.documentElement.appendChild(host);
	app = createApp(TerraEncyclopedia, {
		items,
		initialMode: getInitialMode(items.map(item => item.id)),
		background: resolveAssetUrl(TERRA_BACKGROUND),
		onPick: pickTerraMode,
	});
	app.mount(host);
	return true;
}

/** 在大典里选定一个模式：记下选择 → 保存 mode → 重载进入 */
function pickTerraMode(mode: string): void {
	if (picking || !mode) return;
	picking = true;
	modeManager.currentMode = mode;
	modeManager.lastMode = mode;
	game.saveConfig("mode", mode, undefined, () => {
		game.reload();
	});
}

export default {
	async start(): Promise<void> {
		// 旧版行为：暂停游戏，再显示全屏大典；await 直到选择模式后重载（没有返回按钮）
		game.pause();
		if (!openTerraEncyclopedia()) {
			game.resume();
			return;
		}
		await game.pause();
	},
};

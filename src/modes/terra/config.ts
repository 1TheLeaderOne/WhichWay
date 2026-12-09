import { onConfig } from "../../hooks/index.js";
import { whichWayToast } from "../../toast/index.ts";
import { TERRA_SPLASH_CONFIG_KEY, TERRA_SPLASH_NAME, applyTerraSplashStyle, ensureTerraSplashDefault, isTerraSplashEnabled } from "./setting.js";

const CONFIG_NAME = "terraSplash";

let registered = false;

/**
 * 把「泰拉大典启动页」注册进扩展设置（幂等）。
 *
 * 引擎约定：扩展 config 项自带 `onclick` 时不会自动保存开关，所以这里自己落盘。
 */
export function registerTerraSplashConfig(): boolean {
	if (registered) return false;
	ensureTerraSplashDefault();

	onConfig({
		name: CONFIG_NAME,
		priority: 796,
		obj: {
			name: CONFIG_NAME,
			options: {
				name: `${TERRA_SPLASH_NAME}启动页`,
				intro: "开启后，游戏启动页默认切换为旧版「泰拉大典」选模式界面（下次启动游戏时生效；也可在 选项→外观→启动页 中手动切换）",
				init: isTerraSplashEnabled(),
				onclick(bool: boolean) {
					applyTerraSplashStyle(bool);
					whichWayToast.showToast(
						bool ? `[${TERRA_SPLASH_NAME}] 已开启，下次启动游戏时生效` : `[${TERRA_SPLASH_NAME}] 已关闭，已还原为之前的启动页样式`,
						3000,
						"topLeft",
						"configTips_terraSplash"
					);
				},
			},
		},
	});

	registered = true;
	console.info(`[terra] 设置项已注册：${CONFIG_NAME}（${TERRA_SPLASH_CONFIG_KEY}）`);
	return true;
}

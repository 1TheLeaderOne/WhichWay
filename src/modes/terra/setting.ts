import { lib, game } from "noname";

/**
 * modes/terra/setting.ts —— 「泰拉大典」启动页开关的轻量共享层。
 *
 * 与 launchPad/setting.ts 同构：只依赖 noname 全局对象，不引入 Vue，
 * 供扩展设置界面与启动页实现共用。
 */

/** 本启动页样式的 id（同时也是 `lib.config.splash_style` 的取值） */
export const TERRA_SPLASH_ID = "whichway-terra";
/** 显示在「选项 → 外观 → 启动页」里的名字 */
export const TERRA_SPLASH_NAME = "泰拉大典";

/** 扩展设置项在 lib.config 中的完整 key */
export const TERRA_SPLASH_CONFIG_KEY = "extension_WhichWay_terraSplash";

/** 关闭开关时用来还原的「上一个启动页样式」（不带 extension_ 前缀，避免被当成扩展设置项） */
const PREV_STYLE_KEY = "WhichWay_terraSplash_prevStyle";

/** 引擎内置启动页样式的默认 id */
const STOCK_SPLASH_ID = "style1";

function readConfig(key: string): any {
	try {
		return (lib.config as any)[key];
	} catch {
		return undefined;
	}
}

function writeConfig(key: string, value: any): void {
	try {
		game.saveConfig(key, value);
	} catch (e) {
		console.warn(`[terra] 写入配置 ${key} 失败`, e);
	}
}

/** 开关当前是否开启 */
export function isTerraSplashEnabled(): boolean {
	return readConfig(TERRA_SPLASH_CONFIG_KEY) === true;
}

/** 当前引擎实际使用的启动页样式 id */
export function getCurrentSplashStyle(): string {
	const value = readConfig("splash_style");
	return typeof value === "string" ? value : "";
}

/** 启动页样式是否已经指向「泰拉大典」 */
export function isTerraSplashActive(): boolean {
	return getCurrentSplashStyle() === TERRA_SPLASH_ID;
}

/**
 * 应用开关：开启时把 splash_style 切到泰拉大典并记住原样式；关闭时只在当前确实是它时还原。
 * @param on 是否开启
 */
export function applyTerraSplashStyle(on: boolean): void {
	const current = getCurrentSplashStyle();
	if (on) {
		if (current && current !== TERRA_SPLASH_ID) writeConfig(PREV_STYLE_KEY, current);
		writeConfig("splash_style", TERRA_SPLASH_ID);
	} else if (current === TERRA_SPLASH_ID) {
		const prev = readConfig(PREV_STYLE_KEY);
		writeConfig("splash_style", typeof prev === "string" && prev && prev !== TERRA_SPLASH_ID ? prev : STOCK_SPLASH_ID);
	}
	writeConfig(TERRA_SPLASH_CONFIG_KEY, !!on);
}

/**
 * 启动时校正开关与实际样式的偏差（幂等）。
 *
 * 规则很保守：开关为「开」但样式被玩家在「选项 → 外观 → 启动页」里改走时，同步关掉开关，
 * 不再强行改回来（与 launchPad 的处理一致，避免两个启动页互相抢）。
 */
export function ensureTerraSplashDefault(): void {
	if (isTerraSplashEnabled() && getCurrentSplashStyle() && !isTerraSplashActive()) {
		writeConfig(TERRA_SPLASH_CONFIG_KEY, false);
	}
}

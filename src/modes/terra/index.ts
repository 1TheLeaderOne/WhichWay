/**
 * modes/terra/index.ts —— 「泰拉大典」模式选择框架的注册入口
 *
 * 对应旧版 `mode/main.ts`（注册名为「泰拉大典」的启动页 + 挂载 App.vue）。
 * 现版本走引擎的启动页接口 `lib.onloadSplashes`（与 launchPad 同一种接入方式）：
 * 玩家在「选项 → 外观 → 启动页样式」里选择「泰拉大典」后，启动时就用这套选模式界面。
 *
 * 与旧版的差异：
 * - 模式清单来自 `src/modes/framework.ts` 的 `WHICHWAY_MODE_METAS`（唯一来源），
 *   不再维护第二份 modeInfo.js；
 * - 选择结果写 `lib.config.mode` 后交给引擎 `resolve(mode)`，不再自己 `game.reload()`；
 * - 旧版 `start` 里对系统菜单做的 class 手术由启动页接口接管，不需要了。
 */

import { lib } from "noname";
import { createApp } from "vue";
import TerraEncyclopedia from "./TerraEncyclopedia.vue";
import { modeManager } from "../manager.js";
import { registerTerraSplashConfig } from "./config.js";
import { TERRA_SPLASH_ID, TERRA_SPLASH_NAME } from "./setting.js";

export { TERRA_SPLASH_ID, TERRA_SPLASH_NAME };
export { isTerraSplashEnabled, isTerraSplashActive, applyTerraSplashStyle, ensureTerraSplashDefault } from "./setting.js";
export { modeManager } from "../manager.js";

/** 泰拉大典背景图（旧版 `mode/start/image/bg.jpg`，随 mode/ 一起静态复制） */
const BACKGROUND = "ext:WhichWay/mode/start/image/bg.jpg";

let registered = false;

/**
 * 把 `ext:` 之类的资源地址解析成浏览器可直接用的 URL。
 * @param path 资源地址
 */
function resolveAssetUrl(path: string): string {
	if (!path) return "";
	try {
		const url = lib.init.parseResourceAddress(path) as URL;
		return url?.href || "";
	} catch (e) {
		console.warn("[terra] 资源地址解析失败，原样使用", path, e);
		return path;
	}
}

/** 可选的模式条目（id / 名称 / 描述 / 封面 URL） */
export function getTerraModeItems(): Array<{ id: string; name: string; desc: string; cover: string }> {
	return modeManager.getModeList().map(id => {
		const meta = modeManager.getModeMeta(id)!;
		return {
			id,
			name: meta.name,
			desc: meta.desc ?? "",
			cover: resolveAssetUrl(meta.cover ?? meta.splash ?? ""),
		};
	});
}

/**
 * 泰拉大典启动页实现。
 *
 * 引擎约定见 `noname/init/onload/onload-splash.d.ts`：
 * init 负责渲染并最终调用 resolve(mode)；dispose 返回 true 表示自行清理节点。
 */
class WhichWayTerraSplash {
	readonly id: string = TERRA_SPLASH_ID;
	readonly name: string = TERRA_SPLASH_NAME;

	private app: ReturnType<typeof createApp> | null = null;

	async init(node: HTMLDivElement, resolve: (mode: string) => void): Promise<void> {
		const items = getTerraModeItems();

		//没有可选模式（理论上不会发生）：直接按当前配置的模式进入
		if (!items.length) {
			console.warn("[terra] 没有可用的模式，跳过泰拉大典");
			resolve(lib.config.mode as string);
			node.remove();
			return;
		}

		//接管节点：全屏、无引擎默认排版
		node.id = "terra-encyclopedia-host";
		node.style.cssText =
			"position:fixed!important;inset:0!important;left:0!important;top:0!important;" +
			"width:100vw!important;height:100vh!important;overflow:hidden!important;background:#07090f!important;" +
			"z-index:2147483000!important;";

		//初始选中：当前模式 → 上次模式 → 第一个
		const ids = items.map(item => item.id);
		const current = modeManager.currentMode;
		const last = modeManager.lastMode;
		const initialMode = current && ids.includes(current) ? current : last && ids.includes(last) ? last : items[0].id;

		this.app = createApp(TerraEncyclopedia, {
			items,
			initialMode,
			background: resolveAssetUrl(BACKGROUND),
			onPick: (mode: string) => {
				//记下选择，下次启动默认停在这个模式
				modeManager.currentMode = mode;
				modeManager.lastMode = mode;
				this.dispose(node);
				resolve(mode);
			},
		});
		this.app.mount(node);
	}

	async dispose(node: HTMLDivElement): Promise<boolean> {
		try {
			if (this.app) {
				this.app.unmount();
				this.app = null;
			}
		} catch (e) {
			console.warn("[terra] 卸载泰拉大典失败", e);
		}
		try {
			node.remove();
		} catch {
			/* 节点可能已被引擎移除 */
		}
		return true;
	}

	async preview(node: HTMLDivElement): Promise<void> {
		node.className = "button character";
		node.style.width = "200px";
		node.style.height = `${(node.offsetWidth * 9) / 16}px`;
		node.style.display = "flex";
		node.style.alignItems = "center";
		node.style.justifyContent = "center";
		node.style.backgroundSize = "100% 100%";
		node.style.backgroundRepeat = "no-repeat";
		try {
			(node as any).setBackgroundImage(resolveAssetUrl(BACKGROUND));
		} catch (e) {
			console.warn("[terra] 预览图加载失败", e);
		}
	}
}

/**
 * 注册泰拉大典启动页（幂等）。
 *
 * 引擎在初始化「选项 → 外观 → 启动页样式」时会遍历 `lib.onloadSplashes`，
 * 所以必须在引擎构建该选项之前注册（扩展启动阶段即可）。
 *
 * @returns 本次是否新注册
 */
export function registerTerraSplash(): boolean {
	try {
		const list = (lib as any).onloadSplashes;
		if (!Array.isArray(list)) {
			console.warn("[terra] lib.onloadSplashes 不可用，跳过泰拉大典注册");
			return false;
		}
		const existed = list.some((splash: { id: string }) => splash.id === TERRA_SPLASH_ID);
		if (!existed) list.push(new WhichWayTerraSplash());

		//设置项「泰拉大典启动页」：通过 onConfig 钩子注册（内含默认值与一致性处理，幂等）
		registerTerraSplashConfig();

		registered = true;
		console.info(`[terra] 启动页已注册：${TERRA_SPLASH_NAME}（${TERRA_SPLASH_ID}）`);
		return !existed;
	} catch (e) {
		console.error("[terra] 泰拉大典注册失败（不影响扩展本体）", e);
		return false;
	}
}

/** 是否已注册（供调试/日志用） */
export function isTerraSplashRegistered(): boolean {
	return registered;
}

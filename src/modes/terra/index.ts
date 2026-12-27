/**
 * modes/terra/index.ts —— 「泰拉大典」的数据层（模式清单 / 资源解析）。
 *
 * 泰拉大典现在是一个**普通模式**（`terraEncyclopedia`，见 ./mode.ts 与 framework.ts）：
 * 主页模式列表里点「泰拉大典」进入全屏选模式界面，选完保存 mode 并 `game.reload()`。
 * 旧版的「whichway-terra 启动页样式」与 terraSplash 开关已删除。
 */

import { lib } from "noname";
import { getHiddenModeSelectorIds, getModeMeta } from "../framework.js";

export { TERRA_MODE_ID, isModeHiddenInSelectors, getHiddenModeSelectorIds } from "../framework.js";

/** 泰拉大典背景图（旧版 `mode/start/image/bg.jpg`，随 mode/ 一起静态复制） */
export const TERRA_BACKGROUND = "ext:WhichWay/mode/start/image/bg.jpg";

/**
 * 把 `ext:` 之类的资源地址解析成浏览器可直接用的 URL。
 * @param path 资源地址
 */
export function resolveAssetUrl(path: string): string {
	if (!path) return "";
	try {
		const url = lib.init.parseResourceAddress(path) as URL;
		return url?.href || "";
	} catch (e) {
		console.warn("[terra] 资源地址解析失败，原样使用", path, e);
		return path;
	}
}

/** 大典里的模式条目（id / 名称 / 描述 / 封面 URL） */
export interface TerraModeItem {
	id: string;
	name: string;
	desc: string;
	cover: string;
}

/**
 * 可选的模式条目。
 *
 * 就是那些 `hideInModeSelectors` 的子模式（危机合约#1 / 矢量突破）：它们被从
 * 所有普通模式选择入口里隐藏，只能在大典里选。**大典自己的条目不在其中**。
 */
export function getTerraModeItems(): TerraModeItem[] {
	return getHiddenModeSelectorIds()
		.map(id => {
			const meta = getModeMeta(id);
			if (!meta) return null;
			return {
				id,
				name: meta.name,
				desc: meta.desc ?? "",
				cover: resolveAssetUrl(meta.cover ?? meta.splash ?? ""),
			};
		})
		.filter((item): item is TerraModeItem => item !== null);
}

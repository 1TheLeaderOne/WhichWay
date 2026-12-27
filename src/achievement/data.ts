/**
 * src/achievement/data.ts —— 成就数据外观（常量 + 素材解析 + 纯函数）
 *
 * 成就数据本身由 addAchievement 注册（见 registry.ts）；本文件保留历史导出名：
 * getAchievement / getAchievementImageUrl / getAchievementPlainIntro / 静态资源常量，
 * 并把原静态 `ACHIEVEMENTS` / `ACHIEVEMENT_IDS` 改成 getter 风格函数
 * listAchievements() / listAchievementIds()（注册表提交后才有值）。
 */
import { get } from "noname";
import { whichWayFile } from "../file.js";
import { getAchievementEntry, listAchievementIds, listAchievements, type AchievementEntry } from "./registry.ts";

/** 一条成就数据（归一化后的注册表条目） */
export type WhichWayAchievement = AchievementEntry;

/** 扩展内资源前缀 */
const EXT_PREFIX = "ext:WhichWay/";

/** 成就图片目录（相对扩展根） */
const IMAGE_DIR = "image/gloryroad/";

/** 未解锁占位图 */
export const LOCKED_IMAGE = EXT_PREFIX + IMAGE_DIR + "locked.png";

/** 解锁弹窗底图 */
export const UNLOCK_POPUP_IMAGE = EXT_PREFIX + IMAGE_DIR + "getSKZ2_mrfz.png";

/** 解锁音效 */
export const UNLOCK_SOUND = EXT_PREFIX + IMAGE_DIR + "getSKZ_mrfz.mp3";

/**
 * 取一条成就数据。
 * @param id 成就 id
 */
export function getAchievement(id: string): WhichWayAchievement | undefined {
	return getAchievementEntry(id);
}

/** 全部成就（按展示顺序） */
export function listAllAchievements(): WhichWayAchievement[] {
	return listAchievements();
}

/** 全部成就 id（按展示顺序） */
export function listAllAchievementIds(): string[] {
	return listAchievementIds();
}

/**
 * 把 ext:WhichWay/... 解析成可直接塞进 img[@src] / CSS 的绝对地址。
 *
 * 不能直接交给 whichWayFile.compileAbsolutePath：它不认识 ext: 前缀，会把整个字符串
 * 当成「已经是绝对地址」原样返回（浏览器加载不到）。这里显式剥掉前缀再拼扩展根目录。
 * @param path 资源路径
 */
export function resolveAchievementAsset(path: string): string {
	if (typeof path !== "string" || !path.length) return "";
	if (path.startsWith(EXT_PREFIX)) return whichWayFile.extDir + path.slice(EXT_PREFIX.length);
	return whichWayFile.compileAbsolutePath(path);
}

/**
 * 成就大图的可用地址。
 * @param id 成就 id
 */
export function getAchievementImageUrl(id: string): string {
	const info = getAchievement(id);
	return info ? resolveAchievementAsset(info.image) : resolveAchievementAsset(LOCKED_IMAGE);
}

/**
 * 成就的纯文本介绍（去掉 <b> 之类的标签），供弹窗与列表使用。
 * @param info 成就数据
 */
export function getAchievementPlainIntro(info: WhichWayAchievement): string[] {
	const intro = info.intro;
	if (intro === undefined) return [];
	const list = Array.isArray(intro) ? intro : [intro];
	return list.map(text => {
		const raw = String(text);
		if (raw.includes("<") && typeof get?.plainText === "function") {
			try {
				return get.plainText(raw);
			} catch (e) {
				// 解析失败就退回正则去标签（数据都是本地静态文本，不需要严格 HTML 语义）
			}
		}
		return raw.replace(/<[^>]+>/g, "");
	});
}

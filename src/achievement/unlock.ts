/**
 * src/achievement/unlock.ts —— 解锁入口 + 弹窗队列
 *
 * 一条成就的完整解锁流程：校验开关 → 写存档（storage.unlock）→ 排队 → 依次展示弹窗。
 *
 * 为什么要排队：同一瞬间可能有多条成就成立（结算阶段一次判 6 条），旧版是每条都往
 * <body> 里 append 一个 div、靠 getBoundingClientRect 往下叠，屏幕上会挤成一列。
 * 这里改成串行：显示一条 → 自动消失 / 点击 → 间隔 260ms → 下一条。
 *
 * 挂载点为什么是 document.documentElement：游戏按「界面缩放」给 <body> 加 transform: scale(...)，
 * body 里的 position: fixed 会跟 body 一起缩放、固定坐标会整体错位（详见
 * src/characterCard/panels/SkillPanel.vue 顶部浮窗注释）。挂到 <html> 下才是真正的视口坐标系；
 * 提示组件再按 game.documentZoom 自行换算并缩放到旧版的右上角位置（right: 0; top: 100px）。
 */
import type { App } from "vue";
import { _status } from "noname";
import { getAchievement, resolveAchievementAsset, UNLOCK_SOUND } from "./data.ts";
import { isAchievementEnabled, isUnlocked, unlock } from "./storage.ts";


/** 待展示的成就 id 队列 */
const queue: string[] = [];

/** 当前是否有弹窗在展示 */
let showing = false;

/** 弹窗挂载层（<html> 下的 0×0 容器，弹窗自己 fixed 定位） */
let layer: HTMLDivElement | null = null;

/** 当前弹窗的 Vue 实例 */
let app: App | null = null;

/** 上一条音效的播放时间：连续解锁时 1s 内不重复播（旧版 ShowGetAch 同款节流） */
let lastSoundAt = 0;

const SOUND_THROTTLE_MS = 1000;
const NEXT_DELAY_MS = 260;

/** 取得（必要时创建）挂载层 */
function ensureLayer(): HTMLDivElement {
	if (layer?.isConnected) return layer;
	const container = document.createElement("div");
	container.className = "whichWayAchievementUnlockLayer";
	//只当容器：0×0、不占位也不拦截点击
	container.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;";
	document.documentElement.appendChild(container);
	layer = container;
	return container;
}

/** 队列空了就把挂载层一起收掉，不给页面留空壳 */
function releaseLayer(): void {
	if (layer) {
		layer.remove();
		layer = null;
	}
}

/** 播放解锁音效（失败只警告，不影响成就本身） */
function playUnlockSound(): void {
	const now = Date.now();
	if (now - lastSoundAt < SOUND_THROTTLE_MS) return;
	lastSoundAt = now;
	try {
		const audio = new Audio(resolveAchievementAsset(UNLOCK_SOUND));
		audio.play().catch(error => console.warn("[WhichWay][成就] 解锁音效播放失败", error));
	} catch (error) {
		console.warn("[WhichWay][成就] 解锁音效播放失败", error);
	}
}

/** 关闭当前弹窗并排下一条 */
function closeCurrent(): void {
	const currentApp = app;
	if (!currentApp) return;
	app = null;
	currentApp.unmount();
	if (layer) layer.innerHTML = "";
	window.setTimeout(() => void showNext(), NEXT_DELAY_MS);
}

/** 展示队列里的下一条（Vue 组件按需加载，避免 packs chunk 静态引入 Vue 运行时） */
async function showNext(): Promise<void> {
	const id = queue.shift();
	if (!id) {
		showing = false;
		releaseLayer();
		return;
	}
	const info = getAchievement(id);
	if (!info) {
		console.warn(`[WhichWay][成就] 未知成就：${id}`);
		showNext();
		return;
	}
	showing = true;
	playUnlockSound();
	const [{ createApp }, { default: AchievementUnlock }] = await Promise.all([import("vue"), import("./AchievementUnlock.vue")]);
	app = createApp(AchievementUnlock, { achievement: info, onClose: closeCurrent });
	app.mount(ensureLayer());
}

/**
 * 解锁一条成就：写存档 + 排队弹窗。
 *
 * 已经解锁过的直接返回 false（旧版是反复覆盖存档、反复弹窗）。
 * @param id 成就 id
 * @returns 本次是否新解锁
 */
export function unlockAchievement(id: string): boolean {
	if (!isAchievementEnabled()) return false;
	const info = getAchievement(id);
	if (!info) {
		console.warn(`[WhichWay][成就] 未知成就：${id}`);
		return false;
	}
	if (isUnlocked(id)) return false;
	if (!unlock(id)) return false;
	queue.push(id);
	if (!showing) void showNext();
	return true;
}

/** 当前排队中（含正在展示）的成就数量，供调试与设置页提示用 */
export function pendingUnlockCount(): number {
	return queue.length + (showing ? 1 : 0);
}
/** 成就是否处于“启动”状态：开关开启且非联机模式（联机时只展示、不加载技能） */
export function isAchievementActive(): boolean {
	return isAchievementEnabled() && !_status.connectMode;
}
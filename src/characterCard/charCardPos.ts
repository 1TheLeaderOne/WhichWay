import { ref } from "vue";
import { whichWayFile } from "../file.js";
import { whichWayUtil } from "../utill.js";

/**
 * 武将卡样式卡立绘的「位置 / 大小」设定（F 键调整与「武将卡立绘调整」面板共用）。
 *
 * 存档结构落在 `json/charCardPos.json`：
 * ```json
 * { "schema": 1, "data": { "char_002_amiya": { "经典形象": { "x": 0, "y": 0.02, "scale": 1.1 } } } }
 * ```
 * - `x / y` 是偏移量 ÷ 立绘框自身宽高，和分辨率 / 页面缩放无关；
 * - `scale` 是最终倍率（1 为原始大小）；
 * - 键是「干员 id + 皮肤名」：同一张皮肤无论当前显示的是静皮还是动皮，都共用这一条设定，
 *   由外层容器统一做 translate + scale，所以静皮 / 动皮在卡面上的相对变化保持一致。
 */
export type CharCardPos = {
	/** 水平偏移，单位是立绘框宽度的比例（正数向右） */
	x: number;
	/** 垂直偏移，单位是立绘框高度的比例（正数向下） */
	y: number;
	/** 缩放倍率（1 = 原始大小） */
	scale: number;
};

/** 未调整时的默认值 */
export const DEFAULT_CHAR_CARD_POS: Readonly<CharCardPos> = Object.freeze({ x: 0, y: 0, scale: 1 });

/** 缩放上下限：与场上立绘拖拽保持同一套手感，避免缩到不可见或放大到糊成一片 */
export const CHAR_CARD_POS_MIN_SCALE = 0.2;
export const CHAR_CARD_POS_MAX_SCALE = 5;

const POS_FILE = "json:charCardPos.json";
const POS_NAME = "charCardPos.json";
const POS_SCHEMA = 1;

/** 干员 id → 皮肤名 → 设定 */
let posData: Record<string, Record<string, CharCardPos>> = {};
let loaded = false;
let loadingPromise: Promise<void> | null = null;

/**
 * 数据版本号：`posData` 是普通对象，不是 Vue 响应式数据；
 * 读取它的组件 / computed 订阅这个 ref，set / reset / load 后自增即可触发重算。
 */
export const charCardPosVersion = ref(0);

function touch() {
	charCardPosVersion.value++;
}

function clampFinite(value: unknown, fallback: number): number {
	const num = typeof value === "number" ? value : Number(value);
	return Number.isFinite(num) ? num : fallback;
}

function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

/** 清洗一条设定：缺字段补默认值、刻度夹进允许区间 */
export function normalizeCharCardPos(pos: Partial<CharCardPos> | undefined | null): CharCardPos {
	return {
		x: clampFinite(pos?.x, DEFAULT_CHAR_CARD_POS.x),
		y: clampFinite(pos?.y, DEFAULT_CHAR_CARD_POS.y),
		scale: clamp(clampFinite(pos?.scale, DEFAULT_CHAR_CARD_POS.scale), CHAR_CARD_POS_MIN_SCALE, CHAR_CARD_POS_MAX_SCALE),
	};
}

/** 取某干员某皮肤的设定；没有配置时返回默认值（不写库） */
export function getCharCardPos(charId: string, skin: string): CharCardPos {
	if (!charId || !skin) return { ...DEFAULT_CHAR_CARD_POS };
	const stored = posData[charId]?.[skin];
	return stored ? { ...stored } : { ...DEFAULT_CHAR_CARD_POS };
}

/** 该「干员 + 皮肤」是否已被调整过（键存在；默认值不算） */
export function hasCharCardPos(charId: string, skin: string): boolean {
	if (!charId || !skin) return false;
	return Object.prototype.hasOwnProperty.call(posData[charId] ?? {}, skin);
}

/** 当前内存里的全部设定（活引用，供调试 / 复制导出） */
export function getCharCardPosData(): Record<string, Record<string, CharCardPos>> {
	return posData;
}

/** 写入设定并安排落盘（拖拽 move 期间会高频调用，300ms 合并写一次） */
export function setCharCardPos(charId: string, skin: string, pos: Partial<CharCardPos>): CharCardPos {
	if (!charId || !skin) return normalizeCharCardPos(pos);
	const normalized = normalizeCharCardPos(pos);
	const byChar = (posData[charId] ??= {});
	byChar[skin] = normalized;
	touch();
	scheduleSave();
	return { ...normalized };
}

/** 重置某「干员 + 皮肤」为默认值（删除存档条目）；返回之前是否存在已保存的设定 */
export function resetCharCardPos(charId: string, skin: string): boolean {
	const byChar = posData[charId];
	if (!byChar || !Object.prototype.hasOwnProperty.call(byChar, skin)) return false;
	delete byChar[skin];
	if (Object.keys(byChar).length === 0) delete posData[charId];
	touch();
	scheduleSave();
	return true;
}

/** 按磁盘文件形态序列化（供面板复制，与落盘结构一致） */
export function serializeCharCardPosFile(): string {
	return JSON.stringify({ schema: POS_SCHEMA, data: posData }, null, "\t");
}

/**
 * 读档：文件不存在（首次使用）或解析失败都按空表继续，不抛错。
 * 幂等；并发调用共用同一个 Promise，读完后自增版本号让已挂载的卡重绘。
 */
export function loadCharCardPos(): Promise<void> {
	if (loaded) return Promise.resolve();
	if (loadingPromise) return loadingPromise;
	loadingPromise = (async () => {
		try {
			if (!(await whichWayFile.exsitFile(POS_FILE, "file"))) return;
			const content = await whichWayFile.readFile(POS_FILE);
			const data = content?.data;
			if (!data || typeof data !== "object") return;
			const next: Record<string, Record<string, CharCardPos>> = {};
			for (const charId of Object.keys(data)) {
				const skins = data[charId];
				if (!skins || typeof skins !== "object") continue;
				const fixed: Record<string, CharCardPos> = {};
				for (const skin of Object.keys(skins)) {
					const pos = skins[skin];
					if (!pos || typeof pos !== "object") continue;
					fixed[skin] = normalizeCharCardPos(pos);
				}
				if (Object.keys(fixed).length) next[charId] = fixed;
			}
			posData = next;
		} catch (error) {
			console.error("[whichWayCharCardPos] 读取 charCardPos.json 失败，本次按默认位置显示", error);
		} finally {
			loaded = true;
			loadingPromise = null;
			touch();
		}
	})();
	return loadingPromise;
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let pendingSave = false;

/** 真正写盘：落点是运行时扩展目录的 json/charCardPos.json */
function writeCharCardPosFile() {
	saveTimer = undefined;
	pendingSave = false;
	whichWayFile
		.writeFileAsJson({ schema: POS_SCHEMA, data: posData }, "json:", POS_NAME)
		.then(() => {
			if (whichWayUtil.isDeveloperMode()) console.log("[whichWayCharCardPos] 已写入", whichWayFile.compilePath(POS_FILE), "共", Object.keys(posData).length, "名干员");
		})
		.catch(error => {
			console.error("[whichWayCharCardPos] 保存 charCardPos.json 失败", error);
		});
}

function scheduleSave() {
	pendingSave = true;
	clearTimeout(saveTimer);
	saveTimer = setTimeout(writeCharCardPosFile, 300);
}

/** 立刻落盘（松手 / 退出调整 / 卸载面板时调用，避免 300ms 内关页面丢最后一次调整） */
export function flushCharCardPos(): void {
	if (!pendingSave && saveTimer === undefined) return;
	clearTimeout(saveTimer);
	writeCharCardPosFile();
}

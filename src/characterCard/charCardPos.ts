import { ref } from "vue";
import { whichWayFile } from "../file.js";
import { whichWayUtil } from "../utill.js";

/**
 * 武将卡样式卡立绘的「位置 / 大小」设定（F 键调整与「武将卡立绘调整」面板共用）。
 *
 * 静态立绘与动态立绘各存一套参数，互不影响。存档结构落在 `json/charCardPos.json`：
 * ```json
 * {
 *   "schema": 2,
 *   "data": {
 *     "char_002_amiya": {
 *       "static": { "溶溶月": { "x": 0, "y": 0.02, "scale": 1.1 } },
 *       "dynamic": { "溶溶月": { "x": 0.01, "y": 0, "scale": 0.9 } }
 *     }
 *   }
 * }
 * ```
 * - `x / y` 是偏移量 ÷ 立绘框自身宽高，和分辨率 / 页面缩放无关；
 * - `scale` 是最终倍率（1 为原始大小）；
 * - `static` 是静态立绘参数，`dynamic` 是动态立绘（spine）参数；同名皮肤的两套参数也完全独立。
 */
export type CharCardPos = {
	/** 水平偏移，单位是立绘框宽度的比例（正数向右） */
	x: number;
	/** 垂直偏移，单位是立绘框高度的比例（正数向下） */
	y: number;
	/** 缩放倍率（1 = 原始大小） */
	scale: number;
};

/** 立绘类型：静态立绘 / 动态立绘（spine） */
export const CHAR_CARD_POS_MODES = ["static", "dynamic"] as const;
export type CharCardPosMode = (typeof CHAR_CARD_POS_MODES)[number];

/** 单个干员的存档：按立绘类型分组，每组是「皮肤名 → 设定」 */
export type CharCardPosMap = Partial<Record<CharCardPosMode, Record<string, CharCardPos>>>;
/** 全部干员的存档：干员 id → 静态 / 动态分组 */
export type CharCardPosData = Record<string, CharCardPosMap>;

/** 未调整时的默认值 */
export const DEFAULT_CHAR_CARD_POS: Readonly<CharCardPos> = Object.freeze({ x: 0, y: 0, scale: 1 });

/** 缩放上下限：与场上立绘拖拽保持同一套手感，避免缩到不可见或放大到糊成一片 */
export const CHAR_CARD_POS_MIN_SCALE = 0.2;
export const CHAR_CARD_POS_MAX_SCALE = 5;

const POS_FILE = "json:charCardPos.json";
const POS_NAME = "charCardPos.json";
/** 2：静皮 / 动皮分开存；1：旧版扁平结构（同一皮肤的静皮与动皮共用一条，读取时复制成 static 与 dynamic 两份） */
const POS_SCHEMA = 2;

/** 干员 id → static / dynamic → 皮肤名 → 设定 */
let posData: CharCardPosData = {};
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

function isCharCardPosMode(mode: unknown): mode is CharCardPosMode {
	return mode === "static" || mode === "dynamic";
}

/** 清洗一条设定：缺字段补默认值、刻度夹进允许区间 */
export function normalizeCharCardPos(pos: Partial<CharCardPos> | undefined | null): CharCardPos {
	return {
		x: clampFinite(pos?.x, DEFAULT_CHAR_CARD_POS.x),
		y: clampFinite(pos?.y, DEFAULT_CHAR_CARD_POS.y),
		scale: clamp(clampFinite(pos?.scale, DEFAULT_CHAR_CARD_POS.scale), CHAR_CARD_POS_MIN_SCALE, CHAR_CARD_POS_MAX_SCALE),
	};
}

/** 取某干员、某皮肤、指定立绘类型（静皮 / 动皮）的设定；没有配置时返回默认值（不写库） */
export function getCharCardPos(charId: string, skin: string, mode: CharCardPosMode): CharCardPos {
	if (!charId || !skin || !isCharCardPosMode(mode)) return { ...DEFAULT_CHAR_CARD_POS };
	const stored = posData[charId]?.[mode]?.[skin];
	return stored ? { ...stored } : { ...DEFAULT_CHAR_CARD_POS };
}

/** 该「干员 + 立绘类型 + 皮肤」是否已被调整过（键存在；默认值不算） */
export function hasCharCardPos(charId: string, skin: string, mode: CharCardPosMode): boolean {
	if (!charId || !skin || !isCharCardPosMode(mode)) return false;
	return Object.prototype.hasOwnProperty.call(posData[charId]?.[mode] ?? {}, skin);
}

/** 当前内存里的全部设定（活引用，供调试 / 复制导出） */
export function getCharCardPosData(): CharCardPosData {
	return posData;
}

/** 写入指定立绘类型的设定并安排落盘（拖拽 move 期间会高频调用，300ms 合并写一次） */
export function setCharCardPos(charId: string, skin: string, mode: CharCardPosMode, pos: Partial<CharCardPos>): CharCardPos {
	const normalized = normalizeCharCardPos(pos);
	if (!charId || !skin || !isCharCardPosMode(mode)) return normalized;
	const byChar = (posData[charId] ??= {});
	const byMode = (byChar[mode] ??= {});
	byMode[skin] = normalized;
	touch();
	scheduleSave();
	return { ...normalized };
}

/** 重置某「干员 + 立绘类型 + 皮肤」为默认值（只删这一套，另一套保持不变）；返回之前是否存在 */
export function resetCharCardPos(charId: string, skin: string, mode: CharCardPosMode): boolean {
	if (!charId || !skin || !isCharCardPosMode(mode)) return false;
	const byChar = posData[charId];
	const byMode = byChar?.[mode];
	if (!byMode || !Object.prototype.hasOwnProperty.call(byMode, skin)) return false;
	delete byMode[skin];
	if (Object.keys(byMode).length === 0) delete byChar[mode];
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
 * schema 1 的旧扁平数据在同一皮肤上无法区分静 / 动皮：读取时把同一条设定各复制一份到 static 与 dynamic，
 * 保留升级前在两类立绘上的效果；之后两套参数各自独立读写 / 重置。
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
			const legacy = content.schema !== POS_SCHEMA;
			const next: CharCardPosData = {};
			for (const charId of Object.keys(data)) {
				const rawChar = data[charId];
				if (!rawChar || typeof rawChar !== "object") continue;
				const fixedChar: CharCardPosMap = {};
				if (legacy) {
					const fixedSkins: Record<string, CharCardPos> = {};
					for (const skin of Object.keys(rawChar)) {
						const pos = rawChar[skin];
						if (!pos || typeof pos !== "object") continue;
						fixedSkins[skin] = normalizeCharCardPos(pos);
					}
					if (Object.keys(fixedSkins).length) {
						fixedChar.static = fixedSkins;
						fixedChar.dynamic = {};
						for (const skin of Object.keys(fixedSkins)) fixedChar.dynamic[skin] = { ...fixedSkins[skin] };
					}
				} else {
					for (const mode of CHAR_CARD_POS_MODES) {
						const rawSkins = rawChar[mode];
						if (!rawSkins || typeof rawSkins !== "object") continue;
						const fixedSkins: Record<string, CharCardPos> = {};
						for (const skin of Object.keys(rawSkins)) {
							const pos = rawSkins[skin];
							if (!pos || typeof pos !== "object") continue;
							fixedSkins[skin] = normalizeCharCardPos(pos);
						}
						if (Object.keys(fixedSkins).length) fixedChar[mode] = fixedSkins;
					}
				}
				if (Object.keys(fixedChar).length) next[charId] = fixedChar;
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

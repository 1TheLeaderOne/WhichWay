/**
 * src/achievement/registry.ts —— 成就注册表（addAchievement 的唯一实现）
 *
 * 设计要点（见 docs/decisions-achievement-registry.md）：
 * - 仅在模块顶层（求值阶段）声明式调用：先缓冲进队列，onBeforeInit 统一校验/排序/提交；
 *   提交完成后再调用直接抛错。
 * - skill 可选；未启动成就（成就模式关闭 / 联机）时不写 lib.skill、不 addGlobalSkill。
 * - skill 的 lib.skill 键统一为 `_WhichWayAchSkill_<id>`；五个标签只在缺省时补。
 * - 排序：隐藏成就恒在前（隐藏之间按 order），其余按 order；order 缺省排最后，按注册先后稳定。
 * - 重复 id / 重复技能 id 抛错。
 */
import { lib, game } from "noname";
import { onBeforeInit } from "../hooks/index.js";

/** 成就技能 id 的统一前缀 */
export const ACHIEVEMENT_SKILL_PREFIX = "_WhichWayAchSkill_";

/** 给成就技能统一补齐的标签位（只补缺省值，不覆盖调用方显式设置） */
export const ACHIEVEMENT_SKILL_FLAGS = {
	Ach_mrfz: true,
	forced: true,
	charlotte: true,
	lastDo: true,
	popup: false,
} as const;

/** addAchievement 的入参（对外公开的注册接口格式） */
export interface AchievementInput {
	/** 成就 id（存档键、解锁凭据） */
	id: string;
	/** 成就名（展示名） */
	name: string;
	/** 旧版的 name2 字段：与 id 相同，保留以对齐旧存档与旧成就列表，默认与 id 相同 */
	name2?: string;
	/** 成就大图（ext:WhichWay/image/gloryroad/<实际文件名>），默认是 ext:WhichWay/image/gloryroad/<id>.png */
	image?: string;
	/** 解锁条件（未解锁的隐藏成就不会展示）——纯展示文案 */
	condition?: string;
	/** 文案 / 引言，可为多段 */
	intro?: string | string[];
	/** 隐藏成就：未解锁时不剧透名字与条件 */
	hidden?: boolean;
	/** 关联干员（现版本 id，用于按干员归档） */
	relation?: string;
	/** false 表示与具体干员无关（胜场类）；缺省：有 relation 视为 true，无 relation 视为 false */
	char?: boolean;
	/** 对应的 Skill；注册时自动补齐 Ach_mrfz/forced/charlotte/lastDo/popup:false 五个标签 */
	skill?: Skill;
	/** 展示顺序（数字越小越靠前）；缺省排在所有显式 order 之后。隐藏成就恒在非隐藏之前 */
	order?: number;
	/** 结算判定：game.over 时以第一个参数调用；返回 true 即解锁（由 settlement.ts 统一执行） */
	check?: (result?: any) => boolean;
}

/** 注册表条目：字段都已归一化（name2/image/char/hidden 等必有），可安全展示 */
export interface AchievementEntry extends Omit<AchievementInput, "name2" | "image" | "hidden" | "char" | "skill" | "order"> {
	name2: string;
	image: string;
	hidden: boolean;
	char: boolean;
	/** 是否带了成就技能（带则 skillId 有值） */
	skillId?: string;
}

/** 带成就技能的条目：skill 一定是可用的技能对象（已打标），skillId 为 lib.skill 键 */
export interface AchievementEntryWithSkill extends AchievementEntry {
	skill: Skill & Record<string, any>;
	skillId: string;
}

/** 注册表提交前的缓冲条目 */
interface BufferedAchievement {
	obj: AchievementInput;
	/** 注册先后（稳定排序用） */
	seq: number;
}

const EXT_PREFIX = "ext:WhichWay/";
const IMAGE_DIR = "image/gloryroad/";

const buffer: BufferedAchievement[] = [];
let seq = 0;

/** 是否已提交（onBeforeInit 之后为 true，之后调用 addAchievement 直接抛错） */
let committed = false;

/** 提交后的注册表（按 id 索引） */
const registry: Record<string, AchievementEntry> = Object.create(null);

/** 排序后的 id 列表（即展示顺序） */
let sortedIds: string[] = [];

/** 技能是否已挂载（写入 lib.skill 并加入 lib.skill.global） */
let skillsMounted = false;

/**
 * 注册一条成就。只允许在模块顶层（求值阶段）调用；缓冲到 onBeforeInit 统一提交。
 * @param obj 成就数据
 */
export function addAchievement(obj: AchievementInput): void {
	if (committed) {
		throw new Error(
			`[WhichWay][成就] addAchievement 只能在模块顶层声明式调用（onBeforeInit 之前），不能再添加成就：${String(obj?.id)}`
		);
	}
	if (!obj || typeof obj !== "object") {
		throw new Error("[WhichWay][成就] addAchievement 的参数必须是对象");
	}
	if (typeof obj.id !== "string" || !obj.id) {
		throw new Error(`[WhichWay][成就] 成就 id 必须是非空字符串，收到 ${JSON.stringify(obj.id)}`);
	}
	if (typeof obj.name !== "string" || !obj.name) {
		throw new Error(`[WhichWay][成就] 成就「${obj.id}」必须提供非空的 name`);
	}
	if (obj.skill !== undefined && (typeof obj.skill !== "object" || obj.skill === null)) {
		throw new Error(`[WhichWay][成就] 成就「${obj.id}」的 skill 必须是技能对象`);
	}
	if (obj.check !== undefined && typeof obj.check !== "function") {
		throw new Error(`[WhichWay][成就] 成就「${obj.id}」的 check 必须是函数`);
	}
	// 缓冲期就检查重复 id，错误信息指向更明确（提交期还会再做一次全量校验）
	if (buffer.some(item => item.obj.id === obj.id)) {
		throw new Error(`[WhichWay][成就] 重复的成就 id：「${obj.id}」`);
	}
	buffer.push({ obj, seq: seq++ });
}

/** 排序比较：隐藏恒在前（隐藏之间比 order），其余比 order；order 缺省排到所有显式 order 之后，再按注册先后 */
function compareAchievements(a: BufferedAchievement, b: BufferedAchievement): number {
	const ha = a.obj.hidden === true;
	const hb = b.obj.hidden === true;
	if (ha !== hb) return ha ? -1 : 1;
	const oa = a.obj.order;
	const ob = b.obj.order;
	const aHas = typeof oa === "number";
	const bHas = typeof ob === "number";
	if (aHas && bHas) {
		if (oa !== ob) return oa - ob;
	} else if (aHas !== bHas) {
		return aHas ? -1 : 1;
	}
	return a.seq - b.seq;
}

/** 给成就技能补五个缺省标签（只写 undefined 的字段，已有值保留） */
export function applyAchievementSkillFlags(skill: Record<string, any>): Record<string, any> {
	for (const key of Object.keys(ACHIEVEMENT_SKILL_FLAGS) as Array<keyof typeof ACHIEVEMENT_SKILL_FLAGS>) {
		if (skill[key] === undefined) skill[key] = (ACHIEVEMENT_SKILL_FLAGS as Record<string, any>)[key];
	}
	return skill;
}

/** 提交注册表（由 onBeforeInit 绑定调用，幂等） */
export function commitAchievements(): void {
	if (committed) return;
	const seenSkillIds = new Set<string>();
	const entries: AchievementEntry[] = [];
	for (const item of buffer.sort(compareAchievements)) {
		const obj = item.obj;
		const skillId = obj.skill ? ACHIEVEMENT_SKILL_PREFIX + obj.id : undefined;
		if (skillId) {
			if (seenSkillIds.has(skillId) || registry[obj.id]) {
				throw new Error(`[WhichWay][成就] 重复的技能 id：「${skillId}」`);
			}
			seenSkillIds.add(skillId);
		}
		if (registry[obj.id]) {
			throw new Error(`[WhichWay][成就] 重复的成就 id：「${obj.id}」`);
		}
		const entry: AchievementEntry = {
			id: obj.id,
			name: obj.name,
			name2: obj.name2 ?? obj.id,
			image: obj.image ?? `${EXT_PREFIX}${IMAGE_DIR}${obj.id}.png`,
			condition: obj.condition,
			intro: obj.intro,
			hidden: obj.hidden === true,
			relation: obj.relation,
			char: obj.char ?? obj.relation !== undefined,
			order: obj.order,
			check: obj.check,
			skillId,
		};
		if (obj.skill && skillId) {
			// 不改调用方对象本身：浅拷贝后再打标，避免共享对象被意外改字段
			const skill = applyAchievementSkillFlags({ ...obj.skill }) as AchievementEntryWithSkill["skill"];
			(entry as AchievementEntryWithSkill).skill = skill;
		}
		registry[entry.id] = entry;
		entries.push(entry);
	}
	sortedIds = entries.map(entry => entry.id);
	committed = true;
}

/** 注册表是否已提交 */
export function isAchievementRegistryCommitted(): boolean {
	return committed;
}

/** 按 id 取一条已提交的成就；未提交或不存在返回 undefined */
export function getAchievementEntry(id: string): AchievementEntry | undefined {
	return registry[id];
}

/** 全部已提交成就（按展示顺序） */
export function listAchievements(): AchievementEntry[] {
	return sortedIds.map(id => registry[id]);
}

/** 全部已提交成就（按 id 索引的只读对象） */
export function getAchievementRegistry(): Readonly<Record<string, AchievementEntry>> {
	return registry;
}

/** 全部成就 id（按展示顺序） */
export function listAchievementIds(): string[] {
	return [...sortedIds];
}

/** 内部：取排序前的缓冲长度（仅调试用） */
export function pendingAchievementCount(): number {
	return buffer.length;
}

/**
 * 把成就技能挂载到引擎：lib.skill 写入 + game.addGlobalSkill。
 * 只在成就启动（开启且非联机）时调用；重复调用幂等。
 * @returns 本次新挂载的技能 id 列表
 */
export function mountAchievementSkills(): string[] {
	const mounted: string[] = [];
	if (skillsMounted) return mounted;
	for (const id of sortedIds) {
		const entry = registry[id];
		const skillId = entry?.skillId;
		if (!skillId) continue;
		const skill = (entry as AchievementEntryWithSkill).skill;
		if (!skill) continue;
		(lib as any).skill[skillId] = skill;
		game.addGlobalSkill(skillId);
		mounted.push(skillId);
	}
	skillsMounted = true;
	return mounted;
}

/**
 * 从引擎卸载全部成就技能（removeGlobalSkill + 删除 lib.skill 条目）。
 * 只清理带成就技能的条目；未挂载时也把残留清干净（幂等）。
 * @returns 本次实际卸载的技能 id 列表
 */
export function unmountAchievementSkills(): string[] {
	const removed: string[] = [];
	for (const id of sortedIds) {
		const skillId = registry[id]?.skillId;
		if (!skillId) continue;
		const libAny = lib as any;
		const existed = libAny.skill?.[skillId] !== undefined || libAny.skill?.global?.has?.(skillId) || libAny.skill?.global?.includes?.(skillId);
		try {
			if (libAny.skill?.global?.has?.(skillId) || libAny.skill?.global?.includes?.(skillId)) game.removeGlobalSkill(skillId);
		} catch (error) {
			console.warn(`[WhichWay][成就] 卸载全局技能失败：${skillId}`, error);
		}
		if (libAny.skill?.[skillId] !== undefined) delete libAny.skill[skillId];
		if (existed) removed.push(skillId);
	}
	skillsMounted = false;
	return removed;
}

/** 当前成就是否已挂载技能（调试用） */
export function areAchievementSkillsMounted(): boolean {
	return skillsMounted;
}

// 模块被求值时登记一次提交钩子（角色模块与 base/achievement.ts 都只缓冲，提交在 onBeforeInit）
onBeforeInit({
	name: "whichWayAchievementRegistry_commit",
	priority: 0,
	fn: () => {
		commitAchievements();
	},
});

// lib / game 延迟从 noname 取值（顶层 import 会被 rollup 提升，放在这里更直观）
import { lib, game } from "noname";

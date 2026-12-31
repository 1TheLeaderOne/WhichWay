import { lib, game, ui, get, ai, _status } from "noname";
import { register } from "../hooks.ts";

/* ================================== 常量 ================================== */

// 技能 id 统一加 mofeisi 前缀：zhimengmrfz / shixinmrfz 已被其他干员占用
const ZHI_MENG = "mofeisizhimengmrfz";
const LIU_ZHEN = "mofeisiliuzhenmrfz";
const SHI_XIN = "mofeishixinmrfz";

/** 织梦获得的技能在 additionalSkills 里的来源 key（与织梦技能 id 一致） */
const GRANT_SOURCE = ZHI_MENG;
/** 记录「因织梦获得的技能 → 被它替换掉的原技能」的 storage key */
const GRANT_STORAGE = `${ZHI_MENG}_grants`;
/** 留真结算中的防重入标记 */
const RUNNING_FLAG = `${LIU_ZHEN}_running`;
/** 记录因留真而临时获得（直到莫菲丝回合结束）的技能 */
const LIUZHEN_GRANT_STORAGE = `${LIU_ZHEN}_grants`;
/**
 * 留真用的内部辅助技（不显示、不产生技能栏变化）：
 * 借助引擎 createTrigger 的 hookTrigger.after，让任意触发技结算完后都一定发出 triggerAfter，
 * 从而覆盖 popup: false / 静默触发等不会产生 logSkill 事件的技能。
 */
const REVEAL_HOOK = "mofeisiliuzhen_hook";

type GrantRecord = {
	/** 因织梦获得的技能 */
	skill: string;
	/** 被该技能替换掉的原技能 */
	original: string;
};

/* ================================ 织梦：技能池 ================================ */

/** 明确不进技能池的两个扩展包：线下武将（offline）与四象封印（sixiang） */
const EXCLUDED_PACKS = new Set(["offline", "sixiang"]);
/** 限定专属（xianding）中作为保底来源的三个分组：武庙、谋定天下、君威盖世 */
const EXCLUSIVE_SORT_GROUPS = ["sp2_wumiao", "sp2_mouding", "sp2_junwei"] as const;

/**
 * 是否是「可以作为织梦抽取结果」的武将技能。
 *
 * - 至少要能作为正常技能展示：技能名、技能描述、技能定义齐全；
 * - 引擎的 skillDisabled 已经排除了 unique / temp / sub / fixed / vanish（含缺翻译）；
 * - 再排除 charlotte 辅助技、隐匿技与主公技（主公技离开主公技身份基本无法正常结算）。
 */
function isPoolSkill(skill: string): boolean {
	const info = lib.skill[skill] as any;
	if (!info) return false;
	if (lib.filter.skillDisabled(skill)) return false;
	if (info.charlotte || info.hiddenSkill || info.zhuSkill) return false;
	return true;
}

/** 读取一个角色定义里的技能列表（兼容数组形态与初始化后的对象形态） */
function getRawSkills(raw: any): string[] {
	if (!raw) return [];
	return Array.isArray(raw) ? raw[3] || [] : Array.isArray(raw.skills) ? raw.skills : [];
}

/**
 * 限定专属（xianding）中「武庙 / 谋定天下 / 君威盖世」三个分组里所有武将的技能 id。
 * 直接读取引擎运行时的 lib.characterSort.xianding，避免硬编码武将名单随版本变化失效。
 */
function getExclusiveSkills(): Set<string> {
	const result = new Set<string>();
	const sort = (lib as any).characterSort?.xianding;
	if (!sort) return result;
	const packs = (lib.characterPack || {}) as Record<string, any>;
	for (const group of EXCLUSIVE_SORT_GROUPS) {
		for (const name of sort[group] || []) {
			const raw = (lib.character as any)?.[name] || packs.xianding?.[name];
			for (const skill of getRawSkills(raw)) result.add(skill);
		}
	}
	return result;
}

/**
 * 收集技能池：
 * - standard：标准包（08 + 13 + 19 + 23 四个版本同属 lib.characterPack.standard）；
 * - exclusive：限定专属（xianding）的武庙、谋定天下、君威盖世三个分组里的技能；
 * - others：其余所有武将包（含驶舰之向干员），但排除 offline / sixiang。
 *
 * 同时出现在多个分类里的技能按 standard → exclusive → others 的优先级归类。
 *
 * offline / sixiang 采用「按技能 id 全量拉黑」而不是只跳过这两个包：
 * 这两个包里有部分武将复用了标准包/其他包的技能 id（例如线下武将也写了某些标准技能），
 * 仅跳过包会让这些同 id 技能仍从别的包进入池子。为保证抽出的技能绝不属于 offline / sixiang，
 * 先收集这两个包里出现过的所有技能 id，任何来源只要命中就排除。
 */
function collectSkillPools(): { standard: string[]; exclusive: string[]; others: string[] } {
	const standard = new Set<string>();
	const exclusive = new Set<string>();
	const others = new Set<string>();
	const packs = (lib.characterPack || {}) as Record<string, any>;

	const bannedSkills = new Set<string>();
	for (const packName of EXCLUDED_PACKS) {
		const pack = packs[packName];
		if (!pack || typeof pack !== "object") continue;
		for (const name of Object.keys(pack)) {
			const raw = lib.character[name] || pack[name];
			for (const skill of getRawSkills(raw)) bannedSkills.add(skill);
		}
	}
	const exclusiveSkills = getExclusiveSkills();

	for (const packName of Object.keys(packs)) {
		if (EXCLUDED_PACKS.has(packName)) continue;
		// mode_ 开头的是模式自带武将（士兵、君主等），并非武将包
		if (packName.startsWith("mode_")) continue;
		const pack = packs[packName];
		if (!pack || typeof pack !== "object") continue;
		for (const name of Object.keys(pack)) {
			const raw = lib.character[name] || pack[name];
			for (const skill of getRawSkills(raw)) {
				if (bannedSkills.has(skill)) continue;
				if (!isPoolSkill(skill)) continue;
				if (packName === "standard") standard.add(skill);
				else if (exclusiveSkills.has(skill)) exclusive.add(skill);
				else others.add(skill);
			}
		}
	}
	// 同一技能只保留优先级最高的分类，保证三个池子互不重叠
	for (const skill of standard) {
		exclusive.delete(skill);
		others.delete(skill);
	}
	for (const skill of exclusive) others.delete(skill);
	return { standard: [...standard], exclusive: [...exclusive], others: [...others] };
}

function shuffleArray<T>(list: T[]): T[] {
	for (let i = list.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[list[i], list[j]] = [list[j], list[i]];
	}
	return list;
}

/** 某角色武将牌上当前可被替换的技能（player.skills 即武将牌技能栏） */
function getCardSkills(player: any): string[] {
	const list: string[] = [];
	for (const skill of player.skills || []) {
		const info = lib.skill[skill] as any;
		if (!info || info.charlotte || info.sub || info.vanish || info.hiddenSkill) continue;
		if (!lib.translate[skill]) continue;
		if (list.includes(skill)) continue;
		list.push(skill);
	}
	return list;
}

/**
 * 随机抽三个互不相同的技能：
 * - 必定包含 1 个来自标准包的技能；
 * - 必定包含 1 个来自限定专属「武庙 / 谋定天下 / 君威盖世」的技能；
 * - 第三个优先从其余非标准包技能里随机（不与已抽重复）；极端不足时依次用标准包/限定专属补足；
 * - 不抽已经以任何形式被玩家或其目标拥有、或写在二者武将牌上的技能（避免「替换成自己已经有的技能」与无意义替换）；
 * - 不抽二者织梦记录里出现过的技能、以及二者因留真临时获得/记录过的技能（避免与旧记录撞车）。
 */
function drawZhimengSkills(player: any, target: any): string[] {
	const excluded = new Set<string>();
	for (const owner of [player, target]) {
		for (const skill of owner.getSkills(false, false, false)) excluded.add(skill);
		for (const skill of owner.getStockSkills(true, true)) excluded.add(skill);
		for (const record of getGrantList(owner)) {
			excluded.add(record.skill);
			excluded.add(record.original);
		}
		for (const skill of getLiuzhenGrantList(owner)) excluded.add(skill);
	}
	const { standard, exclusive, others } = collectSkillPools();
	const stdPool = shuffleArray(standard.filter(skill => !excluded.has(skill)));
	const excPool = shuffleArray(exclusive.filter(skill => !excluded.has(skill)));
	const otherPool = shuffleArray(others.filter(skill => !excluded.has(skill)));
	const picked: string[] = [];
	// 先保证一个标准包技能
	if (stdPool.length) picked.push(stdPool[0]);
	// 再保证一个限定专属（武庙 / 谋定天下 / 君威盖世）技能
	const excPick = excPool.find(skill => !picked.includes(skill));
	if (excPick) picked.push(excPick);
	// 第三个优先取其他非标准包；不足时依次从标准包、限定专属的剩余技能补足
	for (const pool of [otherPool, stdPool, excPool]) {
		for (const skill of pool) {
			if (picked.length >= 3) break;
			if (!picked.includes(skill)) picked.push(skill);
		}
		if (picked.length >= 3) break;
	}
	// 打乱展示顺序，标准包/限定专属技能不一定总在前两位
	return shuffleArray(picked);
}

/* ============================ 织梦：记录与恢复钩子 ============================ */

function getGrantList(player: any): GrantRecord[] {
	const list = player?.storage?.[GRANT_STORAGE];
	return Array.isArray(list) ? (list as GrantRecord[]) : [];
}

function setGrantList(player: any, list: GrantRecord[]): void {
	if (list.length) player.storage[GRANT_STORAGE] = list;
	else delete player.storage[GRANT_STORAGE];
}

function removeGrantRecord(player: any, record: GrantRecord): void {
	const list = getGrantList(player);
	const index = list.indexOf(record);
	if (index >= 0) list.splice(index, 1);
	setGrantList(player, list);
}

/** 因留真而临时获得的技能列表（直到莫菲丝的回合结束） */
function getLiuzhenGrantList(player: any): string[] {
	const list = player?.storage?.[LIUZHEN_GRANT_STORAGE];
	return Array.isArray(list) ? (list as string[]) : [];
}

function setLiuzhenGrantList(player: any, list: string[]): void {
	if (list.length) player.storage[LIUZHEN_GRANT_STORAGE] = list;
	else delete player.storage[LIUZHEN_GRANT_STORAGE];
}

/** 某角色是否持有因织梦或留真而获得的技能/记录 */
function hasObtainedGrant(player: any): boolean {
	return getGrantList(player).length > 0 || getLiuzhenGrantList(player).length > 0;
}

/** 结构性判断某技能当前是否挂在角色身上（不受技能封禁 / 过滤影响） */
function hasRawSkill(player: any, skill: string): boolean {
	if (player.skills?.includes(skill)) return true;
	if (player.tempSkills?.[skill]) return true;
	for (const value of Object.values(player.additionalSkills || {}) as any[]) {
		if (Array.isArray(value) ? value.includes(skill) : value === skill) return true;
	}
	return false;
}

/** 把被替换掉的原技能重新放回武将牌技能栏 */
function restoreOriginalSkill(player: any, original: string): boolean {
	if (!original || !lib.skill[original]) return false;
	if (player.skills.includes(original)) return false;
	player.addSkillLog(original);
	return true;
}

/** 按需准备内部辅助技（运行时注册，不进入 whichWaySave.allSkills 与技能池） */
function ensureRevealHookSkill(): void {
	if (lib.skill[REVEAL_HOOK]) return;
	(lib.skill as any)[REVEAL_HOOK] = {
		charlotte: true,
		direct: true,
		popup: false,
		keepSkill: true,
		hookTrigger: {
			after() {
				return true;
			},
		},
	};
}

/** 给场上所有角色临时挂上内部 hookTrigger 辅助技，使任何触发技结算后都能被留真观察 */
function ensureRevealHooks(): void {
	ensureRevealHookSkill();
	for (const current of game.players || []) {
		if (!current || current._hookTrigger?.includes(REVEAL_HOOK)) continue;
		current.addSkill(REVEAL_HOOK, null, null, true);
	}
}

/** 场上已不存在因织梦/留真获得的技能时，回收所有辅助 hookTrigger 技能 */
function releaseRevealHooksIfIdle(): void {
	if ((game.players || []).some((current: any) => hasObtainedGrant(current))) return;
	for (const current of game.players || []) {
		if (current?._hookTrigger?.includes(REVEAL_HOOK)) current.removeSkill(REVEAL_HOOK);
	}
}

/**
 * 织梦/留真相关技能的失去统一钩子：
 * - 因织梦获得的技能失去后，恢复被该技能替换掉的原技能；
 * - 因留真临时获得的技能失去后（回合结束到期、被其他效果移除等），清理留真记录。
 *
 * 通过引擎的 removeSkillCheck 同步钩子捕获任意途径的失去（留真、其他角色移除技能、清空技能等）；
 * 只对「此刻确实已不再拥有该技能」的情况生效，避免同名技能还由其他来源持有时误触发。
 */
function ensureRestoreHook(): void {
	const hooks = (lib as any).hooks;
	if (!hooks || hooks.__whichWayMorphsRestoreChecked) return;
	hooks.__whichWayMorphsRestoreChecked = true;
	if (!Array.isArray(hooks.removeSkillCheck)) hooks.removeSkillCheck = [];
	hooks.removeSkillCheck.push((skill: string, player: any) => {
		if (!player) return;
		let changed = false;
		if (player.storage?.[GRANT_STORAGE]) {
			const list = getGrantList(player);
			const index = list.findIndex(record => record.skill === skill);
			// 同名技能仍挂在身上（其他来源 / 未被真正移除）时不视为失去
			if (index >= 0 && !hasRawSkill(player, skill)) {
				const [record] = list.splice(index, 1);
				setGrantList(player, list);
				const sourceList = player.additionalSkills?.[GRANT_SOURCE];
				if (Array.isArray(sourceList) && !sourceList.length) delete player.additionalSkills[GRANT_SOURCE];
				restoreOriginalSkill(player, record.original);
				changed = true;
			}
		}
		if (player.storage?.[LIUZHEN_GRANT_STORAGE]) {
			const list = getLiuzhenGrantList(player);
			if (list.includes(skill) && !hasRawSkill(player, skill)) {
				setLiuzhenGrantList(
					player,
					list.filter(item => item !== skill)
				);
				changed = true;
			}
		}
		if (changed) releaseRevealHooksIfIdle();
	});
}

/**
 * 让 owner 失去 original、获得 incoming：
 * - original 走 changeSkills 正常移出武将牌（触发失去技能相关事件与日志）；
 * - incoming 走 addAdditionalSkills 进入「额外技能」而非武将牌技能栏，因此不算其武将牌上的技能，
 *   也会被留真识别并清理；
 * - 登记记录，之后 incoming 失去时恢复 original。
 */
async function applyZhimengReplacement(owner: any, original: string, incoming: string): Promise<void> {
	await owner.changeSkills([], [original]);
	await owner.addAdditionalSkills(GRANT_SOURCE, incoming, true);
	const list = getGrantList(owner);
	list.push({ skill: incoming, original });
	setGrantList(owner, list);
	ensureRevealHooks();
}

/**
 * 让场上所有角色失去因织梦和留真而获得的技能，返回因此实际失去的技能列表（可含同名，用于计算 X）。
 * 织梦获得的技能失去时由钩子自动恢复被替换的原技能；留真临时技能失去时只清理记录。
 */
function stripAllObtainedSkills(): string[] {
	const lostSkills: string[] = [];
	for (const current of game.players.slice()) {
		// 先处理织梦获得的技能
		const records = getGrantList(current).slice();
		for (const record of records) {
			// 用结构性持有判断：即使技能正被「封禁非锁定技」等效果暂时屏蔽，也仍然要真正移除它
			if (!hasRawSkill(current, record.skill)) {
				// 记录还在但技能已经不在身上（非正常路径）：只清理记录并补回原技能
				removeGrantRecord(current, record);
				restoreOriginalSkill(current, record.original);
				continue;
			}
			current.removeSkillLog(record.skill);
			if (!hasRawSkill(current, record.skill)) lostSkills.push(record.skill);
		}
		// 再处理留真临时获得的技能
		const tempSkills = getLiuzhenGrantList(current).slice();
		for (const skill of tempSkills) {
			if (!hasRawSkill(current, skill)) {
				setLiuzhenGrantList(
					current,
					getLiuzhenGrantList(current).filter(item => item !== skill)
				);
				continue;
			}
			current.removeSkillLog(skill);
			if (!hasRawSkill(current, skill)) lostSkills.push(skill);
		}
	}
	releaseRevealHooksIfIdle();
	return lostSkills;
}

/**
 * 留真：莫菲丝获得其中一个失去的技能直到自己的回合结束。
 * 使用 addTempSkill(..., {player:"phaseAfter"}) 由引擎在莫菲丝自己的回合结束时自动移除。
 */
function grantLiuzhenTempSkill(player: any, skill: string): boolean {
	if (!skill || !lib.skill[skill]) return false;
	if (hasRawSkill(player, skill)) return false;
	player.addTempSkill(skill, { player: "phaseAfter" });
	if (!hasRawSkill(player, skill)) return false;
	const list = getLiuzhenGrantList(player);
	if (!list.includes(skill)) list.push(skill);
	setLiuzhenGrantList(player, list);
	ensureRevealHooks();
	game.log(player, "获得了技能", `#g【${get.translation(skill)}】`);
	return true;
}

/* ================================== 工具 ================================== */

/** 技能选择按钮的 HTML（技能名 + 当前技能描述） */
function skillButtonHTML(skill: string, owner: any): string {
	let desc = "";
	try {
		desc = get.skillInfoTranslation(skill, owner, false) || "";
	} catch (e) {
		desc = lib.translate[`${skill}_info`] || "";
	}
	return `<div class="popup text" style="width:calc(100% - 10px);display:inline-block"><div class="skill">【${get.translation(skill)}】</div><div>${desc}</div></div>`;
}

/** AI 用的粗略技能价值，取不到时按 0 处理 */
function zhimengSkillValue(skill: string): number {
	try {
		const info = lib.skill[skill] as any;
		if (!info) return 0;
		if (info.ai?.neg) return -5;
		const rank = get.skillRank(skill, "in");
		return typeof rank === "number" && Number.isFinite(rank) ? rank : 0;
	} catch (e) {
		return 0;
	}
}

/* ============================ 织梦：交互界面与 AI ============================ */

type ZhimengPick = {
	/** 角色A（莫菲丝）被替换的原技能 */
	ownOriginal: string;
	/** 替换给角色A的新技能 */
	ownIncoming: string;
	/** 角色B（目标）被替换的原技能 */
	targetOriginal: string;
	/** 替换给角色B的新技能 */
	targetIncoming: string;
};

const ZHIMENG_UI_CSS = `
.dialog.morphs-zhimeng-dialog {
	/*
	 * 引擎会根据 documentZoom 给 body 加 transform: scale(...)，body 内部坐标已按缩放放大/缩小。
	 * 这里用 fixed + 百分比（相对于缩放后的 body 可用区域），不使用 vw/vh，避免缩放后再次按视口尺寸计算而溢出屏幕。
	 * 同时用 flex 布局让内容容器在高度受限时内部滚动。
	 */
	box-sizing: border-box !important;
	position: fixed !important;
	z-index: 10 !important;
	left: 50% !important;
	top: 50% !important;
	transform: translate(-50%, -50%) !important;
	display: flex !important;
	flex-direction: column !important;
	width: 94% !important;
	max-width: 1120px !important;
	height: auto !important;
	min-height: 0 !important;
	max-height: 88% !important;
	margin: 0 !important;
	padding: 10px !important;
	border: none !important;
	border-radius: 8px !important;
	background: rgba(0, 0, 0, 0.68) !important;
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4) !important;
	overflow: hidden !important;
}
.dialog.morphs-zhimeng-dialog .content-container {
	position: relative !important;
	flex: 1 1 auto !important;
	width: 100% !important;
	height: auto !important;
	min-height: 0 !important;
	max-height: none !important;
	overflow-y: auto !important;
	overflow-x: hidden !important;
}
.dialog.morphs-zhimeng-dialog .content {
	position: relative !important;
	display: block !important;
	width: 100% !important;
	height: auto !important;
	max-width: none !important;
	padding: 0 !important;
	overflow: visible !important;
}
.dialog.morphs-zhimeng-dialog .content > .wwmz-wrap {
	width: 100% !important;
	margin: 0 !important;
	padding: 0 !important;
}
.wwmz-wrap {
	box-sizing: border-box;
	display: block !important;
	position: relative !important;
	width: 100% !important;
	color: #ffffff;
	font-family: inherit;
	font-size: 16px;
	font-weight: normal;
	line-height: 1.5;
	text-align: left;
	letter-spacing: normal;
	user-select: none;
}
/* 引擎全局样式把所有 div 设为 inline-block + absolute，这里把自定义面板内的 div 恢复为正常流布局 */
.wwmz-wrap div {
	position: static;
	transition: none;
}
.wwmz-head {
	display: flex;
	align-items: baseline;
	gap: 6px;
	padding: 2px 4px 8px;
	border-bottom: 1px solid rgba(255, 255, 255, 0.18);
}
.wwmz-title {
	flex: none;
	font-size: 18px;
	font-weight: 700;
	color: #ffffff;
	white-space: nowrap;
	letter-spacing: normal;
}
.wwmz-hint {
	font-size: 16px;
	font-weight: normal;
	color: #e8e8e8;
	line-height: 1.45;
	letter-spacing: normal;
}
.wwmz-board {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	gap: 10px;
	margin-top: 10px;
}
.wwmz-panel {
	box-sizing: border-box;
	min-width: 0;
	padding: 8px 10px 10px;
	border: none;
	border-radius: 4px;
	background: rgba(0, 0, 0, 0.2);
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3);
}
.wwmz-panel-a { border-top: 2px solid #7b52a8; }
.wwmz-panel-b { border-top: 2px solid #3f76ae; }
.wwmz-panel-replace { margin-top: 10px; border-top: 2px solid #85714a; }
.wwmz-panel-head {
	display: flex;
	align-items: baseline;
	flex-wrap: wrap;
	gap: 8px;
	margin-bottom: 8px;
	padding: 0;
}
.wwmz-role-tag {
	display: inline-block;
	flex: none;
	padding: 1px 8px;
	border-radius: 3px;
	font-size: 15px;
	font-weight: 700;
	letter-spacing: normal;
	color: #ffffff;
	background: #6d4396;
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
}
.wwmz-panel-b .wwmz-role-tag { background: #336496; }
.wwmz-panel-replace .wwmz-role-tag { background: #6b5a37; }
.wwmz-role-name {
	display: inline-block;
	font-size: 17px;
	font-weight: 700;
	color: #ffffff;
}
.wwmz-sub {
	font-size: 14px;
	font-weight: normal;
	color: #cfcfcf;
	line-height: 1.5;
}
.wwmz-list {
	display: flex;
	flex-direction: column;
	gap: 6px;
}
.wwmz-choice {
	position: relative;
	box-sizing: border-box;
	display: block;
	width: 100%;
	min-height: 0;
	margin: 0;
	padding: 6px 10px;
	border: none;
	border-radius: 4px;
	background: rgba(0, 0, 0, 0.2);
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3);
	color: #f2f2f2;
	font: inherit;
	font-size: 16px;
	font-weight: normal;
	line-height: 1.5;
	letter-spacing: normal;
	text-align: left;
	white-space: normal;
	overflow: visible;
	text-overflow: clip;
	word-break: break-word;
	overflow-wrap: anywhere;
	cursor: pointer;
	outline: none;
	appearance: none;
	-webkit-appearance: none;
	transition: background-color 0.12s ease, box-shadow 0.12s ease;
}
.wwmz-choice:hover {
	background-color: rgba(47, 90, 130, 0.6);
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
}
.wwmz-skill-name { font-weight: 700; color: #ffffff; }
.wwmz-skill-desc { font-weight: normal; color: #e6e6e6; }
.wwmz-choice.wwmz-pending-a {
	background-color: rgba(115, 69, 164, 0.85);
	box-shadow: 0 0 0 1px #b596d4;
}
.wwmz-choice.wwmz-pending-b {
	background-color: rgba(46, 104, 162, 0.85);
	box-shadow: 0 0 0 1px #96bfe2;
}
.wwmz-choice.wwmz-pending-a .wwmz-skill-desc,
.wwmz-choice.wwmz-pending-b .wwmz-skill-desc,
.wwmz-choice.wwmz-pick-a .wwmz-skill-desc,
.wwmz-choice.wwmz-pick-b .wwmz-skill-desc { color: #ffffff; }
.wwmz-choice.wwmz-pick-a {
	background-color: #7a48b5;
	box-shadow: 0 0 0 1px #b58ddd;
	color: #ffffff;
}
.wwmz-choice.wwmz-pick-a:hover { background-color: #8754c4; }
.wwmz-choice.wwmz-pick-b {
	background-color: #3578bd;
	box-shadow: 0 0 0 1px #9ac3e8;
	color: #ffffff;
}
.wwmz-choice.wwmz-pick-b:hover { background-color: #3f86cc; }
.wwmz-choice[data-badge] { padding-right: 78px; }
.wwmz-choice[data-badge]::after {
	content: attr(data-badge);
	position: absolute;
	right: 8px;
	top: 50%;
	transform: translateY(-50%);
	padding: 1px 6px;
	border-radius: 3px;
	background: rgba(0, 0, 0, 0.35);
	color: #ffffff;
	font-size: 13px;
	font-weight: normal;
	line-height: 1.4;
	white-space: nowrap;
	pointer-events: none;
}
.wwmz-wrap .wwmz-footer {
	position: sticky;
	bottom: -1px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	margin-top: 10px;
	padding: 8px 4px 2px;
	background: rgba(22, 22, 22, 0.94);
	border-radius: 4px;
}
.wwmz-tip {
	font-size: 14px;
	font-weight: normal;
	color: #cccccc;
	line-height: 1.5;
}
.wwmz-confirm {
	appearance: none;
	-webkit-appearance: none;
	flex: none;
	min-width: 130px;
	padding: 7px 26px;
	border: none;
	border-radius: 4px;
	background: linear-gradient(180deg, #d9a848 0%, #b77f28 100%);
	box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.25);
	color: #ffffff;
	font: inherit;
	font-size: 18px;
	font-weight: 700;
	letter-spacing: normal;
	text-shadow: 0 0 2px rgba(0, 0, 0, 0.6);
	cursor: pointer;
	outline: none;
	transition: filter 0.12s ease, opacity 0.12s ease;
}
.wwmz-confirm:hover:not(:disabled) { filter: brightness(1.08); }
.wwmz-confirm:active:not(:disabled) { filter: brightness(0.96); }
.wwmz-confirm:disabled {
	opacity: 0.42;
	filter: grayscale(0.35);
	cursor: not-allowed;
}
@media (max-width: 720px) {
	.wwmz-board { grid-template-columns: 1fr; gap: 8px; }
	.wwmz-head { align-items: flex-start; flex-direction: column; gap: 2px; }
	.wwmz-choice { font-size: 15px; padding: 5px 8px; }
	.wwmz-choice[data-badge] { padding-right: 72px; }
	.wwmz-choice[data-badge]::after { font-size: 12px; right: 6px; }
	.wwmz-confirm { min-width: 110px; padding: 6px 20px; font-size: 17px; }
}
`;

const ZHIMENG_UI_HTML = `
<div class="wwmz-wrap" data-pending="">
	<div class="wwmz-head">
		<span class="wwmz-title">织梦：</span>
		<span class="wwmz-hint" data-ref="hint"></span>
	</div>
	<div class="wwmz-board">
		<section class="wwmz-panel wwmz-panel-a">
			<div class="wwmz-panel-head">
				<span class="wwmz-role-tag">角色A</span>
				<span class="wwmz-role-name" data-ref="nameA"></span>
			</div>
			<div class="wwmz-list" data-ref="listA"></div>
		</section>
		<section class="wwmz-panel wwmz-panel-b">
			<div class="wwmz-panel-head">
				<span class="wwmz-role-tag">角色B</span>
				<span class="wwmz-role-name" data-ref="nameB"></span>
			</div>
			<div class="wwmz-list" data-ref="listB"></div>
		</section>
	</div>
	<section class="wwmz-panel wwmz-panel-replace">
		<div class="wwmz-panel-head">
			<span class="wwmz-role-tag">替换技能</span>
			<span class="wwmz-sub">已随机抽取三个技能，请为角色A和角色B各选择一个不同的替换技能</span>
		</div>
		<div class="wwmz-list wwmz-list-replace" data-ref="listR"></div>
	</section>
	<div class="wwmz-footer">
		<span class="wwmz-tip">点击已选的技能可重新选择；同一个替换技能不能重复使用</span>
		<button type="button" class="wwmz-confirm" data-ref="confirm" disabled>确定</button>
	</div>
</div>
`;

/**
 * 技能条目的技能描述 HTML。
 * 保留引擎的富文本标记（例如 <noname-poptip> 术语解释标签、颜色标签、换行等），不要剥离或转义标签。
 */
function zhimengSkillDescription(skill: string, owner: any): string {
	try {
		const raw = String(get.skillInfoTranslation(skill, owner, false) || "");
		if (raw) return raw.trim();
		return String(lib.translate[`${skill}_info`] || "").trim();
	} catch (e) {
		return "";
	}
}

/** AI：在所有合法配对里选择对己方最有利的组合（给自己高价值、给敌人低价值、换掉敌人高价值技能） */
function chooseZhimengByAI(ownSkills: string[], targetSkills: string[], drawn: string[]): ZhimengPick {
	let best: ZhimengPick | null = null;
	let bestScore = -Infinity;
	for (const ownOriginal of ownSkills) {
		const ownValue = zhimengSkillValue(ownOriginal);
		for (const targetOriginal of targetSkills) {
			const targetValue = zhimengSkillValue(targetOriginal);
			for (const ownIncoming of drawn) {
				const ownIncomingValue = zhimengSkillValue(ownIncoming);
				for (const targetIncoming of drawn) {
					if (targetIncoming === ownIncoming) continue;
					const targetIncomingValue = zhimengSkillValue(targetIncoming);
					const score = ownIncomingValue - ownValue + (targetValue - targetIncomingValue);
					if (score > bestScore) {
						bestScore = score;
						best = { ownOriginal, ownIncoming, targetOriginal, targetIncoming };
					}
				}
			}
		}
	}
	if (best) return best;
	return {
		ownOriginal: ownSkills[0],
		ownIncoming: drawn[0],
		targetOriginal: targetSkills[0],
		targetIncoming: drawn[1] || drawn[0],
	};
}

/**
 * 真人玩家的织梦交互面板：
 * 左侧角色A（莫菲丝）、右侧角色B（目标）、下方三个抽取到的替换技能。
 * 先点角色A的一个技能，再点一个替换技能 → 两者渲染为紫色；
 * 再点角色B的一个技能，再点另一个替换技能 → 两者渲染为蓝色；最后点确定完成交换。
 * 返回一个在玩家点确定时 resolve 的 Promise。
 */
function chooseZhimengByUI(player: any, target: any, ownSkills: string[], targetSkills: string[], drawn: string[]): Promise<ZhimengPick> {
	return new Promise((resolve, reject) => {
		let settled = false;
		const dialog = ui.create.dialog("hidden");
		dialog.classList.add("morphs-zhimeng-dialog");
		dialog.content.innerHTML = `<style>${ZHIMENG_UI_CSS}</style>${ZHIMENG_UI_HTML}`;
		const root = dialog.content.querySelector(".wwmz-wrap") as HTMLElement;
		const $ = (ref: string) => root.querySelector(`[data-ref="${ref}"]`) as HTMLElement;
		const elHint = $("hint");
		const elListA = $("listA");
		const elListB = $("listB");
		const elListR = $("listR");
		const elConfirm = $("confirm") as HTMLButtonElement;
		$("nameA").textContent = get.translation(player);
		$("nameB").textContent = get.translation(target);

		const state: {
			ownSkill: string | null;
			ownIncoming: string | null;
			targetSkill: string | null;
			targetIncoming: string | null;
			pending: "own" | "target" | null;
		} = {
			ownSkill: null,
			ownIncoming: null,
			targetSkill: null,
			targetIncoming: null,
			pending: null,
		};

		const refresh = () => {
			root.dataset.pending = state.pending || "";
			for (const btn of Array.from(root.querySelectorAll(".wwmz-choice")) as HTMLButtonElement[]) {
				const role = btn.dataset.role;
				const skill = btn.dataset.skill || "";
				btn.classList.remove("wwmz-pending-a", "wwmz-pending-b", "wwmz-pick-a", "wwmz-pick-b");
				delete btn.dataset.badge;
				if (role === "own") {
					if (state.ownSkill === skill) btn.classList.add(state.ownIncoming ? "wwmz-pick-a" : "wwmz-pending-a");
				} else if (role === "target") {
					if (state.targetSkill === skill) btn.classList.add(state.targetIncoming ? "wwmz-pick-b" : "wwmz-pending-b");
				} else {
					if (state.ownIncoming === skill) {
						btn.classList.add("wwmz-pick-a");
						btn.dataset.badge = "角色A";
					} else if (state.targetIncoming === skill) {
						btn.classList.add("wwmz-pick-b");
						btn.dataset.badge = "角色B";
					}
				}
			}
			const ready = Boolean(
				state.ownSkill && state.ownIncoming && state.targetSkill && state.targetIncoming && state.ownIncoming !== state.targetIncoming
			);
			elConfirm.disabled = !ready;
			if (ready) {
				elHint.textContent = "紫色组合与蓝色组合已完成，请点击「确定」完成交换。";
			} else if (state.pending === "own") {
				elHint.textContent = "已选择角色A的技能，请点击下方一个「替换技能」，两者将渲染为紫色。";
			} else if (state.pending === "target") {
				elHint.textContent = "已选择角色B的技能，请点击下方另一个「替换技能」，两者将渲染为蓝色。";
			} else if (state.ownIncoming && !state.targetSkill) {
				elHint.textContent = "角色A的紫色组合已完成，请选择角色B的一个技能，再为角色B选择替换技能。";
			} else if (state.targetIncoming && !state.ownSkill) {
				elHint.textContent = "角色B的蓝色组合已完成，请选择角色A的一个技能，再为角色A选择替换技能。";
			} else {
				elHint.textContent = "请选择角色A的一个技能，再点击要替换给角色A的技能；然后为角色B选择技能和替换技能。";
			}
		};

		const onChoice = (role: string, skill: string) => {
			if (role === "own") {
				// 若另一个角色只选了一半，切换选择时清掉未成对的半选
				if (state.targetSkill && !state.targetIncoming) state.targetSkill = null;
				state.ownSkill = skill;
				state.ownIncoming = null;
				state.pending = "own";
				refresh();
				return;
			}
			if (role === "target") {
				if (state.ownSkill && !state.ownIncoming) state.ownSkill = null;
				state.targetSkill = skill;
				state.targetIncoming = null;
				state.pending = "target";
				refresh();
				return;
			}
			// 点击的是下方替换技能
			if (state.pending === "own") {
				if (state.ownSkill === null) {
					elHint.textContent = "请先选择角色A的一个技能。";
					return;
				}
				if (state.targetIncoming === skill) {
					elHint.textContent = "同一个替换技能不能同时给角色A和角色B，请为角色A选择另一个。";
					return;
				}
				state.ownIncoming = skill;
				state.pending = null;
				refresh();
				return;
			}
			if (state.pending === "target") {
				if (state.targetSkill === null) {
					elHint.textContent = "请先选择角色B的一个技能。";
					return;
				}
				if (state.ownIncoming === skill) {
					elHint.textContent = "同一个替换技能不能同时给角色A和角色B，请为角色B选择另一个。";
					return;
				}
				state.targetIncoming = skill;
				state.pending = null;
				refresh();
				return;
			}
			elHint.textContent = "请先点击角色A或角色B面板里的一个技能，再选择替换技能。";
		};

		// 所有技能条目统一为「技能名：技能描述」；技能名加粗，文本内容保持该格式
		const addChoice = (container: HTMLElement, role: string, skill: string, desc: string, extraClass = "") => {
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = `wwmz-choice ${extraClass}`.trim();
			btn.dataset.role = role;
			btn.dataset.skill = skill;
			const nameEl = document.createElement("span");
			nameEl.className = "wwmz-skill-name";
			nameEl.textContent = get.translation(skill);
			const descEl = document.createElement("span");
			descEl.className = "wwmz-skill-desc";
			// 描述本身可能包含 <noname-poptip> 等原生富文本标签，需要按 HTML 渲染
			descEl.innerHTML = `：${desc || "（无技能描述）"}`;
			btn.appendChild(nameEl);
			btn.appendChild(descEl);
			btn.addEventListener("click", ev => {
				// 点击术语解释标签只查看 poptip，不触发技能选择，也不让事件继续冒泡干扰游戏事件
				if ((ev.target as Element | null)?.closest?.("noname-poptip")) {
					ev.stopPropagation();
					return;
				}
				ev.preventDefault();
				ev.stopPropagation();
				onChoice(role, skill);
			});
			container.appendChild(btn);
			return btn;
		};

		for (const skill of ownSkills) {
			addChoice(elListA, "own", skill, zhimengSkillDescription(skill, player));
		}
		for (const skill of targetSkills) {
			addChoice(elListB, "target", skill, zhimengSkillDescription(skill, target));
		}
		for (const skill of drawn) {
			addChoice(elListR, "replace", skill, zhimengSkillDescription(skill, player), "wwmz-choice-replace");
		}

		elConfirm.addEventListener("click", ev => {
			ev.preventDefault();
			ev.stopPropagation();
			if (settled || elConfirm.disabled) return;
			if (!state.ownSkill || !state.ownIncoming || !state.targetSkill || !state.targetIncoming) return;
			settled = true;
			const result: ZhimengPick = {
				ownOriginal: state.ownSkill,
				ownIncoming: state.ownIncoming,
				targetOriginal: state.targetSkill,
				targetIncoming: state.targetIncoming,
			};
			dialog.close();
			resolve(result);
		});

		try {
			refresh();
			dialog.open();
		} catch (e) {
			settled = true;
			try {
				dialog.close();
			} catch (err) {
				// ignore
			}
			reject(e);
		}
	});
}

/* ================================== 注册 ================================== */

register("char_4152_morphs", {
	character: {
		sex: "female",
		group: "weimrfz",
		hp: 3,
		pack: "legendSJZX",
		skills: [ZHI_MENG, LIU_ZHEN, SHI_XIN],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "莫菲丝",
	title: "未眠造梦师",
	intro:
		"莫菲丝，自称“梦城堡最好的造梦师”的年轻维多利亚术师，佩洛族，先天性矿石病患者。她擅长以源石技艺操控梦境，能自由出入他人的梦境，曾以“梦境心理辅导”的方式为罗德岛的干员与患者带来好梦。在干员爱丽丝与贝娜的协助下，罗德岛循着梦境的线索找到了她；她身边跟着被她称作“跟班”的沃尔夫先生。在爱丽丝的担保下，莫菲丝以与爱丽丝、贝娜相同的临时干员身份加入罗德岛，偶尔为其他干员或前来求医的患者提供特殊的心理辅导服务，出勤时间依她本人的心情而定。",
	skillInfo: {
		[ZHI_MENG]: {
			skillName: "织梦",
			info: "出牌阶段限一次，你可以选择一名其他角色，随机抽取三个不重复的技能。然后你分别选择你与其武将牌上的一个技能，再从这三个技能中选择两个不同的技能，分别替换你与其被选择的技能。当一名角色失去以此法获得的技能后，其获得被该技能替换的原技能。",
			skill: {
				audio: ["行动开始", "作战中4"],
				enable: "phaseUse",
				usable: 1,
				init() {
					ensureRestoreHook();
				},
				filter(event, player) {
					return getCardSkills(player).length > 0 && game.hasPlayer(target => target !== player && getCardSkills(target).length > 0);
				},
				filterTarget(card, player, target) {
					return target !== player && getCardSkills(target).length > 0;
				},
				selectTarget: 1,
				ai: {
					order: 7,
					result: {
						target(player, target) {
							if (target === player) return 0;
							if (!getCardSkills(target).length) return 0;
							// 优先把敌人的技能换掉；对队友为负收益，AI 不主动选
							return -get.attitude(player, target) + getCardSkills(target).length;
						},
					},
				},
				async content(event, trigger, player) {
					const target = event.target || event.targets?.[0];
					if (!target || target === player) return;
					const ownSkills = getCardSkills(player);
					const targetSkills = getCardSkills(target);
					if (!ownSkills.length || !targetSkills.length) return;

					// 1. 随机抽取三个不重复的技能（必含 1 个标准包技能 + 1 个限定专属武庙/谋定天下/君威盖世技能；不含线下武将与四象封印）
					const drawn = drawZhimengSkills(player, target);
					if (drawn.length < 2) return;
					game.log(player, "随机抽取了技能", ...drawn.map(skill => `#g【${get.translation(skill)}】`));

					// 2. 选择替换方案：真人玩家在同一个面板里点选配对（角色A紫色、角色B蓝色），AI 直接计算最优方案
					let pick: ZhimengPick;
					if (player.isMine()) {
						pick = await chooseZhimengByUI(player, target, ownSkills, targetSkills, drawn);
					} else {
						pick = chooseZhimengByAI(ownSkills, targetSkills, drawn);
					}

					// 3. 校验并兜底（理论上 UI / AI 都会给出合法结果）
					const ownOriginal = ownSkills.includes(pick.ownOriginal) ? pick.ownOriginal : ownSkills[0];
					const targetOriginal = targetSkills.includes(pick.targetOriginal) ? pick.targetOriginal : targetSkills[0];
					const selfPick = drawn.includes(pick.ownIncoming) ? pick.ownIncoming : drawn[0];
					let targetPick = drawn.includes(pick.targetIncoming) && pick.targetIncoming !== selfPick ? pick.targetIncoming : drawn.find(skill => skill !== selfPick);
					if (!ownOriginal || !targetOriginal || !selfPick || !targetPick) return;

					// 4. 分别替换
					await applyZhimengReplacement(player, ownOriginal, selfPick);
					await applyZhimengReplacement(target, targetOriginal, targetPick);
				},
			},
		},
		[LIU_ZHEN]: {
			skillName: "留真",
			info: "当一名角色技能结算完毕后，若此技能不是其武将牌上的技能，你可以令场上所有角色失去因“织梦”和“留真”而获得的技能，然后你摸X张牌，若X不小于2，你可以获得其中一个技能直到你的回合结束。（X=因此失去技能的数量）",
			skill: {
				audio: ["部署1", "作战中3"],
				init() {
					ensureRestoreHook();
					ensureRevealHooks();
				},
				// triggerAfter：触发技（含静默技）结算完毕；useSkillAfter：主动技结算完毕；
				// useCardAfter / respondAfter：转化技（如龙胆将闪当杀使用或把杀当闪打出）随牌使用、打出结算完毕
				trigger: { global: ["triggerAfter", "useSkillAfter", "useCardAfter", "respondAfter"] },
				filter(event, player) {
					if (player.storage[RUNNING_FLAG]) return false;
					if (!event?.player || !event.skill) return false;
					const rawSkill = event.skill as string;
					const skill = get.sourceSkillFor(event) || rawSkill;
					if (!skill || skill === REVEAL_HOOK || skill.startsWith("_")) return false;
					const info = lib.skill[skill] as any;
					const rawInfo = lib.skill[rawSkill] as any;
					// 引擎内部技能 / charlotte 辅助技不是可被观察的武将技能
					if (!info || info.charlotte || rawInfo?.charlotte) return false;
					// 装备技能不属于该角色的武将牌技能，不触发留真
					if (info.equipSkill || rawInfo?.equipSkill) return false;
					const user = event.player;
					// 兜底：某些装备技能未必带 equipSkill 标记，按当前装备区实际提供的技能再判断一次
					try {
						const equipSkills = user.getVCards ? user.getVCards("e") || [] : [];
						if (equipSkills.length && get.skillsFromEquips(equipSkills).includes(skill)) return false;
					} catch (e) {
						// ignore
					}
					// 此技能仍是该角色武将牌上的技能 → 不触发
					if (user.skills?.includes(skill)) return false;
					// 只观察真正属于该角色（含额外/临时/子技能展开）的技能，排除 _discard 等全局内部技
					const owned = hasRawSkill(user, skill) || game.expandSkills(user.getSkills("invisible", false, false) || []).includes(skill);
					if (!owned) return false;
					// 原本印在武将牌上的技能，即使在自己结算途中被替换掉（如织梦替换自己）也不算「不是武将牌上的技能」
					if (user.getStockSkills?.(true, true)?.includes(skill)) return false;
					// 场上至少有一个因织梦/留真获得的技能可被失去，否则发动无意义
					return game.hasPlayer(current => hasObtainedGrant(current));
				},
				check(event, player) {
					return true;
				},
				async content(event, trigger, player) {
					player.storage[RUNNING_FLAG] = true;
					let lostSkills: string[] = [];
					try {
						lostSkills = stripAllObtainedSkills();
					} finally {
						delete player.storage[RUNNING_FLAG];
					}
					const lost = lostSkills.length;
					if (lost > 0) {
						await player.draw({ num: lost });
					}
					// 若 X≥2，可获得其中一个因此失去的技能直到莫菲丝的回合结束
					if (lost >= 2) {
						const seen = new Set<string>();
						const candidates: string[] = [];
						for (const skill of lostSkills) {
							if (seen.has(skill)) continue;
							seen.add(skill);
							const info = lib.skill[skill] as any;
							if (!info || info.charlotte || skill.startsWith("_") || skill === REVEAL_HOOK) continue;
							// 已经拥有的技能不再作为「获得」候选，避免到期时误移除原有技能
							if (hasRawSkill(player, skill)) continue;
							candidates.push(skill);
						}
						if (candidates.length) {
							let chosen: string | undefined;
							if (player.isMine()) {
								const list = candidates.map(skill => [skill, skillButtonHTML(skill, player)]);
								const result = await player
									.chooseButton({
										createDialog: ["【留真】你可以获得其中一个失去的技能直到你的回合结束", [list, "textbutton"]],
										selectButton: 1,
										ai(button) {
											return zhimengSkillValue(button.link);
										},
									})
									.forResult();
								if (result?.bool && result.links?.length) chosen = result.links[0];
							} else {
								let best: string | undefined;
								let bestValue = 0;
								for (const skill of candidates) {
									const value = zhimengSkillValue(skill);
									if (best === undefined || value > bestValue) {
										best = skill;
										bestValue = value;
									}
								}
								if (best && bestValue > 0) chosen = best;
							}
							if (chosen && candidates.includes(chosen)) {
								grantLiuzhenTempSkill(player, chosen);
							}
						}
					}
				},
			},
		},
		[SHI_XIN]: {
			skillName: "失心",
			info: "锁定技，你不能使用红桃牌；你受到伤害后，你重铸手牌中所有的红桃牌并摸一张牌。",
			skill: {
				audio: ["作战中1", "部署2"],
				locked: true,
				forced: true,
				mod: {
					cardEnabled(card, player) {
						if (get.suit(card) === "heart") {
							return false;
						}
					},
				},
				trigger: { player: "damageAfter" },
				filter(event, player) {
					return event.player === player;
				},
				async content(event, trigger, player) {
					const hearts = player.getCards("h", card => get.suit(card) === "heart");
					if (hearts.length) {
						await player.recast(hearts);
					}
					await player.draw({ num: 1 });
				},
			},
		},
	},
});

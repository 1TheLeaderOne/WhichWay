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
 * 收集技能池：
 * - standard：标准包（08 + 13 + 19 + 23 四个版本同属 lib.characterPack.standard）；
 * - others：其余所有武将包（含驶舰之向干员），但排除 offline / sixiang。
 *
 * 同时出现在标准包与非标准包里的同名技能归入 standard（保证标准包优先级）。
 *
 * offline / sixiang 采用「按技能 id 全量拉黑」而不是只跳过这两个包：
 * 这两个包里有部分武将复用了标准包/其他包的技能 id（例如线下武将也写了某些标准技能），
 * 仅跳过包会让这些同 id 技能仍从别的包进入池子。为保证抽出的技能绝不属于 offline / sixiang，
 * 先收集这两个包里出现过的所有技能 id，任何来源只要命中就排除。
 */
function collectSkillPools(): { standard: string[]; others: string[] } {
	const standard = new Set<string>();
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
				else others.add(skill);
			}
		}
	}
	// 标准包也出现的技能只留在 standard，确保「标准包」不重复计入 others
	for (const skill of standard) others.delete(skill);
	return { standard: [...standard], others: [...others] };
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
 * - 必定包含一个来自标准包的技能（固定先抽 1 个标准包技能）；
 * - 另外两个优先从非标准包技能里随机（不与已抽重复）；若非标准池不足再从标准包补；
 * - 不抽已经以任何形式被玩家或其目标拥有、或写在二者武将牌上的技能（避免「替换成自己已经有的技能」与无意义替换）；
 * - 不抽二者织梦记录里出现过的技能（避免与旧记录的原技能/获得技能撞车）。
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
	}
	const { standard, others } = collectSkillPools();
	const stdPool = shuffleArray(standard.filter(skill => !excluded.has(skill)));
	const otherPool = shuffleArray(others.filter(skill => !excluded.has(skill)));
	const picked: string[] = [];
	// 先保证一个标准包技能
	if (stdPool.length) picked.push(stdPool[0]);
	// 其余两个优先取非标准包
	for (const skill of otherPool) {
		if (picked.length >= 3) break;
		if (!picked.includes(skill)) picked.push(skill);
	}
	// 极端情况下非标准池不足，再用标准包剩余技能补齐
	for (const skill of stdPool) {
		if (picked.length >= 3) break;
		if (!picked.includes(skill)) picked.push(skill);
	}
	// 打乱展示顺序，标准包技能不一定总在第一位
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

/** 场上已不存在因织梦获得的技能时，回收所有辅助 hookTrigger 技能 */
function releaseRevealHooksIfIdle(): void {
	if ((game.players || []).some((current: any) => getGrantList(current).length > 0)) return;
	for (const current of game.players || []) {
		if (current?._hookTrigger?.includes(REVEAL_HOOK)) current.removeSkill(REVEAL_HOOK);
	}
}

/**
 * 因织梦获得的技能失去后，恢复被该技能替换掉的原技能。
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
		if (!player?.storage?.[GRANT_STORAGE]) return;
		const list = getGrantList(player);
		const index = list.findIndex(record => record.skill === skill);
		if (index < 0) return;
		// 同名技能仍可通过其他途径使用（例如其他来源的 additionalSkill / group 展开）时不视为失去
		if (player.hasSkill(skill, null, false, false)) return;
		const [record] = list.splice(index, 1);
		setGrantList(player, list);
		const sourceList = player.additionalSkills?.[GRANT_SOURCE];
		if (Array.isArray(sourceList) && !sourceList.length) delete player.additionalSkills[GRANT_SOURCE];
		restoreOriginalSkill(player, record.original);
		releaseRevealHooksIfIdle();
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

/** 让场上所有角色失去因织梦获得的技能，返回因此实际失去的技能数 */
function stripAllZhimengGrants(): number {
	let lost = 0;
	for (const current of game.players.slice()) {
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
			if (!hasRawSkill(current, record.skill)) lost++;
		}
	}
	releaseRevealHooksIfIdle();
	return lost;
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

					// 1. 随机抽取三个不重复的技能（必含一个标准包技能；不含线下武将与四象封印）
					const drawn = drawZhimengSkills(player, target);
					if (drawn.length < 2) return;
					const drawnText = drawn.map(skill => `【${get.translation(skill)}】`).join("、");
					game.log(player, "随机抽取了技能", ...drawn.map(skill => `#g【${get.translation(skill)}】`));

					// 2. 分别选择自己与目标武将牌上的一个技能
					const ownList = ownSkills.map(skill => [skill, skillButtonHTML(skill, player)]);
					const ownResult = await player
						.chooseButton({
							createDialog: [`【织梦】已随机抽取：${drawnText}<br>请选择你武将牌上的一个技能（将被替换）`, [ownList, "textbutton"]],
							selectButton: 1,
							forced: true,
							ai(button) {
								return -zhimengSkillValue(button.link);
							},
						})
						.forResult();
					const ownOriginal = ownResult?.links?.[0] || ownSkills[0];

					const targetList = targetSkills.map(skill => [skill, skillButtonHTML(skill, target)]);
					const targetResult = await player
						.chooseButton({
							createDialog: [`【织梦】已随机抽取：${drawnText}<br>请选择${get.translation(target)}武将牌上的一个技能（将被替换）`, [targetList, "textbutton"]],
							selectButton: 1,
							forced: true,
							ai(button) {
								// 选敌人价值最高的技能换掉
								return zhimengSkillValue(button.link);
							},
						})
						.forResult();
					const targetOriginal = targetResult?.links?.[0] || targetSkills[0];
					if (!ownOriginal || !targetOriginal) return;

					// 3. 从三个技能里选择两个不同的技能：先为自己选，再从剩下的里为目标选
					const drawnList = drawn.map(skill => [skill, skillButtonHTML(skill, player)]);
					const selfPickResult = await player
						.chooseButton({
							createDialog: [`【织梦】请从抽取到的三个技能中选择一个，替换你的【${get.translation(ownOriginal)}】`, [drawnList, "textbutton"]],
							selectButton: 1,
							forced: true,
							ai(button) {
								return zhimengSkillValue(button.link);
							},
						})
						.forResult();
					let selfPick = selfPickResult?.links?.[0];
					if (!selfPick || !drawn.includes(selfPick)) selfPick = drawn[0];

					const remain = drawn.filter(skill => skill !== selfPick);
					const remainList = remain.map(skill => [skill, skillButtonHTML(skill, target)]);
					const targetPickResult = await player
						.chooseButton({
							createDialog: [`【织梦】请从剩下的技能中选择一个，替换${get.translation(target)}的【${get.translation(targetOriginal)}】`, [remainList, "textbutton"]],
							selectButton: 1,
							forced: true,
							ai(button) {
								// 敌对目标尽量给低价值技能
								return -zhimengSkillValue(button.link);
							},
						})
						.forResult();
					let targetPick = targetPickResult?.links?.[0];
					if (!targetPick || !remain.includes(targetPick)) targetPick = remain[0];
					if (!targetPick || targetPick === selfPick) return;

					// 4. 分别替换
					await applyZhimengReplacement(player, ownOriginal, selfPick);
					await applyZhimengReplacement(target, targetOriginal, targetPick);
				},
			},
		},
		[LIU_ZHEN]: {
			skillName: "留真",
			info: "当一名角色技能结算完毕后，若此技能不是其武将牌上的技能，你可以令场上所有角色失去因“织梦”而获得的技能，然后你摸X张牌。（X=因此失去技能的数量）",
			skill: {
				audio: ["部署1", "作战中3"],
				init() {
					ensureRestoreHook();
					ensureRevealHooks();
				},
				// triggerAfter：触发技（含静默技）结算完毕；useSkillAfter：主动技结算完毕
				trigger: { global: ["triggerAfter", "useSkillAfter"] },
				filter(event, player) {
					if (player.storage[RUNNING_FLAG]) return false;
					if (!event?.player || !event.skill) return false;
					const skill = get.sourceSkillFor(event) || event.skill;
					if (!skill || skill === REVEAL_HOOK || skill.startsWith("_")) return false;
					const info = lib.skill[skill] as any;
					// 引擎内部技能 / charlotte 辅助技不是可被观察的武将技能
					if (!info || info.charlotte) return false;
					const user = event.player;
					// 此技能仍是该角色武将牌上的技能 → 不触发
					if (user.skills?.includes(skill)) return false;
					// 只观察真正属于该角色（含额外/临时/装备/子技能展开）的技能，排除 _discard 等全局内部技
					const owned = hasRawSkill(user, skill) || game.expandSkills(user.getSkills("invisible", true, false) || []).includes(skill);
					if (!owned) return false;
					// 原本印在武将牌上的技能，即使在自己结算途中被替换掉（如织梦替换自己）也不算「不是武将牌上的技能」
					if (user.getStockSkills?.(true, true)?.includes(skill)) return false;
					// 场上至少有一个因织梦获得的技能可被失去，否则发动无意义
					return game.hasPlayer(current => getGrantList(current).length > 0);
				},
				check(event, player) {
					return true;
				},
				async content(event, trigger, player) {
					player.storage[RUNNING_FLAG] = true;
					let lost = 0;
					try {
						lost = stripAllZhimengGrants();
					} finally {
						delete player.storage[RUNNING_FLAG];
					}
					if (lost > 0) {
						await player.draw({ num: lost });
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

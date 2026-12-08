/**
 * src/achievement/skills.ts —— 成就触发技能
 *
 * 旧版把这些技能写在 achievement.js 的 achievements 里，然后只做了
 * Object.assign(lib.skill, ACHIEVEMENTS) —— **从来没有 game.addGlobalSkill**，
 * 而它们既不属于任何角色、也不在 lib.skill.global 里，引擎永远不会评估它们的 trigger，
 * 所以旧版这些成就实际上从来没触发过。这里除了照旧写进 lib.skill，还会用
 * game.addGlobalSkill(id) 真正挂成全局技能（见 registerAchievementSkills）。
 *
 * 全局技能的两个注意点：
 * 1. 触发评估按 doingList 逐个玩家进行：lib.filter.filterTrigger 对 player / source / target
 *    这类职责会先要求 player === event[role]，只有 trigger.global 才真的对每名角色各调一次。
 *    尽管如此，下面每个 filter 仍然显式判 player === game.me 与触发主体（event.player /
 *    event.source）—— 角色技能有 lib.hook[playerid_role_event] 兜底，全局技能没有这层保证，
 *    写显式才不会因为引擎评估方式变化而误判。
 * 2. 全部内容都是 Async Content，不使用 step。
 */
import { _status, game, get, lib } from "noname";
import { isAchievementEnabled, isUnlocked } from "./storage.ts";
import { unlockAchievement } from "./unlock.ts";
import { noteZhuAtGameStart } from "./settlement.ts";

/** 「耐摔王」的计数标记（与技能同名，按旧版写法挂在 storage 上） */
const NAISHUAIWANG_MARK = "_sjzxAch_naishuaiwangmrfz";

/** 旧版给所有成就技能统一补的标记位；这里直接写进技能定义 */
const ACHIEVEMENT_FLAGS = {
	Ach_mrfz: true,
	forced: true,
	charlotte: true,
	lastDo: true,
	popup: false,
};

/** 是否在记录成就（关掉开关、联机局一律不记） */
function recording(): boolean {
	return isAchievementEnabled() && !_status.connectMode;
}

/** 是否本地玩家本人：全局技能的 filter 会对每名角色各调一次 */
function isLocalPlayer(player: any): boolean {
	return !!game.me && player === game.me;
}

/** 身份局限定 */
function inIdentityMode(): boolean {
	return lib.config.mode === "identity";
}

/** 取技能事件身上的目标（主动技事件上 targets 与 target 同时存在，兜底取 target） */
function eventTargets(event: any): any[] {
	if (Array.isArray(event.targets) && event.targets.length) return event.targets;
	if (event.target) return [event.target];
	return [];
}

/**
 * 本回合造成的伤害总量。
 * getStat() 是「当前回合」那个 stat 分桶（每次回合开始对所有玩家 push 新桶），
 * 不是整局累计；配合 filter 里的 event.player === player 判定，正好是「一回合内」。
 * 没有造成过伤害时引擎不会写 damage 字段，读到 undefined 按 0。
 */
function damageStat(player: any): number {
	const stat = player.getStat ? player.getStat() : null;
	return typeof stat?.damage === "number" ? stat.damage : 0;
}

/**
 * 成就触发技能表（键名沿用旧版 _sjzx_* / _sjzxAch_* 写法）。
 */
export const ACHIEVEMENT_SKILLS: Record<string, any> = {
	//莱伊 击杀 提丰
	_sjzx_kuangkuangkuangmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { source: "die" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4117_ray" || isUnlocked("kuangkuangkuangmrfz")) return false;
			return event.source === player && event.player?.name === "char_2012_typhon";
		},
		async content() {
			unlockAchievement("kuangkuangkuangmrfz");
		},
	},

	//提丰 击杀 莱伊
	_sjzx_huhuhumrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { source: "die" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_2012_typhon" || isUnlocked("huhuhumrfz")) return false;
			return event.source === player && event.player?.name === "char_4117_ray";
		},
		async content() {
			unlockAchievement("huhuhumrfz");
		},
	},

	//爱布拉娜 对反贼或焰影苇草发动【造王】
	_sjzx_heyipipingmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "olzaowangAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_450_necras" || isUnlocked("heyipipingmrfz")) return false;
			if (event.player !== player) return false;
			return eventTargets(event).some(target => target && (target.identity === "fan" || target.name === "char_1020_reed2"));
		},
		async content() {
			unlockAchievement("heyipipingmrfz");
		},
	},

	//纯烬艾雅法拉 一回合使用至少八张牌
	_sjzx_yesezhongdediyibumrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "phaseEnd" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player)) return false;
			if (player.name !== "char_1016_agoat2" || isUnlocked("yesezhongdediyibumrfz")) return false;
			if (event.player !== player) return false;
			return player.getHistory("useCard").length >= 8;
		},
		async content() {
			unlockAchievement("yesezhongdediyibumrfz");
		},
	},

	//黍 一回合内发动至少三次【垦野】
	_sjzx_baiguchangqingmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "kenyemrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_2025_shu" || isUnlocked("baiguchangqingmrfz")) return false;
			if (event.player !== player) return false;
			return player.getHistory("useSkill", (evt: any) => evt.skill === "kenyemrfz").length >= 3;
		},
		async content() {
			unlockAchievement("baiguchangqingmrfz");
		},
	},

	//魔王 断章牵连到医疗阿米娅
	_sjzx_juebushiyanmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "duanzhangmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4134_cetsyr" || isUnlocked("juebushiyanmrfz")) return false;
			if (event.player !== player) return false;
			const linked = player.storage?.duanzhangmrfz;
			if (!Array.isArray(linked)) return false;
			return linked.some((target: any) => target && target.name === "char_1037_amiya3");
		},
		async content() {
			unlockAchievement("juebushiyanmrfz");
		},
	},

	//特蕾西娅&特雷西斯 主公 + 场上 6 忠臣
	_sjzx_guililixiangmrfz: {
		...ACHIEVEMENT_FLAGS,
		//旧版里还列了 playercontrol —— 现版本引擎没有这个事件，永远不会触发，已剔除
		trigger: {
			player: [
				"chooseToUseBegin",
				"chooseToRespondBegin",
				"chooseToDiscardBegin",
				"chooseToCompareBegin",
				"chooseButtonBegin",
				"chooseCardBegin",
				"chooseTargetBegin",
				"chooseCardTargetBegin",
				"chooseControlBegin",
				"chooseBoolBegin",
				"choosePlayerCardBegin",
				"discardPlayerCardBegin",
				"gainPlayerCardBegin",
				"chooseToMoveBegin",
				"chooseToPlayBeatmapBegin",
				"chooseToGiveBegin",
			],
		},
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "shuangwangmrfz" || isUnlocked("guililixiangmrfz")) return false;
			if (player.identity !== "zhu" || event.player !== player) return false;
			return game.countPlayer((current: any) => current.identity === "zhong") >= 6;
		},
		async content() {
			unlockAchievement("guililixiangmrfz");
		},
	},

	//特蕾西娅&特雷西斯 获得【大同】
	_sjzx_gongmaiqianchaomrfz: {
		...ACHIEVEMENT_FLAGS,
		//【将倾】给【大同】走的是 player.addSkill("datongmrfz")，不会经过 player.changeSkills，
		//所以只挂 changeSkillsAfter 永远不会触发（旧版这两条成就就是这么「死」的）。
		//这里补两个时机轮询：本技能带 lastDo，phaseUseBegin 会排在【将倾】结算完之后，
		//因此一获得【大同】当回合就能判定；phaseEnd 兜底（【大同】也可能被别处补上）。
		trigger: { player: ["changeSkillsAfter", "phaseUseBegin", "phaseEnd"] },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player)) return false;
			if (player.name !== "shuangwangmrfz" || isUnlocked("gongmaiqianchaomrfz")) return false;
			if (event.player !== player) return false;
			return player.hasSkill("datongmrfz");
		},
		async content() {
			unlockAchievement("gongmaiqianchaomrfz");
		},
	},

	//莱欧斯 识魔记录全部基本牌与普通锦囊
	//注：get.type2() 对延时锦囊也返回 "trick"，所以 needs 里还含乐不思蜀/兵粮寸断/闪电，
	//比展示条件里的「普通锦囊」略严（旧版同口径，未改，见审查记录）。
	_sjzx_mowuzhuanjiamrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "shimomrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4142_laios" || isUnlocked("mowuzhuanjiamrfz")) return false;
			if (event.player !== player) return false;
			const record = player.storage?.shimomrfz;
			if (!record || typeof record !== "object") return false;
			const names = Object.keys(record);
			if (!names.length) return false;
			//旧版这里写的是 needs.isSubset(...)：非无名杀本体的 API，由本扩展 src/nonameEx/jsExt/ArrayExt.js 补的，
			//语义就是 every(includes)；不依赖原型注入，直接写 every 更稳。
			const pile = Array.isArray(lib.inpile) ? lib.inpile : [];
			const needs = pile.filter((name: string) => ["basic", "trick"].includes(get.type2(name)));
			return needs.length > 0 && needs.every((name: string) => names.includes(name));
		},
		async content() {
			unlockAchievement("mowuzhuanjiamrfz");
		},
	},

	//莎草 览卷记录至少 27 条
	_sjzxAch_bolangujuanmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "lanjuanmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4139_papyrs" || isUnlocked("bolangujuanmrfz")) return false;
			if (event.player !== player) return false;
			const record = player.storage?.lanjuanmrfz;
			if (!record || typeof record !== "object") return false;
			const count = Object.values(record).reduce((sum: number, list: any) => sum + (Array.isArray(list) ? list.length : 0), 0);
			return count >= 27;
		},
		async content() {
			unlockAchievement("bolangujuanmrfz");
		},
	},

	//崖心 一局内发动三次【崖崩】
	//【崖崩】是触发技（player: dying），但引擎的 createTrigger 会用技能名创建一个事件
	//（apps/core/noname/library/element/content.ts 的 createTrigger → game.createEvent(event.skill)），
	//该事件的 loop() 会依次触发 <技能名>After，所以这里挂 yabengmrfzAfter 是成立的。
	_sjzxAch_naishuaiwangmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "yabengmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_173_slchan" || isUnlocked("naishuaiwangmrfz")) return false;
			if (event.player !== player) return false;
			return player.countMark(NAISHUAIWANG_MARK) < 3;
		},
		async content(event: any, trigger: any, player: any) {
			player.addMark(NAISHUAIWANG_MARK, 1, false);
			if (player.countMark(NAISHUAIWANG_MARK) >= 3) unlockAchievement("naishuaiwangmrfz");
		},
	},

	//麦哲伦 三号勘查 + 一回合 5 点伤害
	_sjzxAch_shengshengbuximrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "phaseEnd" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_248_mgllan" || isUnlocked("shengshengbuximrfz")) return false;
			if (event.player !== player) return false;
			return player.countMark("kanchamrfz") >= 3 && damageStat(player) >= 5;
		},
		async content() {
			unlockAchievement("shengshengbuximrfz");
		},
	},

	//银灰 雪变造成两次伤害
	_sjzxAch_nancaiderenmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "xuebianmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_172_svrash" || isUnlocked("nancaiderenmrfz")) return false;
			if (event.player !== player) return false;
			return player.countMark("xuebianmrfz") >= 2;
		},
		async content() {
			unlockAchievement("nancaiderenmrfz");
		},
	},

	//艾丽妮 三次【执灯】且每次两人以上摸牌（计数由执灯自身维护）
	_sjzxAch_denghuoweimingmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "zhidengmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_4009_irene" || isUnlocked("denghuoweimingmrfz")) return false;
			if (event.player !== player) return false;
			return (player.storage?._sjzxAch_denghuoweimingmrfz || 0) >= 3;
		},
		async content() {
			unlockAchievement("denghuoweimingmrfz");
		},
	},

	//克丽斯腾 开局是主公（结算类判定用这个标记，旧版是 player 的 phaseBegin，死了就记不上）
	_sjzxAch_zongxiazhiyuanmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { global: "gameStart" },
		filter(event: any, player: any) {
			if (!recording() || !inIdentityMode()) return false;
			if (isUnlocked("zongxiazhiyuanmrfz")) return false;
			return player.identity === "zhu";
		},
		async content(event: any, trigger: any, player: any) {
			noteZhuAtGameStart(player);
		},
	},

	//艾雅法拉 一回合 5 点伤害（旧版判定写的是 >=6，与展示条件「至少5点」不一致，这里按条件文案）
	_sjzxAch_huoshanmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "phaseEnd" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_180_amgoat" || isUnlocked("huoshanmrfz")) return false;
			if (event.player !== player) return false;
			return damageStat(player) >= 5;
		},
		async content() {
			unlockAchievement("huoshanmrfz");
		},
	},

	//克丽斯腾 星途失败不足三次后触发的「FasterThanLight」
	//旧版这段随机藏在 poqiongmrfz 的 content 里直接调用 ShowGetAch；
	//现版本 packs 在同一位置留了 TODO，这里用 After 时机复刻同样的条件与 20% 概率。
	_sjzxAch_FTLmrfz: {
		...ACHIEVEMENT_FLAGS,
		trigger: { player: "poqiongmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player)) return false;
			if (player.name !== "kelisitengmrfz" || isUnlocked("FTLmrfz")) return false;
			if (event.player !== player) return false;
			//【破穹】content 开头就把 lose 置 0；读不到数字说明这次结算没跑完，不能算「失败不足三次」
			return typeof event.lose === "number" && event.lose < 3;
		},
		async content(event: any, trigger: any, player: any) {
			const roll = get.isLuckyStar(player) ? 0.1 : Math.random();
			if (roll < 0.2) unlockAchievement("FTLmrfz");
		},
	},
};

/** 全部成就技能 id */
export const ACHIEVEMENT_SKILL_IDS: string[] = Object.keys(ACHIEVEMENT_SKILLS);

/** 是否已写过 lib.skill */
let registered = false;

/**
 * 把成就技能写进 lib.skill，并**真正**注册成全局技能。
 *
 * game.addGlobalSkill 会同时补 lib.skill.global 与 lib.hook.globalskill / lib.hookmap，
 * 这是旧版缺失的一步（旧版只 Object.assign，技能从来没被任何角色或全局列表引用）。
 * 可重复调用：addGlobalSkill 内部是集合 add，重复注册无副作用。
 * @returns 本次是否首次写入 lib.skill
 */
export function registerAchievementSkills(): boolean {
	const first = !registered;
	if (first) {
		Object.assign(lib.skill, ACHIEVEMENT_SKILLS);
		registered = true;
	}
	for (const id of ACHIEVEMENT_SKILL_IDS) {
		if (!game.addGlobalSkill(id)) console.warn(`[WhichWay][成就] 全局技能注册失败：${id}`);
	}
	return first;
}

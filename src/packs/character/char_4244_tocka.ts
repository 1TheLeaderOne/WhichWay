import { game, get, lib } from "noname";
import { register } from "../hooks.ts";
import { junlingUtils } from "../../nonameEx/custom/junling.ts";

/* ================================== 武将 ================================== */

register("char_4244_tocka", {
	character: {
		sex: "male",
		hp: 3,
		group: "wumrfz",
		pack: "legendSJZX",
		skills: ["zhixinmrfz", "daonanmrfz", "jiexingmrfz"],
		designer: ["Flandre", "TheLeaderOne"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "冻河",
	title: "无冕之人",
	intro: "冻河，本名费奥多尔·弗拉基米罗维奇·■■■■，其余客观履历缺失。",
	skillInfo: {
		zhixinmrfz: {
			skillName: "治新",
			info: "锁定技，①出牌阶段开始时，你令一名其他角色执行军令，然后若其执行军令，其摸一张牌且你的手牌上限+1直到你失去此技能。②你视为拥有“除疠”和“秉壹”。",
			skill: {
				audio: ["作战中1", "作战中2","作战中3"],
				locked: true,
				forced: true,
				trigger: { player: "phaseUseBegin" },
				derivation: ["chulao", "olbingyi"],
				//②：视为拥有 → 真实 addSkill；失去治新时一并移除（封印等“失效”由通用 skillBlocker 处理）
				init(player,skill) {
					player.addSkill("chulao");
					player.addSkill("olbingyi");
					const skills = lib.skill[skill].derivation as string[];
					game.broadcastAll((skills,name,skillx)=>{
						skills.forEach(skill=>{
							lib.skill[skill].audioname2 ??= {};
							lib.skill[skill].audioname2[name] = skillx;
						})
					},skills,player.name,skill);
				},
				onremove(player) {
					player.removeSkill("chulao");
					player.removeSkill("olbingyi");
					delete player.storage.zhixinmrfz_fail;
				},
				mod: {
					maxHandcard(player, num) {
						return num + (player.storage.zhixinmrfz_bonus ?? 0);
					},
				},
				mark: true,
				intro: {
					markcount(storage, player, skill) {
						return player.storage.zhixinmrfz_bonus || 0;
					},
					content(storage, player, skill) {
						return `·当前轮次数：${game.roundNumber}<br>·军令未被执行次数：${player.storage.zhixinmrfz_fail ?? 0}<br>·手牌上限+${player.storage.zhixinmrfz_bonus || 0}`;
					},
				},
				async content(event, trigger, player) {
					const targetResult = await player
						.chooseTarget({
							filterTarget: (card, player, target) => target !== player && target.isIn(),
							selectTarget: 1,
							prompt: "治新：令一名其他角色执行军令",
						})
						.set("ai", (target: Player) => -get.attitude(player, target))
						.forResult();
					if (!targetResult.bool || !targetResult.targets?.length) return;
					const target = targetResult.targets[0];
					const { junling, targets } = await junlingUtils.chooseJunlingFor(player, target).forResult();
					if (!junling) return;
					const { control } = await junlingUtils.chooseJunlingControl(target, player, junling, targets || []).forResult();
					//被拒绝：记入〖倒南〗的失败次数
					if (control !== "执行该军令") {
						player.storage.zhixinmrfz_fail = (player.storage.zhixinmrfz_fail ?? 0) + 1;
						return;
					}
					await junlingUtils.carryOutJunling(target, player, junling, targets || []);
					if (target.isAlive()) await target.draw();
					player.storage.zhixinmrfz_bonus = (player.storage.zhixinmrfz_bonus ?? 0) + 1;
				},
			},
		},
		daonanmrfz: {
			skillName: "倒南",
			info: "锁定技，回合结束时，若你执行军令失败的次数或当前轮次数不小于3，你失去“治新”，然后获得“去疾”和“惠民”。",
			skill: {
				audio: ["3星结束行动", "交谈1"],
				locked: true,
				forced: true,
				trigger: { player: "phaseAfter" },
				derivation: ["requji", "olhuimin"],
				init(player,skill) {
					const skills = lib.skill[skill].derivation as string[];
					game.broadcastAll((skills,name,skillx)=>{
						skills.forEach(skill=>{
							lib.skill[skill].audioname2 ??= {};
							lib.skill[skill].audioname2[name] = skillx;
						})
					},skills,player.name,"zhixinmrfz");
				},
				filter(event, player) {
					return player.hasSkill("zhixinmrfz") && ((player.storage.zhixinmrfz_fail ?? 0) >= 3 || game.roundNumber >= 3);
				},
				async content(event, trigger, player) {
					player.removeSkill("zhixinmrfz");
					player.addSkill("requji");
					player.addSkill("olhuimin");
					game.log(player, "失去了技能", "#g【治新】", "，获得了技能", "#g【去疾】", "和", "#g【惠民】");
				},
			},
		},
		jiexingmrfz: {
			skillName: "孑行",
			info: "锁定技，其他角色手牌中的【桃】在你濒死状态时视为【杀】；每回合首次进入濒死状态时，你重铸所有手牌并将体力值调整至1。",
			skill: {
				audio: ["编入队伍", "作战中4"],
				locked: true,
				forced: true,
				trigger: { player: "dying" },
				group: "jiexingmrfz_reset",
				global:"jiexingmrfz_global",
				filter(event, player) {
					return !player.storage.jiexingmrfz_used;
				},
				async content(event, trigger, player) {
					player.storage.jiexingmrfz_used = true;
					const cards = player.getCards("h");
					if (cards.length) await player.recast(cards);
					await player.recoverTo(1);
				},
				subSkill: {
					//每回合开始重置“本回合已进入过濒死”标记（任意角色的回合都算）
					reset: {
						charlotte: true,
						forced: true,
						popup: false,
						trigger: { global: "phaseBefore" },
						async content(event, trigger, player) {
							player.storage.jiexingmrfz_used = false;
						},
					},
					global: {
						mod: {
							cardname(card: Card, player: Player) {
								if (card.name !== "tao" || get.position(card) !== "h") return;
								if (!game.players.some(current => current !== player && current.isIn() && current.hasSkill("jiexingmrfz") && current.isDying())) return;
								return "sha";
							},
						},
					},
				},
			},
		},
	},
});

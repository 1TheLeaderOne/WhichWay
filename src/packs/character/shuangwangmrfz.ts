import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { recording, isLocalPlayer, inIdentityMode, isUnlocked, unlockAchievement } from "../../achievement/helpers.ts";

character("shuangwangmrfz", { pack: "plotSJZX",
			sex: "female",
			group: "kaizidaiermrfz",
			hp: 8,
			skills: ["chenke1mrfz","chenke2mrfz","chenke3mrfz","gujimrfz","jiangqingmrfz"],
		});

skill({
	"chenkemrfz": {
			extraSkills: [
				"duwu",
				"neifa",
				"maihuo",
				"spyanhuo",
				"xinfu_sidao",
				"dclibang",
				"zengou",
				"drlt_siyong",
				"jiaozi",
				"rewangzun",
				"nzry_cunmu",
				"jiuchi",
				"benghuai",
				"zhaoluan",
				"wumo",
				"taoluan",
				"jishe",
				"huisheng",
				"shifei",
				"huaiyi",
				"oltuishi",
				"olxiaofan",
				"oljuanxia",
				"olgoude",
				"dcwujie",
			],
			getNegative(player) {
				let banSkills = ["nscesuan", "zhaohuo", "rekurou"];
				let skillTemps = [];
				let arrs = Object.keys(lib.skill);
				let hasSkills = Object.values(lib.character)
					.map(i => i[3])
					.flat();
				for (let key of arrs) {
					if (banSkills.includes(key)) continue;
					if (
						hasSkills.includes(key) &&
						lib.translate[key] &&
						!player.hasSkill(key) &&
						(lib.skill.chenkemrfz.extraSkills.includes(key) || get.skillRank(key) < 0)
					)
						skillTemps.push(key);
				}
				return skillTemps.randomGet();
			},
			init(player) {
				player.storage.chenkemrfz = ["chenke1mrfz", "chenke2mrfz", "chenke3mrfz", "gujimrfz", "jiangqingmrfz"];
			},
			audio: 2,
			forced: true,
			firstDo: true,
			trigger: { global: "roundStart" },
			filter(event, player) {
				return player.storage.chenkemrfz_lastRound !== game.roundNumber;
			},
			// @ts-ignore
			async content(event, trigger, player) {
				if (player.storage.chenkemrfz_lastRound === game.roundNumber) return;
				player.storage.chenkemrfz_lastRound = game.roundNumber;
				const skill = lib.skill.chenkemrfz.getNegative(player);
				if (!skill) return;
				await player.addSkill(skill);
				player.storage.chenkemrfz ??= [];
				if (!player.storage.chenkemrfz.includes(skill)) player.storage.chenkemrfz.push(skill);
				// @ts-ignore
				game.broadcastAll(
					// @ts-ignore
					function (list) {
						game.expandSkills(list);
						for (const i of list) {
							const info = lib.skill[i];
							if (!info) continue;
							if (!info.audioname2) info.audioname2 = {};
							info.audioname2.shuangwangmrfz = "chenkemrfz";
						}
					},
					[skill]
				);
			},
		},
	"chenke1mrfz": {
			audio: "chenkemrfz",
		},
	"chenke2mrfz": {
			audio: "chenkemrfz",
		},
	"chenke3mrfz": {
			audio: "chenkemrfz",
		},
	"gujimrfz": {
			onremove(player) {
				delete player.storage.chenkemrfz;
			},
			audio: 2,
			derivation: ["bengjiemrfz"],
			trigger: { global: "roundStart" },
			// @ts-ignore
			filter(event, player) {
				return game.roundNumber > 4;
			},
			forced: true,
			// @ts-ignore
			async content(event, trigger, player) {
				let skills = player.getOriginalSkills();
				skills.push(...["guguomrfz", "xingjunmrfz", "datongmrfz"]);
				for (let skill of skills) {
					await player.removeSkill(skill);
				}
				player.addSkill("bengjiemrfz");
				player.sex = "male";
				game.log(player, "将性别变为了", "#y男性");
				player.node.avatar.setBackgroundImage("extension/WhichWay/image/skill/shuangwang2mrfz.jpg");
			},
		},
	"jiangqingmrfz": {
			audio: 2,
			derivation: ["guguomrfz", "xingjunmrfz", "datongmrfz"],
			init(player) {
				player.storage.jiangqingmrfz = {
					0: {
						intro: "弃置两种不同颜色的牌，获得“固国”",
						// @ts-ignore
						filter(event, player) {
							return ["red", "black"].every(i =>
								player
									.getCards("hes")
									.map(j => get.color(j))
									.includes(i)
							);
						},
						// @ts-ignore
						async content(event, trigger, player) {
							const bool = await player
								.chooseToDiscard({ forced: true, prompt: "弃置两种不同颜色的牌，获得“固国”", selectCard: 2, position: "hes" })
								.set("ai", card => 8 - get.value(card))
								.set(
									"filterCard",
									(card, player) => !ui.selected.cards.some(cardx => get.color(cardx, player) == get.color(card, player))
								)
								.set("complexCard", true)
								.forResult("bool");
							if (bool === true) {
								player.addSkill("guguomrfz");
								delete player.storage.jiangqingmrfz[0];
								let original = player.getSkills(null, false, false).filter(i => {
									return player.getOriginalSkills().includes(i);
								});
								player.removeSkill(original[0]);
								return true;
							}
						},
					},
					1: {
						intro: "弃置三种不同类型的牌，获得“兴军”",
						// @ts-ignore
						filter(event, player) {
							return ["trick", "basic", "equip"].every(i =>
								player
									.getCards("hes")
									.map(j => get.type2(j))
									.includes(i)
							);
						},
						// @ts-ignore
						async content(event, trigger, player) {
							const bool = await player
								.chooseToDiscard({ forced: true, prompt: "弃置三种不同类型的牌，获得“兴军”", selectCard: 3, position: "hes" })
								.set("ai", card => 8 - get.value(card))
								.set(
									"filterCard",
									(card, player) => !ui.selected.cards.some(cardx => get.type2(cardx, player) == get.type2(card, player))
								)
								.set("complexCard", true)
								.forResult("bool");
							if (bool === true) {
								player.addSkill("xingjunmrfz");
								delete player.storage.jiangqingmrfz[1];
								let original = player.getSkills(null, false, false).filter(i => {
									return player.getOriginalSkills().includes(i);
								});
								player.removeSkill(original[0]);
								return true;
							}
						},
					},
					2: {
						intro: "弃置四种不同花色的牌，获得“大同”",
						// @ts-ignore
						filter(event, player) {
							return lib.suit.every(i =>
								player
									.getCards("hes")
									.map(j => get.suit(j))
									.includes(i)
							);
						},
						// @ts-ignore
						async content(event, trigger, player) {
							const bool = await player
								.chooseToDiscard({ forced: true, prompt: "弃置四种不同花色的牌，获得“大同”", selectCard: 4, position: "hes" })
								.set("ai", card => 8 - get.value(card))
								.set(
									"filterCard",
									(card, player) => !ui.selected.cards.some(cardx => get.suit(cardx, player) == get.suit(card, player))
								)
								.set("complexCard", true)
								.forResult("bool");
							if (bool === true) {
								player.addSkill("datongmrfz");
								delete player.storage.jiangqingmrfz[2];
								let original = player.getSkills(null, false, false).filter(i => {
									return player.getOriginalSkills().includes(i);
								});
								player.removeSkill(original[0]);
								return true;
							}
						},
					},
					3: {
						intro: "失去两点体力和体力上限、失去所有不因此技能而获得的技能。",
						// @ts-ignore
						filter(event, player) {
							return true;
						},
						// @ts-ignore
						async content(event, trigger, player) {
							await player.loseHp(3);
							await player.loseMaxHp(3);
							let gainSkills = ["guguomrfz", "xingjunmrfz", "datongmrfz"];
							let skills = player.getSkills(null, false, false).filter(i => {
								const info = get.info(i);
								if (gainSkills.includes(i)) return false;
								return !info || !info.charlotte;
							});
							for (let skill of skills) {
								player.removeSkill(skill);
							}
							player.drawTo(player.maxHp);
							return true;
						},
					},
				};
			},
			forced: true,
			trigger: { player: "phaseUseBegin" },
			filter(event, player) {
				let info = player.storage.jiangqingmrfz;
				let keys = Object.keys(info);
				return info[keys[0]].filter(event, player);
			},
			async content(event, trigger, player) {
				let info = player.storage.jiangqingmrfz;
				for (let i of [0, 1, 2, 3]) {
					if (!get.is.object(info[i])) continue;
					if (!info[i].filter(event, player)) return;
					const bool = await info[i].content(event, trigger, player);
					if (bool !== true) break;
					// @ts-ignore
					player.logSkill("jiangqingmrfz");
				}
			},
		},
	"bengjiemrfz": {
			audio: 2,
			intro: {
				// @ts-ignore
				content(event, player) {
					let num = lib.skill.bengjiemrfz.getX(player);
					return `当前X为:${num}`;
				},
			},
			getX(player) {
				return Math.max(
					0,
					player.getSkills(null, false, false).filter(i => {
						const info = get.info(i);
						const banSkills = player.storage.chenkemrfz || [];
						if (banSkills.includes(i)) return false;
						return !info || !info.charlotte;
					}).length - player.countMark("bengjiemrfz")
				);
			},
			trigger: {
				player: ["phaseEnd", "damageBegin"],
			},
			forced: true,
			// @ts-ignore
			async content(event, trigger, player) {
				if (trigger.name === "damage") {
					trigger.num += game.roundNumber;
				} else {
					let num = lib.skill.bengjiemrfz.getX(player);
					await player.draw(num);
					player.addMark("bengjiemrfz", Math.floor(num / 2), false);
				}
			},
		},
	"guguomrfz": {
			mod: {
				// @ts-ignore
				globalFrom(from, to, distance) {
					return distance - lib.skill.bengjiemrfz.getX(from);
				},
			},
			audio: 1,
			trigger: { player: "phaseDrawBegin2" },
			// @ts-ignore
			filter(event, player) {
				return !event.numFixed;
			},
			forced: true,
			// @ts-ignore
			async content(event, trigger, player) {
				trigger.num += lib.skill.bengjiemrfz.getX(player);
			},
		},
	"xingjunmrfz": {
			audio: 1,
			trigger: { source: "damageEnd" },
			forced: true,
			// @ts-ignore
			filter(event, player) {
				return event.card && event.card.name === "sha";
			},
			async content(event,trigger,player) {
				// @ts-ignore
				player.draw();
			},
			mod: {
				cardUsable(card, player, num) {
					if (card.name == "sha") return num + lib.skill.bengjiemrfz.getX(player);
				},
			},
		},
	"datongmrfz": {
			init(player) {
				player.link(true);
			},
			global: "datongmrfz_buff",
			audio: 1,
			trigger: {
				player: ["linkBefore", "enterGame"],
				global: "phaseBefore",
			},
			forced: true,
			filter(event, player) {
				if (event.name == "link") return player.isLinked();
				return (event.name != "phase" || game.phaseNumber == 0) && !player.isLinked();
			},
			async content(event,trigger,player) {
				// @ts-ignore
				if (trigger.name != "link") player.link(true);
				// @ts-ignore
				else trigger.cancel();
			},
			group: "datongmrfz_revival",
			subSkill: {
				revival: {
					audio: "datongmrfz",
					forced: true,
					trigger: { source: "dieAfter" },
					// @ts-ignore
					filter(event, player) {
						return get.mode() == "identity";
					},
					// @ts-ignore
					async content(event, trigger, player) {
						let target = trigger.player;
						await target.revive();
						target.recoverTo(2);
						//@ts-ignore
						target.drawTo(2);
						if (player.identity != "zhu") target.identity = player.identity;
						else target.identity = "zhong";
						target.node.identity.dataset.color = target.identity;
						target.identityShown = true;
						target.setIdentity(target.identity);
					},
				},
				buff: {
					mod: {
						maxHandcard(player, num) {
							const owner = game.findPlayer(current => current.hasSkill("datongmrfz"));
							if (owner && player.isLinked()) return num + lib.skill.bengjiemrfz.getX(owner);
						},
					},
				},
			},
			ai: {
				effect: {
					target(card) {
						if (card.name == "tiesuo") return "zeroplayertarget";
					},
				},
			},
		},
});

translate({
	"shuangwangmrfz": "特蕾西娅&特雷西斯",
	"chenkemrfz": "沉疴",
	"chenkemrfz_info": "锁定技，每轮开始时，你随机获得一个技能名是贬义的技能；此技能和因此技能获得的技能不参与技能数的计算。",
	"gujimrfz": "痼疾",
	"gujimrfz_info": "锁定技，第五轮开始时，你失去武将牌上的所有技能和因“将倾”获得的技能并获得“崩解”，然后你将武将性别改为男；当你失去此技能后，你的所有技能均参与技能数的计算；此技能不参与技能数的计算。",
	"jiangqingmrfz": "将倾",
	"jiangqingmrfz_info": "锁定技，出牌阶段开始时，你依次执行下列选项并删除执行的选项，你每执行一项便失去武将牌上的第一个技能：<br>1.弃置两种不同颜色的牌，获得“固国”；<br>2.弃置三种不同类型的牌，获得“兴军”；<br>3.弃置四种不同花色的牌，获得“大同”；<br>4.失去三点体力和体力上限、失去所有不因此技能而获得的技能，然后你将手牌补至体力上限。<br>此技能不参与技能数的计算。",
	"bengjiemrfz": "崩解",
	"bengjiemrfz_info": "锁定技，回合结束时，你永久令X减少X/2（向下取整）并摸X张牌；你受到的伤害+Y。（X=你的技能数，Y=游戏轮数）",
	"guguomrfz": "固国",
	"guguomrfz_info": "锁定技，你的额定摸牌数+X；你计算与其他角色的距离-X。（X=你的技能数）",
	"xingjunmrfz": "兴军",
	"xingjunmrfz_info": "锁定技，使用【杀】的次数+X；当你使用【杀】造成伤害后，你摸一张牌。（X=你的技能数）",
	"datongmrfz": "大同",
	"datongmrfz_info": "锁定技，你始终横置，所有被横置的角色手牌上限+X；被你杀死的角色复活、将手牌和体力值调整至2和将身份替换成与你一致（仅限身份模式）。（X=你的技能数）",
});

characterTitle("shuangwangmrfz", "<font color='#00008b'>千年之愿</font>");

characterIntro("shuangwangmrfz", "或许我们能走向不同的结局...");

// ———— 光荣之路成就 ————
addAchievement({
	id: "gongmaiqianchaomrfz",
	name: "功迈前朝",
	image: "ext:WhichWay/image/gloryroad/gongmaiqianchao_mrfz.png",
	condition: "使用特蕾西娅&特雷西斯获得技能【大同】。",
	intro: "巴别塔的理想不会停歇",
	relation: "shuangwangmrfz",
	order: 19,
	skill: {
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
		async content(event, trigger, player) {
			unlockAchievement("gongmaiqianchaomrfz");
		},
	},
});

addAchievement({
	id: "guililixiangmrfz",
	name: "瑰丽理想",
	image: "ext:WhichWay/image/gloryroad/guililixiang_mrfz.png",
	condition: "使用特蕾西娅&特雷西斯在身份模式中作为主公时，场上存在6个忠臣。",
	intro: "如有博施于民，而能济众，何如？可谓仁乎？",
	relation: "shuangwangmrfz",
	order: 20,
	skill: {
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
		async content(event, trigger, player) {
			unlockAchievement("guililixiangmrfz");
		},
	},
});

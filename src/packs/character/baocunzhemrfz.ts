import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("baocunzhemrfz", { pack: "plotSJZX",
			sex: "male",
			group: "qianmrfz",
			hp: 10,
			skills: ["shouwangmrfz","jingmomrfz","xijimrfz"],
		});

skill({
	"shouwangmrfz": {
			audio: 2,
			trigger: {
				global: "phaseBefore",
				player: "enterGame",
			},
			forced: true,
			unique: true,
			// @ts-ignore
			filter: function (event, player) {
				return event.name != "phase" || game.phaseNumber == 0;
			},
			async content(event, trigger, player) {
				const result = await player
					.chooseTarget(
					// 	true, "【守望】:请选择一名其他角色", function (card, player, target) {
					// 	return target != player;
					// }
					{
						forced:true,
						prompt:`【守望】:请选择一名其他角色`,
						filterTarget:lib.filter.notMe
					}
				)
					.set("ai", target => get.attitude(player, target) > 0)
					.forResult();

				if (result.targets) {
					result.targets[0].addSkill("shouwangmrfz2");
				}
			},
			group: ["shouwangmrfz_die", "shouwangmrfz_recover", "shouwangmrfz_draw"],
			subSkill: {
				die: {
					direct: true,
					charlotte: true,
					trigger: { global: "dieBegin" },
					firstDo: true,
					filter: function (event, player) {
						return event.player.hasSkill("shouwangmrfz2");
					},
					async content(event, trigger, player) {
						player.loseMaxHp(player.maxHp);
						//@ts-ignore
						player.logSkill("shouwangmrfz");
					},
				},
				recover: {
					direct: true,
					charlotte: true,
					trigger: { player: "dying" },
					async content(event, trigger, player) {
						player.recoverTo(1);
						// @ts-ignore
						player.logSkill("shouwangmrfz");
					},
				},
				draw: {
					audio: 2,
					trigger: { player: "drawAfter" },
					// @ts-ignore
					filter: function (event, player) {
						// @ts-ignore
						return event.getParent().name != "shouwangmrfz2";
					},
					// @ts-ignore
					check: function (event, player) {
						let target = game.findPlayer(function (current) {
							return current.hasSkill("shouwangmrfz2");
						});
						return get.attitude(player, target) > 0;
					},
					// @ts-ignore
					prompt: function (event, player) {
						let target = game.findPlayer(function (current) {
							return current.hasSkill("shouwangmrfz2");
						});
						return "是否令" + get.translation(target) + "摸一张牌？";
					},
					async content(event, trigger, player) {
						// @ts-ignore
						player.logSkill("shouwangmrfz");
						// @ts-ignore
						game.countPlayer(function (current) {
							if (current.hasSkill("shouwangmrfz2")) current.draw();
						});
					},
				},
			},
			ai: {
				effect: {
					// @ts-ignore
					target(card, player, target, current) {
						if (get.type(card) == "trick" || card.name == "sha") return "zeroplayertarget";
					},
				},
			},
		},
	"xijimrfz": {
			audio: 2,
			trigger: { player: "dieBegin" },
			filter: function (event, player) {
				return player.countCards("hej") > 0;
			},
			direct: true,
			async content(event, trigger, player) {
				const result = await player
					.chooseTarget({
						prompt:"【希冀】:你可以将你区域内所有的牌交给一名其他角色",
						filterTarget(card, player, target) {
							return target !==player
						},
					})
					.set("ai", target => get.attitude(player, target) > 2 && target.hp > 0)
					.forResult();
				if (result.targets) {
					let hej = player.getCards("hej"),
						target = result.targets[0];
					player.give(hej, target);
					// @ts-ignore
					player.logSkill("xijimrfz", target);
					target.addSkill("xijimrfz_eff");
					target.addMark("xijimrfz_eff", hej.length, false);
					if (_status.currentPhase === target) target.storage.xijimrfz_eff_waitNext = true;
					else delete target.storage.xijimrfz_eff_waitNext;
				}
			},
			group: "xijimrfz_die",
			subSkill: {
				die: {
					audio: "xijimrfz",
					enable: "phaseUse",
					filter: function (event, player) {
						return player.maxHp <= 5;
					},
					async content(event, trigger, player) {
						const result = await player.chooseBool({prompt:"【希冀】:是否失去所有体力上限？"}).forResult();

						if (result.bool) {
							let num = Math.floor(player.maxHp / 2);
							player.draw(Math.min(3, num > 1 ? num : 1));
							player.loseMaxHp(player.maxHp);
						}
					},
				},
				eff: {
					charlotte: true,
					intro: {
						content: "攻击距离、使用【杀】的次数+#",
					},
					mod: {
						cardUsable: function (card, player, num) {
							if (card.name == "sha") return num + player.countMark("xijimrfz_eff");
						},
						attackRange: function (player, num) {
							return num + player.countMark("xijimrfz_eff");
						},
					},
					trigger: { player: "phaseEnd" },
					forced: true,
					silent: true,
					async content(event, trigger, player) {
						// 获得时为当前回合角色本人的回合时，延后到其下一个回合结束再清除
						if (player.storage.xijimrfz_eff_waitNext) {
							delete player.storage.xijimrfz_eff_waitNext;
							return;
						}
						// @ts-ignore
						player.removeMark("xijimrfz_eff", player.countMark("xijimrfz_eff"), false);
						// @ts-ignore
						player.removeSkill("xijimrfz_eff");
					},
				},
			},
		},
	"jingmomrfz": {
			audio: 2,
			forced: true,
			trigger: { global: "roundStart" },
			content: function () {
				// @ts-ignore
				player.loseMaxHp();
			},
			mod: {
				// @ts-ignore
				maxHandcardBase: function (player, num) {
					return 5;
				},
			},
		},
	"shouwangmrfz2": {
			mark: true,
			intro: {
				content: "文明的消亡"
			},
			trigger: { player: "drawAfter" },
			// @ts-ignore
			filter: function (event, player) {
				return event.getParent().name != "shouwangmrfz_draw";
			},
			// @ts-ignore
			prompt: function (event, player) {
				let target = game.findPlayer(function (current) {
					return current.hasSkill("shouwangmrfz");
				});
				return "是否令" + get.translation(target) + "摸一张牌？";
			},
			// @ts-ignore
			check: function (event, player) {
				let target = game.findPlayer(function (current) {
					return current.hasSkill("shouwangmrfz");
				});
				return get.attitude(player, target) > 0;
			},
			async content(event, trigger, player) {
				player.logSkill("shouwangmrfz");
				game.countPlayer(function (current) {
					if (current.hasSkill("shouwangmrfz")) current.draw();
				});
			}
		},
});

translate({
	"baocunzhemrfz": "保存者",
	"shouwangmrfz": "守望",
	"shouwangmrfz_info": "①锁定技，游戏开始时，你选择一名其他角色，然后其获得一个‘保存’标记；当你进入濒死状态时，你将体力恢复至一点；当有‘保存’标记的角色死亡时，你失去所有的体力上限。②当你不因【守望②】摸牌时，你可以令拥有‘保存’标记的角色摸一张牌；当拥有‘保存’标记的角色不因【守望②】摸牌的时，其可以令你摸一张牌。",
	"xijimrfz": "希冀",
	"xijimrfz_info": "①出牌阶段，若你的体力上限不大于5，你可以失去所有体力上限并摸X张牌（X=你的体力上限的一半，向下取整，X∈[1,3]）。②当你死亡时，你可以将你区域内所有的牌交给一名其他角色，你每交给其一张牌，其下个回合使用【杀】的次数和攻击距离便+1。",
	"jingmomrfz": "静默",
	"jingmomrfz_info": "锁定技，你的手牌上限视为5；每轮开始时，你失去一点体力上限。",
	"shouwangmrfz2": "保存",
});

characterIntro("baocunzhemrfz", "摘自PRTS的梗概</br>‘保存者’，前人类文明休眠计划的人格模拟，也是特雷弗·弗里斯顿。在4,765,403天的时光中践行着前文明的计划守望者庞大的石棺群，但在漫长的等待与空寂中失去了希望，直到克丽斯腾来访后的对谈让他对泰拉重新燃起了信心，决定以石棺中所有人永远沉睡的代价将最后的前文明能源供给为克丽斯腾突破天空屏障的巨炮。知晓凯尔希的本质，通过“辩论”的方式了解了博士与凯尔希的决心，最后请求凯尔希删去他这万年来的记忆，但在最后一刻被误入的霍尔海雅当作“神明”，被其存储记忆的源石技艺抢救下来，在保存了弗里斯顿最基础记忆的情况下被转制成为罗德岛“自研作业平台”Friston-3。");

characterTitle("baocunzhemrfz","最后的守望者");
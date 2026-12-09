import { lib, game, get, _status } from "noname";

/**
 * 危机合约的 Boss 武将包（旧版 mode/contract/character.js）。
 *
 * 旧版用「数组格式」定义武将，并把立绘 / forbidai 标签补进数组第 5 项（Character.trashBin）；
 * 现引擎的 Character 仍接受该格式，ext: 开头的项会被 setBackground 识别为立绘。
 */
const primevalPackage: any = {
	character: {
		boss_aiguozhemrfz: ["male", "sjzx_group", 4, ["boss_jingjunmrfz", "boss_touqiangmrfz"], []],
		boss_teleixiyamrfz: ["female", "sjzx_group", 4, ["boss_chengaimrfz", "boss_jianfumrfz", "boss_jinzhimrfz"], []],
		boss_hunlingwoliumrfz: ["male", "sjzx_group", 1, ["boss_luanliumrfz", "boss_wanxumrfz"], []],
		boss_lingzhangmrfz: ["male", "sjzx_group", 2, ["boss_tunshimrfz"], []],
	},
	skill: {
		//灵障
		boss_tunshimrfz: {
			audio: false,
			trigger: { player: "phaseZhunbeiBegin" },
			filter(event: any, player: any) {
				return game.hasPlayer((current: any) => (player.inRange(current) || player.influencedTyphoon()) && player.canCompare(current));
			},
			check(event: any, player: any) {
				return game.hasPlayer((current: any) => (player.inRange(current) || player.influencedTyphoon()) && player.canCompare(current) && get.attitude2(current) < 0);
			},
			async cost(event: any, trigger: any, player: any) {
				event.result = await player
					.chooseTarget()
					.set("prompt", "请选择拼点的角色")
					.set("filterTarget", (card: any, player: any, target: any) => (player.inRange(target) || player.influencedTyphoon()) && player.canCompare(target))
					.set("ai", (target: any) => get.attitude2(target) < 0)
					.forResult();
			},
			async content(event: any, trigger: any, player: any) {
				let target = event.targets[0];
				// 疑似旧 bug 原样保留：await GameEvent 恒为 undefined（本扩展已将其它处统一改为 .forResult()）
				const { result } = await player.chooseToCompare(target);
				if (result.bool) target.damage(player.influencedTyphoon() ? 3 : 2);
			},
		},

		//魂灵涡流
		boss_luanliumrfz: {
			audio: false,
			persevereSkill: true,
			forced: true,
			trigger: { global: "phaseEnd" },
			filter(event: any, player: any) {
				return player.next === event.player;
			},
			async content(event: any, trigger: any, player: any) {
				let target = trigger.player;
				if (target.name === "boss_teleixiyamrfz") {
					player.die();
					target.draw(3);
					await target.gainMaxHp().then(() => target.recover());
				} else {
					const bool = await player
						.chooseBool("是否对" + get.translation(target) + "造成一点伤害？")
						.set("ai", () => {
							let { player, target } = _status.event;
							return get.attitude2(target) < 0;
						})
						.set("target", target)
						.forResult().then(r => r.bool);
					if (bool) {
						target.damage();
					}
					player
						.when({ global: "phaseBegin" })
						.filter((event: any, player: any) => {
							return event.player === player.next.next;
						})
						.then(() => {
							game.broadcastAll(
								function (target1: any, target2: any) {
									game.swapSeat(target1, target2);
								},
								target,
								player
							);
						})
						.vars({
							target: target,
						});
				}
			},
		},
		boss_wanxumrfz: {
			audio: false,
			persevereSkill: true,
			forced: true,
			forceDie: true,
			trigger: {
				player: "dieAfter",
			},
			mark: true,
			intro: {
				content(event: any, player: any) {
					return "已复活:" + (player.storage.boss_wanxumrfz || 0) + "次";
				},
			},
			filter(event: any, player: any) {
				return player.storage.boss_wanxumrfz < 2 || !player.storage.boss_wanxumrfz;
			},
			async content(event: any, trigger: any, player: any) {
				if (!player.storage.boss_wanxumrfz) player.storage.boss_wanxumrfz = 0;
				await player.revive(player.maxHp);
				player.draw(3);
				player.storage.boss_wanxumrfz++;
				let targetSeat: any;
				game.countPlayer2((current: any) => {
					if (current.getSeatNum() === 2) targetSeat = current;
				});
				await game.broadcastAll(
					function (target1: any, target2: any) {
						game.swapSeat(target1, target2);
					},
					targetSeat,
					player
				);
				player.markSkill("boss_wanxumrfz");
			},
		},

		// 特蕾西娅
		boss_chengaimrfz: {
			audio: false,
			persevereSkill: true,
			forced: true,
			trigger: {
				player: ["damageBegin", "phaseJudgeBefore"],
				global: "roundStart",
			},
			filter(event: any, player: any) {
				if (event.name === "damage") return player.countCards("j") > 0;
				else if (event.name === "phaseJudge") return true;
				else if (event.name === "phase") return true;
				return false;
			},
			async content(event: any, trigger: any, player: any) {
				if (trigger.name === "damage") {
					trigger.num--;
				} else if (trigger.name === "phaseJudge") {
					trigger.cancel();
				} else {
					let judgeCards = player.getCards("j");
					if (judgeCards) {
						const targets = await player
							.chooseTarget(true, [0, judgeCards.length])
							.set("ai", (target: any) => get.damageEffect(target, player, player) > 0)
							.set("prompt", "请选择至多" + judgeCards.length + "名角色，并对其造成一点伤害")
							.forResult().then(r => r.targets);
						if (targets) {
							for (let target of targets) {
								player.line(target);
								target.damage(1, player);
							}
						}
						player.discard(judgeCards);
					}
					["lebu", "bingliang", "shandian"].forEach((name: string) => {
						if (player.canAddJudge(name)) player.addJudge({ name: name }, get.cards(1));
					});
				}
			},
			global: "boss_chengaimrfz_move",
			subSkill: {
				move: {
					audio: false,
					enable: "phaseUse",
					usable: 1,
					persevereSkill: true,
					filter(event: any, player: any) {
						let judgeCards = game.filterPlayer((i: any) => i.name === "boss_teleixiyamrfz")[0]?.getCards("j");
						return judgeCards && judgeCards.length > 0 && judgeCards.some((card: any) => player.canAddJudge(card));
					},
					async content(event: any, trigger: any, player: any) {
						const target = game.filterPlayer((i: any) => i.name === "boss_teleixiyamrfz")[0];
						const links = await player
							.choosePlayerCard(true, "j", target)
							.set("filterButton", (button: any) => player.canAddJudge(button))
							.forResult().then(r => r.links);
						if (!links) return;
						let name = links[0].viewAs || links[0].name;
						let cards = links[0];
						player.addJudge({ name: name }, cards);
						target.removeVirtualJudge(cards);
					},
					ai: {
						order: 13,
						result: {
							player(player: any, target: any) {
								return get.attitude2(game.filterPlayer((i: any) => i.name === "boss_teleixiyamrfz")[0]) > 0 ? -1 : 1;
							},
						},
					},
				},
			},
		},
		boss_jinzhimrfz: {
			audio: false,
			persevereSkill: true,
			forced: true,
			trigger: { player: "dyingAfter" },
			filter(event: any, player: any) {
				return game.hasPlayer((target: any) => {
					let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !target.isDisabled(i));
					return target !== player && canDisable.length > 0;
				});
			},
			async content(event: any, trigger: any, player: any) {
				player.recover();
				const targets = await player
					.chooseTarget()
					.set("prompt", "请随机废除一名其他角色的一个装备栏")
					.set("ai", (target: any) => {
						if (get.attitude2(target) > 0) return -1;
						return target.countDisabledSlot() + 1;
					})
					.set("filterTarget", (card: any, player: any, target: any) => {
						let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !target.isDisabled(i));
						return target !== player && canDisable.length > 0;
					})
					.forResult("targets");
				let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !targets[0].isDisabled(i));
				await targets[0].disableEquip(canDisable.randomGet()).then(() => {
					let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !targets[0].isDisabled(i));
					if (canDisable.length < 1) targets[0].addSkill("boss_jianfumrfz_dying");
				});
			},
		},
		boss_jianfumrfz: {
			audio: false,
			trigger: { global: "dying" },
			filter(event: any, player: any) {
				return event.player !== player;
			},
			async cost(event: any, trigger: any, player: any) {
				event.result = await player
					.chooseTarget()
					.set("prompt", "你可以随机废除一名其他角色的一个装备栏")
					.set("ai", (target: any) => {
						if (get.attitude2(target) > 0) return -1;
						return target.countDisabledSlot() + 1;
					})
					.set("filterTarget", (card: any, player: any, target: any) => {
						let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !target.isDisabled(i));
						return target !== player && canDisable.length > 0;
					})
					.forResult();
			},
			async content(event: any, trigger: any, player: any) {
				let target = event.targets[0];
				let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !target.isDisabled(i));
				async function func() {
					await target.disableEquip(canDisable.randomGet());
				}
				await func().then(() => {
					let canDisable = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((i: string) => !target.isDisabled(i));
					if (canDisable.length < 1) target.addSkill("boss_jianfumrfz_dying");
				});
			},
			subSkill: {
				dying: {
					audio: false,
					forced: true,
					charlotte: true,
					mark: true,
					markText: "茧缚",
					intro: {
						name: "茧缚",
						content: "每回合开始时受到一点伤害并跳过所有阶段",
					},
					trigger: {
						player: "phaseBegin",
					},
					async content(event: any, trigger: any, player: any) {
						player.damage();
						player.skipList.add(...lib.phaseName);
					},
				},
			},
		},
		// 爱国者
		boss_jingjunmrfz: {
			audio: false,
			persevereSkill: true,
			forced: true,
			trigger: {
				player: ["phaseDrawBegin2", "useCard2"],
			},
			filter(event: any, player: any) {
				if (event.name === "phaseDraw") {
					return player.hp >= 3;
				} else return player.hp < 3 && event.card && get.name(event.card) === "sha";
			},
			async content(event: any, trigger: any, player: any) {
				if (trigger.name === "phaseDraw") {
					trigger.num += 2;
				} else {
					trigger.effectCount++;
				}
			},
		},
		boss_touqiangmrfz: {
			audio: false,
			enable: "phaseUse",
			usable: 1,
			filter(event: any, player: any) {
				return player.countCards("he", (card: any) => get.subtype(card) === "equip1");
			},
			filterTarget(card: any, player: any, target: any) {
				return target !== player;
			},
			filterCard(card: any, player: any) {
				return get.subtype(card) === "equip1";
			},
			selectTarget: 1,
			selectCard: 1,
			position: "he",
			async content(event: any, trigger: any, player: any) {
				event.targets[0].damage(2);
			},
			ai: {
				order: "13",
				result: {
					target: -1,
				},
			},
		},
	},
	translate: {
		sjzx_group: "泰拉",

		boss_lingzhangmrfz: "灵障",
		boss_tunshimrfz: "吞噬",
		"boss_tunshimrfz_info": "准备阶段，你可以与一名攻击范围内的其他角色拼点，若你赢，你对其造成两点伤害。<br>·受到【活性源石风暴】影响时：准备阶段，你可以与一名其他角色拼点，若你赢，你对其造成三点伤害。",

		boss_hunlingwoliumrfz: "魂灵涡流",
		boss_luanliumrfz: "乱流",
		"boss_luanliumrfz_info": "持恒技，你的上家回合结束后，你于其上家回合开始时与其交换座位，若其是‘特蕾西娅’，你死亡，然后其摸三张牌、获得一点体力上限并回复一点体力值，否则你可以对其造成一点伤害。",
		boss_wanxumrfz: "万绪",
		"boss_wanxumrfz_info": "持恒技，当你死亡后，若你死亡的次数小于3，你与二号位交换座次，然后你复活、将手牌调整至3并回复所有体力值。",

		boss_aiguozhemrfz: "爱国者",
		boss_jingjunmrfz: "进军",
		"boss_jingjunmrfz_info": "持恒技，当你体力值小于3时，你使用的【杀】额外结算一次，当你的体力值不小于3时，你摸牌阶段额外摸两张牌。",
		boss_touqiangmrfz: "投枪",
		"boss_touqiangmrfz_info": "出牌阶段限一次，你可以弃置一张武器牌并对一名其他角色造成两点伤害。",

		boss_teleixiyamrfz: "特蕾西娅",
		boss_chengaimrfz: "尘埃",
		"boss_chengaimrfz_info": "持恒技，①你始终跳过判定阶段；当你判定区有牌时，你受到的伤害-1。<br>②每轮开始时，你移除你判定区内的所有牌，然后你可以对X名角色造成1点伤害，然后你将牌堆顶三张牌分别当做【乐不思蜀】、【兵粮寸断】和【闪电】置入你的判定区。（X=你以此法移除的牌的数量）<br>③其他角色的出牌阶段限一次，其可以将你判定区内的一张牌移至其判定区内。",
		boss_jianfumrfz: "茧缚",
		"boss_jianfumrfz_info": "当有一名其他角色进入濒死状态时，你可以随机废除其一个装备栏，若其装备栏被全部废除，则其回合开始时受到一点伤害并跳过所有阶段。",
		boss_jinzhimrfz: "禁制",
		"boss_jinzhimrfz_info": "持恒技，当你脱离濒死状态后，你回复一点体力，然后你随机废除一名其他角色的一个装备栏并执行一次【茧缚】。",
	},
};

for (let key in primevalPackage.skill) {
	primevalPackage.skill[key].ContractBossSkill = true;
}

for (let key in primevalPackage.character) {
	primevalPackage.character[key][4].push("forbidai");
	primevalPackage.character[key][4].push("ext:WhichWay/mode/contract/image/character/" + key + ".png");
}

export const contractBossPackage = primevalPackage;

import { lib, game, ui, get } from "noname";

/**
 * 危机合约的「合约指标」技能（旧版 mode/contract/metricsSkill.js）。
 *
 * 技能在 game.metricsBuff.list 里按 id 记录等级（1/2/3），并在模式 start 时
 * 由 game.addGlobalSkill 注册成全局技能；level 直接挂在技能对象上供 filter 读取。
 */
const primevalSkills: any = {
	// 呼吸困难
	dyspnea: {
		mod: {
			maxHandcard: function (player: any, num: number) {
				if (player.influencedTyphoon()) return num -= 1;
			},
		},
	},

	//显性污染
	contaminatePlus: {
		trigger: {
			player: "typhoonDamageBegin",
		},
		filter(event: any, player: any) {
			return this.level > 0 && !event.contaminatePlusTriggered;
		},
		async content(event: any, trigger: any, player: any) {
			trigger.contaminatePlusTriggered = true;
			game.log(player, "因为", "#g【合约指标】，", "#b活性源石风暴", "流失的体力值+1");
			trigger.num++;
		},
	},

	// 隐秘行动
	covertOperations: {
		trigger: {
			global: "gameStart",
		},
		lastDo: true,
		filter(event: any, player: any) {
			return player.isSide() && this.level > 0 && !event.covertOperationsTriggered;
		},
		async content(event: any, trigger: any, player: any) {
			trigger.covertOperationsTriggered = true;
			let level = lib.skill.covertOperations.level;
			let prompt = "【合约指标】:请令一名友方角色受到一点伤害";
			if (level > 1) prompt += "，且其须弃置一张牌";
			const targets = await player
				.chooseTarget(true)
				.set("prompt", prompt)
				.set("filterTarget", (card: any, player: any, target: any) => target.isSide())
				.forResult("targets");
			let target = targets[0];
			target.damage("nosource");
			if (level > 1) target.chooseToDiscard(true, "【合约指标】:请弃置一张牌");
		},
	},

	// 反装甲
	antiArmor: {
		trigger: {
			global: "gameStart",
		},
		filter(event: any, player: any) {
			return !player.isSide() && this.level > 0;
		},
		async content(event: any, trigger: any, player: any) {
			player.changeHujia();
		},
	},

	// 灵障灵巧
	dexterous: {
		trigger: {
			player: ["phaseUseEnd", "damageEnd"],
		},
		filter(event: any, player: any) {
			if (player.name !== "boss_lingzhangmrfz" || player.hasSkill("dexterous_damaged")) return false;
			if (event.name === "damage") return true;
			return this.level > 0 && !player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			if (trigger.name === "damage") {
				player.addTempSkill("dexterous_damaged", { global: "roundStart" });
			} else {
				const targets = await player
					.chooseTarget()
					.set("prompt", "请选择拼点的角色")
					.set("filterTarget", (card: any, player: any, target: any) => (player.inRange(target) || player.influencedTyphoon()) && player.canCompare(target))
					.set("ai", (target: any) => get.attitude2(target) < 0)
					.forResult("targets");
				let target = targets[0];
				if (!target) return;
				// 疑似旧 bug 原样保留：await GameEvent 恒为 undefined（本扩展已将其它处统一改为 .forResult()）
				const { result } = await player.chooseToCompare(target);
				if (result.bool) target.damage(player.influencedTyphoon() ? 3 : 2);
			}
		},
		group: "dexterous_gain",
		subSkill: {
			gain: {
				trigger: {
					global: "gameStart",
				},
				filter(event: any, player: any) {
					return !player.isSide() && player.name === "boss_lingzhangmrfz" && this.level > 1;
				},
				async content(event: any, trigger: any, player: any) {
					player.addSkill("tianbian");
				},
			},
		},
	},
	dexterous_damaged: {},

	// 魂灵涡流扭曲
	twist: {
		trigger: {
			global: "gameStart",
		},
		filter(event: any, player: any) {
			return !player.isSide() && player.name === "boss_hunlingwoliumrfz" && this.level > 0;
		},
		async content(event: any, trigger: any, player: any) {
			player.maxHp += 1;
			player.hp += 1;
			game.log(player, "因为", "#g【合约指标】", "将体力值和体力上限调整至", player.hp);
			if (lib.skill.twist.level > 1) {
				player.disableEquip(5);
				player.expandEquip(2);
			}
			if (lib.skill.twist.level > 2) {
				for (let i = 0; i < 2; i++) {
					let card = get.cardPile((card: any) => get.subtype(card) === "equip2");
					await player.equip(card);
				}
			}
		},
	},

	// 爱国者源石血液
	stoneBlood: {
		trigger: { source: "damageBegin1" },
		filter(event: any, player: any) {
			return player.name === "boss_aiguozhemrfz" && this.level > 0 && player.influencedTyphoon();
		},
		async content(event: any, trigger: any, player: any) {
			trigger.num++;
			game.log(player, "因为", "#g【合约指标】", "造成的伤害+1");
		},
	},

	// 爱国者血肉城墙
	wallsFlesh: {
		trigger: {
			global: "gameStart",
		},
		filter(event: any, player: any) {
			return player.name === "boss_aiguozhemrfz" && this.level > 0;
		},
		async content(event: any, trigger: any, player: any) {
			player.maxHp += 1;
			player.hp += 1;
			game.log(player, "因为", "#g【合约指标】", "将体力值和体力上限调整至", player.hp);
		},
	},

	// 爱国者合成
	synthesis: {
		trigger: { player: "phaseUseBegin" },
		filter(event: any, player: any) {
			return player.name === "boss_aiguozhemrfz" && this.level > 0 && player.influencedTyphoon();
		},
		async content(event: any, trigger: any, player: any) {
			let card = game.createCard("zhangba", "spade", 1);
			if (!player.storage.synthesis_destroy) player.storage.synthesis_destroy = [];
			player.storage.synthesis_destroy.add(card);
			player.gain(card);
			player.addSkill("synthesis_destroy");
		},
	},
	synthesis_destroy: {
		trigger: {
			global: ["loseEnd", "cardsDiscardEnd"],
		},
		forced: true,
		charlotte: true,
		popup: false,
		onremove: true,
		filter: function (event: any, player: any) {
			if (event.name == "lose" && event.position != ui.discardPile) return false;
			var storage = player.storage.synthesis_destroy;
			if (!storage) return false;
			for (var i of event.cards) {
				if (storage.includes(i)) return true;
			}
			return false;
		},
		// 旧版是无 步骤 标签的 Step Content（单个 step），这里改为 Async Content
		content: async function (event: any, trigger: any, player: any) {
			var cards = [];
			var storage = player.storage.synthesis_destroy;
			for (var i of trigger.cards) {
				if (storage.includes(i)) {
					storage.remove(i);
					cards.push(i);
				}
			}
			game.cardsGotoSpecial(cards);
			game.log(cards, "被移出了游戏");
			if (!storage.length) player.removeSkill("synthesis_destroy");
		},
	},

	// 致命风暴
	stormLethal: {
		trigger: { global: "enterGame" },
		filter(event: any, player: any) {
			return this.level > 0 && !event.stormLethalTriggered;
		},
		async content(event: any, trigger: any, player: any) {
			trigger.stormLethalTriggered = true;
			game.typhoon.setRange(game.typhoon.range + 1);
			game.log("因为", "#g【合约指标】", "#b活性源石风暴", "影响范围+1");
		},
	},

	// 源石之子
	stormPower: {
		trigger: { player: "phaseDrawBegin2" },
		filter(event: any, player: any) {
			return this.level > 0 && !player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			trigger.num += 2;
			game.log(player, "因为", "#g【合约指标】", "摸牌阶段额定摸牌数+2");
		},
	},

	// 战略调度
	dispatch: {
		trigger: {
			global: "chooseCharacterBegin",
		},
		filter(event: any, player: any) {
			return this.level >= 1 && !event.banSkillTagTriggered;
		},
		async content(event: any, trigger: any, player: any) {
			trigger.banSkillTagTriggered = true;
			let banSkillTag = ["persevereSkill"].concat(lib.skill.dispatch.level > 1 ? ["juexingji"] : []);
			game.metricsBuff.banSkillTag.add(...banSkillTag);
			let translate: any = {
				persevereSkill: "持恒技",
				juexingji: "觉醒技",
			};
			game.log("因为", "#g【合约指标】", "带有", "#y" + banSkillTag.map((i: string) => translate[i]).join("、"), "标签的技能被禁用了");
		},
	},

	// 最后防线
	defense: {
		trigger: { global: "gameStart" },
		filter(event: any, player: any) {
			return player.dataset.position == 0 && this.level >= 2;
		},
		async content(event: any, trigger: any, player: any) {
			game.restRound++;
			game.log("因为", "#g【合约指标】", "友方角色休整轮数+1");
		},
		group: ["defense_die", "defense_noHujia"],
		subSkill: {
			die: {
				trigger: { player: "dying" },
				filter(event: any, player: any) {
					return player.isSide() && this.level >= 3;
				},
				async content(event: any, trigger: any, player: any) {
					player.die();
					game.log(player, "因为", "#g【合约指标】", "跳过濒死阶段");
				},
			},
			noHujia: {
				trigger: {
					player: "changeHujiaBegin",
				},
				filter(event: any, player: any) {
					return player.isSide() && this.level >= 1;
				},
				async content(event: any, trigger: any, player: any) {
					player.hujia = 0;
					trigger.cancel();
					game.log(player, "因为", "#g【合约指标】", "护甲始终为0");
				},
			},
		},
	},

	// 强风暴
	storm: {
		trigger: { global: "gameStart" },
		filter(event: any, player: any) {
			return player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			["equip2"].concat(this.level === 1 ? [] : ["equip4"]).forEach((item: string) => {
				player.disableEquip(item);
			});
		},
	},

	// 渗透
	penetration: {
		trigger: {
			player: "phaseDrawBegin2",
		},
		filter(event: any, player: any) {
			return [2, 3].includes(this.level) && player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			trigger.num--;
			game.log(player, "因为", "#g【合约指标】", "摸牌阶段额定摸牌数-1");
		},
		group: "penetration_dis",
		subSkill: {
			dis: {
				trigger: { player: "phaseDrawEnd" },
				filter(event: any, player: any) {
					return player.isSide() && [1, 3].includes(this.level);
				},
				async content(event: any, trigger: any, player: any) {
					player.chooseToDiscard(true, "【合约指标】:请弃置一张手牌");
				},
			},
		},
	},

	// 刺激
	stimulate: {
		trigger: { source: "damageBegin1" },
		filter(event: any, player: any) {
			let position = this.level === 1 ? ["h"] : ["h", "e"];
			return position.some((pos: string) => event.player.countCards(pos) < 1) && !player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			(this.level === 1 ? ["h"] : ["h", "e"]).forEach((pos: string) => {
				if (trigger.player.countCards(pos) < 1) {
					trigger.num++;
					game.log(trigger.player, "因为", "#g【合约指标】", "受到的伤害+1");
				}
			});
		},
	},

	// 活性
	activate: {
		trigger: {
			global: "gameStart",
		},
		filter(event: any, player: any) {
			return !player.isSide();
		},
		async content(event: any, trigger: any, player: any) {
			let per = this.level === 1 ? 0.2 : 0.5;
			let num = Math.ceil(player.hp * per);
			player.maxHp += num;
			player.hp += num;
			game.log(player, "因为", "#g【合约指标】", "将体力值和体力上限调整至", player.hp);
		},
	},
	// 侵蚀
	erode: {
		trigger: {
			global: "gameStart",
		},
		filter(event: any, player: any) {
			return player.isSide() && player.hp > 1;
		},
		async content(event: any, trigger: any, player: any) {
			let per = this.level === 1 ? 0.2 : 0.5;
			let num = Math.ceil(player.hp * per);
			player.hp = Math.min(player.hp - 1, num);
			game.log(player, "因为", "#g【合约指标】", "将体力值调整至", player.hp);
		},
	},

	// 高价值目标
	highValue: {
		trigger: {
			player: "useCard",
		},
		filter(event: any, player: any) {
			let types = this.level === 1 ? ["equip"] : ["equip", "trick"];
			if (!player.isSide() || !player.isPhaseUsing()) return false;
			return event.card && types.some((type: string) => get.type2(event.card, player) === type) && player.getHistory("useCard", (evt: any) => types.some((type: string) => get.type2(evt.card) === type)).indexOf(event) === 0;
		},
		async content(event: any, trigger: any, player: any) {
			game.log();
			game.log(player, "使用的", "#y" + get.translation(trigger.card), "因为", "#g【合约指标】", "失效了");
			trigger.cancel();
		},
	},
};

for (let key in primevalSkills) {
	let tags = {
		charlotte: true,
		forced: true,
		silent: true,
		audio: false,
		forceDie: true,
	};
	if (primevalSkills[key].subSkill) {
		for (let sub in primevalSkills[key].subSkill) {
			Object.assign(primevalSkills[key].subSkill[sub], {
				...tags,
				sourceSkill: key,
			});
		}
	}
	Object.assign(primevalSkills[key], tags);
}

export const metricsSkill = primevalSkills;

import { game, get } from "noname";

/**
 * 矢量突破 BOSS「罗塞塔」的技能表（旧版 `ext/character/skills.js`）。
 *
 * 旧版是 Step Content 的 `content` 全部改写为 Async Content；
 * `audio` 的数字在模块末尾统一改成新扩展的音频路径。
 */
const skillsx: Record<string, any> = {
	//虚实之握 迷迭香
	splichangRosetta: {
		audio: "lichangRosetta",
		forced: true,
		trigger: {
			player: ["loseAfter", "changeHp", "gainMaxHpAfter", "loseMaxHpAfter"],
			global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
		},
		filter: function (event, player) {
			if (event.getl && !event.getl(player)) return false;
			return player.countCards("h") < 4;
		},
		async content(event, trigger, player) {
			await player.drawTo(4);
		},
	},
	lichangRosetta: {
		audio: 2,
		forced: true,
		trigger: {
			global: "roundStart",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name === "useCardToTargeted") return event.card && event.card.name === "sha" && !event.card.nature && player.getCards("h").length > 0;
			else return player.getCards("e").length > 0;
		},
		async content(event, trigger, player) {
			if (trigger.name === "useCardToTargeted") trigger.getParent().excluded.add(player);
			else player.changeHujia();
		},
	},
	tousheRosetta: {
		audio: 2,
		usable: 1,
		enable: "phaseUse",
		filter: function (event, player) {
			return player.getCards("h").length > 0;
		},
		filterTarget: function (card, player, target) {
			return target != player;
		},
		filterCard: true,
		discard: false,
		lose: false,
		delay: 0,
		check(card) {
			let value = get.value(card);
			if (get.color(card) == "black") value += 2;
			if (game.hasPlayer(current => get.attitude2(current) < 0)) value += 0.5;
			return 6 - value;
		},
		async content(event, trigger, player) {
			let cards = event.cards;
			let target = event.target;
			await player.give(cards, target);
			let discards = target.getCards("h", card => get.color(card) != get.color(cards[0]));
			target.discard(discards);
		},
		ai: {
			order: 13,
			result: {
				target(player, target) {
					return -get.attitude(player, target) * target.countCards("h") * 0.1;
				},
				player: 1,
			},
		},
	},
	liushiRosetta: {
		audio: 2,
		forced: true,
		trigger: {
			player: "damageEnd",
		},
		filter(event, player) {
			return (
				game.filterPlayer(i => {
					return i != player && i.identity !== "fan";
				}).length > 0
			);
		},
		async content(event, trigger, player) {
			let players = game.filterPlayer(i => {
				return i != player && i.identity !== "fan";
			});
			for (let target of players) {
				target.damage();
				player.line(target);
			}
		},
	},
	zuduanRosetta: {
		audio: 2,
		forced: true,
		trigger: {
			player: "dying",
		},
		filter(event, player) {
			return (
				game.filterPlayer(i => {
					return i != player && i.identity !== "fan";
				}).length > 0 && !player.storage.zuduanRosetta
			);
		},
		async content(event, trigger, player) {
			player.storage.zuduanRosetta = true;
			player.recoverTo(4);
			let players = game.filterPlayer(i => {
				return i != player && i.identity !== "fan";
			});
			for (let target of players) {
				target.damage(2);
				player.line(target);
			}
		},
	},
	benghuiRosetta: {
		audio: 2,
		direct: true,
		trigger: { player: "changeHp" },
		async content(event, trigger, player) {
			let enemies = game.filterPlayer(i => {
				return i != player && i.identity !== "fan";
			});
			if (enemies.length < 1) return;
			if (player.hp < 2) {
				if (enemies.every(target => target.hasSkill("fengyin"))) return;
				player.logSkill("benghuiRosetta");
				for (let target of enemies.filter(target => !target.hasSkill("fengyin"))) {
					target.addSkill("fengyin");
					player.line(target);
				}
			} else {
				if (enemies.every(target => !target.hasSkill("fengyin"))) return;
				player.logSkill("benghuiRosetta");
				for (let target of enemies) {
					target.removeSkill("fengyin");
				}
			}
		},
	},

	// 其他技能
	guojueRosetta: {
		audio: false,
		trigger: {
			player: "phaseDrawBegin2",
		},
		forced: true,
		filter: event => !event.numFixed,
		async content(event, trigger, player) {
			trigger.num += 2;
		},
		mod: {
			maxHandcard: (player, num) => num + 2,
			cardUsable(card, player, num) {
				if (card.name == "sha") return num + 1;
			},
		},
	},

	usableShaRosetta: {
		audio: false,
		forced: true,
		charlotte: true,
		mod: {
			cardUsable(card, player, num) {
				if (card.name == "sha") return num + 1;
			},
		},
	},
};

//旧版音频放在扩展根的 vectorBreakthrough/audio/；现版本素材在 mode/VectorBreakthrough/audio/
for (const name in skillsx) {
	const info = skillsx[name];
	if (info.audio && typeof info.audio !== "string") {
		info.audio = `ext:WhichWay/mode/VectorBreakthrough/audio:${info.audio}`;
	}
}

export const skills = skillsx;

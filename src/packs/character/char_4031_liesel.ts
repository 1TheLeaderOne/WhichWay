import { whichWayUtil } from "../../utill.js";
import { character, characterIntro, characterTitle, skill, translate } from "../hooks.ts";
import { get, game, lib, ui, Game } from "noname";

character("char_4031_liesel", {
	sex: "female",
	group: "laimrfz",
	skills: ["mutuanmrfz", "hengzoumrfz"],
	hp: 4,
	pack: "epicSJZX",
});

characterTitle("char_4031_liesel", whichWayUtil.colorize(`#r职业经理#`));

translate({
	char_4031_liesel: "复奏",

	mutuanmrfz: "募团",
	mutuanmrfz_info: "出牌阶段，你可以明置所有的黑色手牌并摸一张牌。",

	hengzoumrfz: "恒奏",
	hengzoumrfz_info: "锁定技，你明置的手牌：<br>1.造成伤害后从牌堆中获得一张黑色牌且此牌的已使用次数-1;<br>2.相同牌名的牌于弃牌阶段计算手牌上限时仅计算一次。",
});
skill({
	hengzoumrfz: {
		audio: ["作战中3", "作战中4"],
		forced: true,
		trigger: {
			source: "damageSource",
		},
		filter(event, player, name, target) {
			return player.getHistory("lose", (evt: GameEvent) => event.cards.map(i => i.cardid).some((id: any) => evt.gaintag_map?.[id]?.includes("visible_mutuanmrfz"))).length > 0;
		},
		async content(event, trigger, player) {
			const card = get.cardPile(card => get.color(card) === "black") as Card;
			if (card) {
				player.gain({ cards: [card] });
			} else {
				player.chat("牌堆中没有黑色牌!");
			}

			if (player.getStat("card")?.[trigger.card.name]) {
				player.getStat("card")[trigger.card.name]--;
			}
		},
		mod: {
			ignoredHandcard(card, player, current) {
				//纯函数：同一牌名的明置手牌只保留手牌区中的第一张计入上限，其余忽略。
				//不能在这一会被反复调用的谓词里修改共享数组，否则第二次查询结果就变了。
				//不满足时返回 undefined（不能返回 false：会覆盖其它技能已累加出的 true）
				if (!get.is.shownCard(card)) return;
				const sameNameShown = player.getCards("h").filter(item => get.is.shownCard(item) && item.name === card.name);
				if (!sameNameShown.length) return;
				if (sameNameShown[0] !== card) return true;
				return;
			},
		},
	},
	mutuanmrfz: {
		init(player, skill) {
			game.broadcastAll(() => {
				lib.translate["visible_mutuanmrfz"] = "明置";
			});
		},
		frequent: true,
		audio: ["选中干员2", "部署2"],
		enable: "phaseUse",
		filter(event, player) {
			return player.countCards("h", card => !get.is.shownCard(card) && get.color(card) === "black") > 0;
		},
		filterCard(card, player) {
			return get.color(card) === "black" && !get.is.shownCard(card);
		},
		selectCard: -1,
		discard: false,
		lose: false,
		delay: 0,
		async content(event, trigger, player) {
			const cards = event.cards;
			await player.addShownCards({ cards, gaintag: ["visible_mutuanmrfz"] });
			await player.draw();
		},
		ai: {
			order: 13,
			result: {
				player: 1,
			},
		},
	},
});

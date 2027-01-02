import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_4079_haini", { pack: "epicSJZX", sex: "female", group: "a_groupmrfz", hp: 3, skills: ["jingchaomrfz", "cehuimrfz"] });

skill({
	jingchaomrfz: {
		audio: ["作战中1","作战中2"],
		trigger: { player: "damageEnd" },
		filter(event, player) {
			return player.countCards("he") > 1;
		},
		check(event, player) {
			if (player.getDamagedHp() < 1) return false;
			return 3 - player.getDamagedHp() + player.getCards("he", card => get.value(card) < 7).length;
		},
			async cost(event, trigger, player) {
				const result = await player
					.chooseToDiscard({
						selectCard: 2,
						position: "he",
						//@ts-ignore filterOk 为本体支持但类型声明缺失的选项
						filterOk: () => {
							const cards = ui.selected.cards;
							return cards.length < 2 || get.color(cards[0]) !== get.color(cards[1]);
						},
					})
					.set("prompt2", `你可以弃置两张不同颜色的牌并回复${trigger.num}点体力，若弃置的牌类别不同，你将手牌补至5张`)
				.set("ai", card => {
					let player = get.event().player,
						selected = ui.selected.cards,
						num = get.value(card);
					for (let i of selected) {
						if (get.type2(i) == get.type2(card)) num -= 3;
						else num += 2;
					}
					return 7 - num + player.getDamagedHp();
				})
				.forResult();
			event.result = result;
		},
		async content(event, trigger, player) {
			let cards = event.cards;
			player.recover(trigger.num);
			if (cards.length != 2) return;
			if (get.type2(cards[0]) != get.type2(cards[1])) {
				//@ts-ignore
				player.drawTo(5);
				player.tempBanSkill("jingchaomrfz", "phaseEnd", false);
				game.log(this, "的技能", `#g【静潮】`, `本回合失效了`);
			}
		},
		ai: {
			maixie_hp: true,
			threaten: 0.8,
		},
	},
	cehuimrfz: {
		init(player, skill) {
			player.storage[skill] = 0;
		},
		audio: ["作战中3","作战中4"],
		mark: true,
		intro: {
			content: "本回合开始时手牌数为：#",
		},
		trigger: {
			global: "phaseJieshuBegin",
		},
		getDiscardCards(event) {
			let cards: Card[] = [];
			for (let i of game.players.slice().concat(game.dead)) {
				let history = i.getHistory("lose", function (evt) {
					return evt && evt.type == "discard";
				});
				if (history.length == 0) continue;
				for (let k of history) {
					if (k.cards.length == 0) continue;
					for (let j of k.cards) {
						if (get.position(j) != "d") continue;
						cards.push(j);
					}
				}
			}
			return cards;
		},
		filter(event, player) {
			let cards = lib.skill.cehuimrfz.getDiscardCards(event);
			if (!game.hasPlayer(current => current != player && player.canCompare(current, true, false))) return false;
			return player.countCards("h") != player.storage.cehuimrfz && cards.length > 0;
		},
		async cost(event, trigger, player) {
			let cards = lib.skill.cehuimrfz.getDiscardCards(trigger);
			const result = await player
				.chooseCardButton({ cards })
				.set("prompt2", `你可以选择一张牌并与一名其他角色进行拼点，若你赢，你使用牌堆顶3张牌`)
				.set("ai", link => get.number(link))
				.forResult();
			//@ts-ignore
			result.cost_data = result.links;
			event.result = result;
		},
		async content(event, trigger, player) {
			let card = event.cost_data[0];
			const { targets } = await player
				.chooseTarget()
				.set("forced", true)
				.set("prompt", `【测绘】:请选择一名其他角色进行拼点`)
				.set("filterTarget", (card, player, target) => target != player && player.canCompare(target, true, false))
				.set("ai", target => {
					let player = get.event().player;
					return get.attitude(player, target) < 0;
				})
				.forResult();
			if (!targets) return;
			let tmpfuc = async function () {
				let next = player.chooseToCompare(targets[0]);
				if (!next.fixedResult) next.fixedResult = {};
				next.fixedResult[player.playerid!] = card;
				return await next.forResult();
			};
			let next = await tmpfuc();
			if (next.bool) {
				let cards = game.cardsGotoOrdering(get.cards(3)).cards;
				player.showCards(cards, `${get.translation(player)}展示了牌堆顶三张牌`);
				let canUse = cards.filter(i => player.hasUseTarget(i, false));
				while (canUse.length > 0) {
					const { links } =
						canUse.length == 1
							? { links: canUse }
							: await player
									.chooseCardButton({
										cards: canUse,
										forced: true,
									})
									.set("prompt", `【测绘】:请选择你要使用的牌`)
									.set("ai", link => get.number(link))
									.forResult();
					if (!links) continue;
					await player
						.chooseUseTarget({ card: links[0] })
						.set("nodistance", true)
						.set("prompt", `请选择${get.translation(links[0])}的目标`);
					canUse.remove(links[0]);
				}
				const remain = cards.filter(card => card.parentNode === ui.ordering);
				if (remain.length) await game.cardsDiscard(remain);
			}
		},
		group: ["cehuimrfz_record"],
		subSkill: {
			record: {
				silent: true,
				charlotte: true,
				trigger: {
					global: "phaseBegin",
				},
				async content(event, trigger, player) {
					if (typeof player.storage.cehuimrfz !== "number") player.storage.cehuimrfz = 0;
					player.storage.cehuimrfz = player.countCards("h");
				},
			},
		},
	},
});

translate({
	char_4079_haini: "海霓",
	jingchaomrfz: "静潮",
	jingchaomrfz_info: "当你受到伤害后，你可以弃置两张不同颜色的牌，并回复等量体力，若弃置的牌类别均不同，你将手牌补至5张且此技能本回合失效。",
	cehuimrfz: "测绘",
	cehuimrfz_info: "一名角色的结束阶段，若你的手牌数与本回合开始时你的手牌数不一样，你可以用本回合因弃置而进入弃牌堆的牌与一名其他角色拼点，若你赢，你展示牌堆顶3张牌并使用之。",
});

characterTitle("char_4079_haini", "<font color=#00868B>山静水流开画景</font>");

characterIntro("char_4079_haini", "海霓，本名卢契拉，阿戈尔人，隶属技术院设施管理所，于穹顶系统担任穹顶管理员与洋流测绘员。阿戈尔与陆地建立联系后，卢契拉出于个人兴趣，以个人名义与罗德岛达成合作，不定期前来进行文化交流。<br>现以“海霓”为代号，登记为罗德岛合作干员。");

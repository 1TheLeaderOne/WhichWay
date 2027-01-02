import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_164_nightm", { pack: "epicSJZX", sex: "female", group: "weimrfz", hp: 3, skills: ["biaolimrfz", "ymkongwomrfz"] });

//lib.card 全局常驻，换局不重建；而 set 子技能同时挂 enterGame 与首回合 phaseBefore，
//一局内就会跑两次以上 ⇒ 原写法会把上一层包装记成「原始实现」并不断叠加。
//只安装一次，包装体内部按 storage 动态判断，装一次即可覆盖所有角色。
let taoPatched = false;

function patchTaoCard() {
	if (taoPatched) return;
	taoPatched = true;
	const enable = lib.card.tao.enable;
	const selectTarget = lib.card.tao.selectTarget;
	const filterTarget = lib.card.tao.filterTarget;

	const isBiaoliRed = function (card, player) {
		if (!card.storage || !card.storage.biaolimrfz) return false;
		return (card.storage.biaolimrfz_mode || player.storage.biaolimrfz) == "red";
	};
	lib.card.tao.enable = function (card, player) {
		if (isBiaoliRed(card, player) && player.isPhaseUsing()) {
			return true;
		}
		return enable(card, player);
	};
	lib.card.tao.selectTarget = function () {
		let player = _status.event.player;
		let hasRedBiaoli = player.getCards("h").some(card => isBiaoliRed(card, player));
		if ((player.storage.biaolimrfz == "red" || hasRedBiaoli) && player.isPhaseUsing()) {
			return [1, 1];
		}
		return selectTarget;
	};
	lib.card.tao.filterTarget = function (card, player, target) {
		if (isBiaoliRed(card, player) && player.isPhaseUsing()) {
			return target.hp < target.maxHp;
		}
		return filterTarget(card, player, target);
	};
}

skill({
	biaolimrfz: {
		mod: {
			aiOrder(player, card, num) {
				if (get.itemtype(card) == "card" && card.storage && card.storage.biaolimrfz == true) return num + 1;
			},
			cardname(card, player, name) {
				if (card.storage && card.storage.biaolimrfz == true) {
					let mode = card.storage.biaolimrfz_mode || player.storage.biaolimrfz;
					return mode == "red" ? "tao" : "sha";
				}
			},
			targetInRange(card, player, target) {
				if (card.storage && card.storage.biaolimrfz == true && get.name(card) == "sha" && target.hp >= player.hp) return true;
			},
		},
		audio: ["编入队伍","任命队长"],
		forced: true,
		trigger: { player: "phaseUseBegin" },
		async content(event, trigger, player) {
			const result = await player.draw(3).forResult();
			let cards = result.cards;
			if (!cards) return;
			let red = 0;
			for (let i of cards) {
				if (get.color(i) == "red") red++;
			}
			const mode = red > 1 ? "red" : "black";
			for (let i of cards) {
				i.storage.biaolimrfz = true;
				i.storage.biaolimrfz_mode = mode;
				i.addGaintag("biaolimrfz");
			}
			player.storage.biaolimrfz = mode;
		},
		group: ["biaolimrfz_nocount", "biaolimrfz_set"],
		subSkill: {
			set: {
				charlotte: true,
				silent: true,
				unique: true,
				trigger: {
					global: "phaseBefore",
					player: "enterGame",
				},
				filter(event, player) {
					return event.name != "phase" || game.phaseNumber == 0;
				},
				async content(event, trigger, player) {
					patchTaoCard();
				},
			},
			nocount: {
				silent: true,
				trigger: { player: "useCard2" },
				filter(event, player) {
					if (!event.card) return false;
					if (event.card.storage.biaolimrfz != true || get.name(event.card) != "sha") return false;
					for (let i of event.targets) {
						if (player.hp <= i.hp) return true;
					}
					return false;
				},
				async content(event, trigger, player) {
					if (trigger.addCount !== false) {
						trigger.addCount = false;
						trigger.player.getStat().card.sha--;
					}
				},
			},
		},
	},
	ymkongwomrfz: {
		audio: ["作战中1","作战中2"],
		direct: true,
		trigger: { player: "phaseDrawEnd" },
		filter(event, player) {
			return player.countCards("he") > 0;
		},
		async content(event, trigger, player) {
			const { bool } = await player
				.chooseToDiscard()
				.set("position", "he")
				.set("prompt", "【控我】:你可以弃置一张牌，然后观看牌堆顶两张牌，并以任意顺序将其置于牌堆顶或牌堆底")
				.set("ai", function (card) {
					let player = _status.event.player;
					if (player.skipList.includes("phaseUse")) return 0;
					if (card.storage.biaolimrfz == true) return 10 - get.value(card);
					return 6 - get.value(card);
				})
				.forResult();
			if (!bool) return;
			//@ts-ignore
			player.logSkill("ymkongwomrfz");
			let cards = get.cards(2);
			game.cardsGotoOrdering(cards);
			const { moved } = await player
				.chooseToMove()
				.set("list", [["牌堆顶", cards], ["牌堆底"]])
				.set("prompt", "点击将牌移动到牌堆顶或牌堆底")
				.set("processAI", function (list) {
					let cards = list[0][1],
						player = _status.event.player;
					let top:any[] = [];
					let bottom;
					cards.sort(function (a, b) {
						let a_value = get.color(a, player) == "red" ? 3 : 5,
							b_value = get.color(b, player) == "red" ? 3 : 5,
							hp = player.hp;
						if (hp < 3) {
							if (get.color(a, player) == "red") a_value + 3;
							if (get.color(b, player) == "red") b_value + 3;
						}
						return b_value - a_value;
					});
					while (cards.length) {
						let value = 0;
						if (player.hp < 3) {
							if (get.color(cards[0], player) == "red") value++;
						} else if (get.color(cards[0], player) == "black") value++;
						if (value <= 0) break;
						top.unshift(cards.shift());
					}
					bottom = cards;
					return [top, bottom];
				})
				.forResult();
			if (!moved) return;
			let top = moved[0];
			let bottom = moved[1];
			top.reverse();
			for (let i = 0; i < top.length; i++) {
				ui.cardPile.insertBefore(top[i], ui.cardPile.firstChild);
			}
			for (let i = 0; i < bottom.length; i++) {
				ui.cardPile.appendChild(bottom[i]);
			}
			game.addCardKnower(top, [player]);
			game.addCardKnower(bottom, [player]);
			player.popup(get.cnNumber(top.length) + "上" + get.cnNumber(bottom.length) + "下");
			game.log(player, "将" + get.cnNumber(top.length) + "张牌置于牌堆顶");
			game.updateRoundNumber();
			let { promise, resolve } = Promise.withResolvers();
			setTimeout(() => {
				resolve(true);
			}, 500);
			await promise;
		},
	},
});

translate({
	char_164_nightm: "夜魔",
	biaolimrfz: "表里",
	biaolimrfz_info: "锁定技，出牌阶段开始时，你摸三张牌，若这些牌中[红/黑]色的牌的数量不少于2，则你因此技能而获得的牌视为[【桃】（可以于出牌阶段对任意角色使用）/【杀】（对体力值不小于你的角色无距离限制且不计入使用次数）]。",
	ymkongwomrfz: "控我",
	ymkongwomrfz_info: "摸牌阶段结束时，你可以弃置一张牌，然后观看牌堆顶两张牌，并以任意的顺序将其置于牌堆顶或牌堆底。",
});

characterTitle("char_164_nightm", "<font color=#efd02a>双生花</font>");

characterIntro("char_164_nightm", "夜魔，维多利亚公民，登记姓名为瑞贝尔·帕斯贝莱蒂·葛罗莉亚，于罗德岛正式任职前为高校学生，进修课程：进阶医疗法术与心理学干预。在医疗法术和破坏性法术领域均展现出较强的控制力。现于罗德岛某调理机构中担任职员。<br>备注：该干员适用于特殊监护管理办法，协议已由监护者莱娜签字确认，现已生效。");

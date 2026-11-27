import { game, get, ui } from "noname";
import { register } from "../hooks.ts";

/* ================================ 公共工具 ================================ */

/**
 * 「有牌区域」的数量：手牌区、装备区、判定区中当前放有牌的区域数。
 *
 * 官方定义的「区域」只有手牌区、装备区、判定区（hej）；引擎里的特殊区（`s`）是为了
 * 代码实现而加入的，不属于牌面所说的区域，不能计入 X。
 *
 * 〖淑仪〗的 X 取的是**放有牌**的区域数，所以必须在失去手牌之后计算：手牌被打空时
 * 手牌区不再计入，X 会随之变小（这是牌面「你有牌区域的数量」的字面含义）。
 */
const cardAreaCount = (player: Player): number => ["h", "e", "j"].filter(position => player.countCards(position) > 0).length;

/** 一组牌的点数之和（A=1，J/Q/K=11/12/13；没有点数的牌按 0 计） */
const sumNumber = (cards: Card[]): number => cards.reduce((total, card) => total + (get.number(card) || 0), 0);

/* ================================== 武将 ================================== */

register("char_4245_alga", {
	character: {
		sex: "female",
		hp: 4,
		group: "wumrfz",
		pack: "epicSJZX",
		skills: ["shuyimrfz", "bangxuanmrfz"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "奥尔佳",
	title: "鞭及骑者",
	intro:
		"经乌萨斯中央执行委员会决议，奥尔佳·达尼洛夫娜·特里波列娃在受到豁免之后，进入外交部任职，后经由乌萨斯学生自治团成员们推荐，来到罗德岛，代表圣骏堡方面开展与罗德岛的联络沟通工作。",
	skillInfo: {
		shuyimrfz: {
			skillName: "淑仪",
			info: "锁定技，当你失去手牌时，若你的手牌数少于X，你将手牌数补至X张牌。（X=你有牌区域的数量）",
			skill: {
				audio: ["编入队伍","行动出发"],
				locked: true,
				forced: true,
				trigger: { player: "loseAfter" },
				filter(event, player) {
					//loseAfter 的触发事件就是 lose 事件本身，hs 即本次失去的手牌
					if (!event.hs || !event.hs.length) return false;
					return player.countCards("h") < cardAreaCount(player);
				},
				async content(event, trigger, player) {
					const num = cardAreaCount(player) - player.countCards("h");
					if (num > 0) await player.draw(num);
				},
			},
		},
		bangxuanmrfz: {
			skillName: "邦旋",
			info: "出牌阶段限一次，你可以与一名其他角色展示至少一张牌，若其展示牌的点数之和不小于你，其将展示的所有牌当【过河拆桥】使用，反之你选择一项：<br>1.将其展示的所有牌当无势力限制的【远交近攻】使用;<br>2.将你展示的所有牌置于牌堆顶并视为使用一张【兵临城下】;<br>背水：弃置你手牌中当前无法使用的牌。",
			skill: {
				audio: ["作战中2", "作战中4"],
				enable: "phaseUse",
				derivation: ["yuanjiao", "binglinchengxiax"],
				usable: 1,
				filter(event, player) {
					//必须与 filterTarget 一致：没有可展示手牌的其他角色时，选不出目标只会把玩家卡在死局里
					return player.countCards("h") > 0 && game.hasPlayer(current => current !== player && current.countCards("h") > 0);
				},
				filterCard: () => true,
				selectCard: [1, Infinity],
				allowChooseAll: true,
				filterTarget(card, player, target) {
					return target !== player && target.countCards("h") > 0;
				},
				selectTarget: 1,
				prompt: "【邦旋】：请选择展示牌的角色和你即将展示的牌",
				check() {
					//亮出的牌越多点数和越高；即使输给对手，你展示的牌也不会被用掉，所以AI全亮
					return 1;
				},
				lose: false,
				delay: false,
				async content(event, trigger, player) {
					const { targets, cards: own } = event;
					const target = targets[0];

					//其展示至少一张手牌：点数和能压过你时亮到够用，压不过就只亮一张少亏
					const need = sumNumber(own);
					const canReach = sumNumber(target.getCards("h")) >= need;
					const result = await target
						.chooseCard({
							position: "h",
							forced: true,
							selectCard: [1, Infinity],
							prompt: "邦旋：选择至少一张手牌展示",
							ai(card) {
								if (!canReach) return ui.selected.cards.length ? 0 : 1;
								if (sumNumber(ui.selected.cards) >= need) return 0;
								return get.number(card) * 9 - get.value(card);
							},
						})
						.forResult();
					const theirCards = (result.bool && result.cards) || [];

					player.logSkill("bangxuanmrfz", target);
					if (own.length) player.showCards(own, `${get.translation(player)}发动了【邦旋】，展示了${get.cnNumber(own.length)}张牌，点数之和为${sumNumber(own)}`);
					if (theirCards.length) target.showCards(theirCards, `${get.translation(target)}展示了${get.cnNumber(theirCards.length)}张牌，点数之和为${sumNumber(theirCards)}`);

					const ownSum = sumNumber(own);
					const theirSum = sumNumber(theirCards);
					if (theirSum >= ownSum) {
						//其展示牌的点数之和不小于你：双方展示的所有牌都当【过河拆桥】使用
						const all = own.concat(theirCards);
						await target
							.chooseUseTarget({
								card: get.autoViewAs({ name: "guohe" }, all),
								cards: all,
								forced: true,
								prompt: `邦旋：你展示牌的点数之和（${theirSum}）不小于其（${ownSum}），将双方展示的所有牌当【过河拆桥】使用`,
							})
							.forResult();
						return;
					}

					//反之你选择一项；背水为额外选项，依次执行选项一与选项二后弃置无法使用的手牌
					const controls = ["选项一", "选项二", "背水"];
					const choiceList = [
						`将其展示的${get.cnNumber(theirCards.length)}张牌当无势力限制的【远交近攻】使用`,
						`将你展示的${get.cnNumber(own.length)}张牌置于牌堆顶，并视为使用一张【兵临城下】`,
						"背水：依次执行选项一与选项二，然后弃置你手牌中当前无法使用的牌",
					];
					const unusable = player.getCards("h", card => !player.hasUseTarget(card));
					const { control } = await player
						.chooseControl({
							controls,
							choiceList,
							prompt: `邦旋：你展示牌的点数之和（${ownSum}）大于其（${theirSum}），请选择一项`,
							choice: (() => {
								//AI：已展示的牌少、且背水要弃的牌不多时两项全做；否则只做选项一
								if (own.length <= 2 && unusable.length <= 1) return 2;
								return 0;
							})(),
						})
						.forResult();

					const useYuanjiao = async () => {
						await player
							.chooseUseTarget({
								card: get.autoViewAs({ name: "yuanjiao" }, theirCards),
								cards: theirCards,
								forced: true,
								//【远交近攻】原本要求「与你势力不同的其他角色」，无势力限制 ⇒ 只排除自己
								filterTarget: (card, player, target) => target !== player,
								prompt: "邦旋：将其展示的牌当【远交近攻】使用（无势力限制）",
							})
							.forResult();
					};
					const useBinglin = async () => {
						//置于牌堆顶：lose 的 insert_card 路径（content.ts 的 lose content）会先把 cards 反转，
						//再逐张插到牌堆最上方，两者相抵，直接按原顺序传入才是「第一张展示牌在最上面」
						if (own.length) await player.lose({ cards: own.slice(), position: ui.cardPile, insert_card: true });
						await player
							.chooseUseTarget({
								card: get.autoViewAs({ name: "binglinchengxiax" }),
								forced: true,
								prompt: "邦旋：视为使用一张【兵临城下】",
							})
							.forResult();
					};

					if (control === "选项一") {
						await useYuanjiao();
					} else if (control === "选项二") {
						await useBinglin();
					} else {
						await useYuanjiao();
						await useBinglin();
						const discardList = unusable.filterInD("h");
						if (discardList.length) await player.discard({ cards: discardList });
					}
				},
				ai: {
					order: 5,
					result: { player: 1 },
				},
			},
		},
	},
});

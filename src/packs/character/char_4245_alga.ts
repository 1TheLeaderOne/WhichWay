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
const cardAreaCount = (player: Player): number => Math.max(1,["h", "e", "j"].filter(position => player.countCards(position) > 0).length);

/** 一组牌的点数之和（A=1，J/Q/K=11/12/13；没有点数的牌按 0 计） */
const sumNumber = (cards: Card[]): number => cards.reduce((total, card) => total + (get.cardNumber(card) || 0), 0);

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
			info: "锁定技，当你失去手牌时，若你的手牌数少于X，你将手牌数补至X张牌。（X=你有牌区域的数量，X至少为1）",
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
				check(card) {
					//AI：最多亮 2 张、点数和到 13 就收手；输掉时双方展示的牌都会被当过河拆桥用掉，全亮会亏
					const selected = ui.selected.cards;
					if (selected.length >= 2 || sumNumber(selected) >= 13) return 0;
					return (get.cardNumber(card) || 0) * 3 - get.value(card);
				},
				lose: false,
				delay: false,
				async content(event, trigger, player) {
					const { targets, cards: own } = event;
					const target = targets[0];

					//其展示至少一张手牌。
					//⚠️ AI 只能用合法情报：自己的手牌（精确）、对方的手牌数（公开）、
					//以及对方手牌中“已知情”的牌（明置 / 展示过 / 被查看，统一用 card.isKnownBy 判断）。
					//对方刚选好、尚未展示的牌（own）不能读——那等于透视。
					const knownOppCards = player.getCards("h", card => card.isKnownBy(target));
					const unknownOppCount = Math.max(0, player.countCards("h") - knownOppCards.length);
					//先验：对方通常亮 1~2 张；已知牌优先按“会被亮出”计，未知牌按平均 6.5 点估
					const knownReveal = knownOppCards.slice(0, 2);
					const estimatedOppSum = sumNumber(knownReveal) + Math.min(unknownOppCount, Math.max(0, 2 - knownReveal.length)) * 6.5;
					//收益推算：赢下时能把双方展示牌当过河拆桥（弃对方一张、并让对方摸不到【远交近攻】的三张），
					//输掉时对方通常会选【远交近攻】（摸三张）。这份“赢/输差”记为 winBonus；
					//亮出的牌在结算中会被用掉，所以每张都要按 get.value 计成本（输时若走兵临城下则未必亏，故权重折到 0.6）。
					const winBonus = 14;
					const winRate = (sum: number) => 1 / (1 + Math.exp(-(sum - estimatedOppSum) / 5));
					const scoreOf = (card: Card) => (get.cardNumber(card) || 0)- get.value(card) * 0.8;
					//把手牌按“点数高、价值低”排序，枚举亮 1~4 张时的期望收益，取最高的张数
					const sortedHand = target.getCards("h").slice().sort((a, b) => scoreOf(b) - scoreOf(a));
					let bestCount = 1;
					let bestExpected = -Infinity;
					let sum = 0;
					let cost = 0;
					for (let i = 0; i < Math.min(sortedHand.length, 4); i++) {
						sum += (get.cardNumber(sortedHand[i]) || 0);
						cost += get.value(sortedHand[i]);
						const expected = winRate(sum) * winBonus - cost * 0.6;
						if (expected > bestExpected) {
							bestExpected = expected;
							bestCount = i + 1;
						}
					}
					const result = await target
						.chooseCard({
							position: "h",
							forced: true,
							selectCard: [1, Infinity],
							prompt: "邦旋：选择至少一张手牌展示",
							ai(card) {
								if (ui.selected.cards.length >= bestCount) return 0;
								return 100 + scoreOf(card);
							},
						})
							.forResult();
					const theirCards = (result.bool && result.cards) || [];

					player.logSkill("bangxuanmrfz", target);
					if (own.length) await player.showCards(own, `${get.translation(player)}发动了【邦旋】，展示了${get.cnNumber(own.length)}张牌，点数之和为${sumNumber(own)}`);
					if (theirCards.length) await target.showCards(theirCards, `${get.translation(target)}展示了${get.cnNumber(theirCards.length)}张牌，点数之和为${sumNumber(theirCards)}`);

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
						`选项一:将其展示的${get.cnNumber(theirCards.length)}张牌当无势力限制的【远交近攻】使用`,
						`选项二:将你展示的${get.cnNumber(own.length)}张牌置于牌堆顶，并视为使用一张【兵临城下】`,
						"背水：先弃置你手牌中当前无法使用的牌，然后按你选择的顺序执行选项一与选项二",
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
							displayIndex:false,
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
						//再逐张插到牌堆最上方，两者相抵，直接按原顺序传入才是「第一张展示牌在最上面」；
						//背水会先弃置无法使用的牌，其中可能包含已展示的牌，这里只处理仍在手牌里的
						const toTop = own.filterInD("h");
						if (toTop.length) await player.lose({ cards: toTop.slice(), position: ui.cardPile, insert_card: true });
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
						//背水：先执行背水效果（弃置当前无法使用的手牌），再按玩家选择的顺序执行选项一与选项二
						const discardList = player.getCards("h", card => !player.hasUseTarget(card));
						if (discardList.length) await player.discard({ cards: discardList });
						const order = await player
							.chooseControl({
								controls: ["先执行选项一", "先执行选项二"],
								prompt: "背水：选择两项的执行顺序",
								choice: 0,
							})
							.forResult();
						if (order.control === "先执行选项二") {
							await useBinglin();
							await useYuanjiao();
						} else {
							await useYuanjiao();
							await useBinglin();
						}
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

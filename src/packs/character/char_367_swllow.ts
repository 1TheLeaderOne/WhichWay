import { _status, game, get, ui,lib } from "noname";
import { register } from "../hooks.ts";

/* ================================ 公共工具 ================================ */

/**
 * 〖回流〗要移动的实体牌：本次【杀】的实体牌 + 响应它的实体牌。
 *
 * 响应结果**不在** `useCard` 事件本身：引擎按目标为每张牌创建子事件（`name` = 牌名、
 * `type` = "card"），响应记录的 `responded`（`responded.cards` 为实体响应牌）挂在该子事件上；
 * 八卦阵这类技能虚拟出的【闪】没有实体牌。只取当前仍在弃牌堆里的牌，避免把已被其他
 * 技能挪走的牌又塞回牌堆。
 */
const reflowCards = (event: GameEvent): Card[] => {
	const cards: Card[] = [];
	const add = (list?: Card[]) => {
		for (const card of list || []) {
			if (card && !cards.includes(card) && get.position(card) === "d") cards.push(card);
		}
	};
	add(event.cards);
	//响应结果不在 useCard 事件本身（useCard.responded 恒为 undefined），
	//而在它按目标创建的**卡牌子事件**上（name = 牌名、type = "card"、responded 为 chooseToUse 的 result）；
	//多目标【杀】会对每个目标各建一个子事件，因此要合并全部子事件的响应牌。
	const addResponded = (responded: any) => {
		if (responded && typeof responded === "object") add(responded.cards);
	};
	addResponded((event as any).responded);
	for (const child of (event as any).childEvents || []) {
		if (child && child.type === "card") addResponded(child.responded);
	}
	return cards;
};

/* ================================== 武将 ================================== */

register("char_367_swllow", {
	character: {
		sex: "female",
		hp: 4,
		group: "luomrfz",
		pack: "epicSJZX",
		skills: ["huiliumrfz", "feiyumrfz"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "灰喉",
	title: "一箭穿喉",
	intro: "干员灰喉，虽然取得这个代号时日尚短，但她加入罗德岛的时间远比她成为干员的时间要长得多。双亲曾是矿石病相关的研究者，游走各地，其母在失踪前将灰喉委托给了罗德岛。现通过考核后成为罗德岛行动队成员。",
	skillInfo: {
		huiliumrfz: {
			skillName: "回流",
			info: "当你使用的【杀】结算完毕后，你可以将此牌和响应此牌的所有牌以任意顺序置于牌堆顶或牌堆底，然后你展示牌堆底三张牌，获得其中红色的牌，若你因此获得了伤害类牌，此技能本阶段失效。",
			skill: {
				audio: ["作战中1", "作战中2"],
				trigger: { player: "useCardAfter" },
				filter(event, player) {
					if (event.card?.name !== "sha") return false;
					return reflowCards(event).length > 0;
				},
				async content(event, trigger, player) {
					const cards = reflowCards(trigger);
					if (!cards.length) return;
					//每张牌分别选择置于牌堆顶或牌堆底（两栏拖动，同观星）
					const result = await player
						.chooseToMove({
							allowChooseAll: true,
							forced: true,
							list: [["牌堆顶", cards], ["牌堆底"]],
							prompt: "回流：点击或拖动，将牌分别置于牌堆顶或牌堆底",
						})
						.set("processAI", (list: any) => {
							const rest = (list[0][1] || []).slice() as Card[];
							const top: Card[] = [];
							rest.sort((a, b) => get.value(b, player) - get.value(a, player));
							while (rest.length && get.value(rest[0], player) > 6) top.push(rest.shift()!);
							return [top, rest];
						})
						.forResult();
					const top = ((result.moved?.[0] || []) as Card[]).slice();
					const bottom = ((result.moved?.[1] || []) as Card[]).slice();
					if (!top.length && !bottom.length) return;
					//与观星同款：先反转，再逐张插到牌堆顶；其余 appendChild 到牌堆底
					top.reverse();
					await game.cardsGotoPile(top.concat(bottom), ["reflow_top", top] as any, (evt: any, card: Card) => (evt.reflow_top.includes(card) ? ui.cardPile.firstChild : null));
					game.addCardKnower(top, [player]);
					game.addCardKnower(bottom, [player]);
					game.log(player, "将", top.concat(bottom), "置于牌堆顶或牌堆底");
					//然后展示牌堆底三张，获得其中的红色牌；其余按原顺序留在牌堆底
					const bottom3 = get.bottomCards(3, true) as Card[];
					if (bottom3.length) await player.showCards(bottom3, "回流：展示牌堆底三张牌");
					const reds = bottom3.filter(card => get.color(card) === "red");
					if (reds.length){
						await player.gain({ cards: reds, animate: "gain2" });
						if(reds.some(card=>get.tag(card,"damage")>0)){
							player.popup("杯具");
							player.disableSkill("huiliumrfz",["huiliumrfz"]);
							const curPhase = get.currentPhase();
							player.markSkill("huiliumrfz",{
								name:"回流",
								content:`·回流${curPhase ? get.translation(curPhase) : "本阶段"}失效`,
							})
							player.when({global:lib.phaseName.map(i=>`${i}End`)})
								.then(async (event,trigger,player)=>{
									player.enableSkill("huiliumrfz");
									player.unmarkSkill("huiliumrfz");
								})
						}
					}
				},
			},
		},
		feiyumrfz: {
			skillName: "飞羽",
			info: "结束阶段，你可以视为对你攻击范围内的角色使用一张【兵临城下】。",
			skill: {
				audio: ["作战中3", "作战中4"],
				trigger: { player: "phaseJieshuBegin" },
				filter(event, player) {
					const card = get.autoViewAs({ name: "binglinchengxiax" });
					return game.hasPlayer(target => target !== player && target.isIn() && player.inRange(target) && player.canUse(card, target));
				},
				async content(event, trigger, player) {
					const binglin = get.autoViewAs({ name: "binglinchengxiax" });
					//本体【兵临城下】：展示牌堆顶4张，其中的【杀】对目标使用
					await player
						.chooseUseTarget({
							card: binglin,
							filterTarget: (card, player, target) => target !== player && target.isIn() && player.inRange(target) && player.canUse(binglin, target),
							prompt: "飞羽：视为对你攻击范围内的角色使用【兵临城下】",
						})
						.forResult();
				},
			},
		},
	},
});

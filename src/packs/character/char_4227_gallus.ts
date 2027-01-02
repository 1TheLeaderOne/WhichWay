import { character, characterIntro, characterTitle, skill, translate } from "../hooks.ts";
import { get, game, lib, ui, _status } from "noname";

const CHARNAME = "char_4227_gallus";

character(CHARNAME, {
	group: "luomrfz",
	sex: "female",
	skills: ["jibaomrfz"],
	hp: 4,
	pack: "mediocreSJZX",
});

characterTitle(CHARNAME, "<font color = #2463d0>电流相生</font>");

characterIntro(CHARNAME, "自称“GALLUS²”的特异存在，其主体为金属与玻璃构成的小屋，由爪状的金属足支撑，小屋背侧及足后侧缀有少量生物质羽毛。发现于泽尔格勒的石棺核心，经确认为石棺产出的特殊生命形态，携带着万余年前的完整记忆，其中大部分与凯尔希有关。从泽尔格勒撤离后跟随凯尔希回到罗德岛，作为历史顾问、生物学顾问，以及外勤干员协助工作。");

// lib.commonArea.set(ORB,{
//     translate:"充能球区",
//     areaStatusName:ORB,
//     fromName:`from${ORB}`,
//     toName:`to${ORB}`,
//     addHandeler(event:GameEvent, trigger:GameEvent, player:Player) {
//         const { cards } = event;
//         (_status[ORB] as Array<any>).addArray(cards.filter(card=>{
//             return !card.willBeDestroyed(ORB,null,event.relatedEvent);
//         }));
//         if((_status[ORB] as Array<any>).length>3){
//             const cards2 = (_status[ORB] as Array<any>).splice(0,(_status[ORB] as Array<any>).length - 3);

//         }
//     },
// })

translate({
	char_4227_gallus: "GALLUS²",

	jibaomrfz: "鸡煲",
	jibaomrfz_info: `锁定技，当你的牌因使用而进入弃牌堆后，你将此牌置入“${get.poptip("sjzx_orbArea")}”。
    <br><b>基本牌</b><br>
    <font color = red>激发：造成一点伤害</font><br>
    <font color = #e40fcf>被动：造成一点伤害</font><br>

    <b>锦囊牌</b><br>
    <font color = red>激发：获得两点护甲（下一轮开始时失去之）</font><br>
    <font color = #e40fcf>被动：获得一点护甲（下一轮开始时失去之）</font><br>

    <b>装备牌</b><br><font color = red>激发：摸四张牌</font><br>
    <font color = #e40fcf>被动：摸两张牌</font>`,
});

skill({
	jibaomrfz: {
		audio: ["作战中1", "作战中2", "作战中3", "作战中4"],
		trigger: {
			global: "cardsDiscardAfter",
		},
		forced: true,
		filter(event, player, name, target) {
			return game
				.getGlobalHistory("cardMove", evt => {
					if (evt.name !== "cardsDiscard") {
						return false;
					}
					const evtx = evt.getParent()!;
					if (evtx.name !== "orderingDiscard") {
						return false;
					}
					const evt2 = evtx.relatedEvent || evtx.getParent();
					if (evt2.name != "useCard" || evt2?.player !== player) {
						return false;
					}
					return evt.getd?.()?.length > 0;
				})
				.includes(event);
		},
		mark: true,
		markimage: "extension/WhichWay/image/skill/orb.webp",
		intro: {
			name: "充能球区",
			mark(dialog, storage: Array<Card>, player) {
				if (storage.length < 1) {
					dialog.addText("无");
					return;
				}
				dialog.addText("充能球区");
				dialog.addAuto(storage);

                const num = player.storage[`jibaomrfz_hujia`];
                if(typeof num === "number" && num>0){
                    dialog.addText(`·临时护甲：${num}`);
                }
			},
		},
		init(player, skill) {
			player.storage[skill] = [];
			player.storage[`${skill}_hujia`] = 0;
		},
		onremove(player, skill) {
			const cards = player.storage[skill];
			if (cards && cards.length) {
				player.loseToDiscardpile({ cards });
			}
			delete player.storage[`jibaomrfz_hujia`];
		},
		async content(event, trigger, player) {
			const cards = trigger.cards.filter(card => get.position(card, true) === "d");
			if (!cards.length) return;
			// 真正将牌从弃牌堆移入特殊区，避免同一张牌同时留在弃牌堆与充能球区
			_status.discarded?.removeArray?.(cards);
			await game.cardsGotoSpecial(cards, false);
			(player.storage.jibaomrfz as Card[]).addArray(cards);

			const orbs = player.storage.jibaomrfz as Card[];
			if (orbs.length > 3) {
				const cards2 = orbs.slice(0, orbs.length - 3);
				for (let card of cards2) {
					(player.storage.jibaomrfz as Card[]).remove(card);
					await player.loseToDiscardpile({ cards: [card] });
					await orb(card, player, "jifa");
				}
			}
		},
		group: ["jibaomrfz_round","jibaomrfz_hujiaCount"],
		subSkill: {
            hujiaCount:{
                silent:true,
                charlotte:true,
                trigger:{
                    player:"damageEnd"
                },
                filter(event, player, name, target) {
                    const num = player.storage[`jibaomrfz_hujia`];
                    return typeof num === "number" && num>0 && event.hujia;
                },
                async content(event,trigger,player){
                    player.storage[`jibaomrfz_hujia`] -= trigger.hujia;
                },
            },
			round: {
				audio: "jibaomrfz",
				forced: true,
				trigger: {
					global: "roundStart",
				},
				filter(event, player, name, target) {
					return (player.storage.jibaomrfz as Card[]).length > 0;
				},
				async content(event, trigger, player) {
					//删除获得护甲
					const hujiaCount:number = (player.storage[`jibaomrfz_hujia`] || 0);
					if (hujiaCount>0 && player.hujia > 0) {
						player.changeHujia(-hujiaCount, "lose");
					}
					player.storage[`jibaomrfz_hujia`] = 0;
					//被动
					for (let card of player.storage.jibaomrfz) {
						await orb(card, player, "beidong");
					}
				},
			},
		},
	},
});

async function orb(card: Card, player: Player, type: "jifa" | "beidong") {
	if (!["trick", "basic", "equip"].includes(get.type(card))) return;
	if (get.type(card) === "basic") {
		const result = await player
			.chooseTarget({
				prompt: `【充能球】:你可以对一名角色造成${type === "jifa" ? 1 : 1}点伤害`,
				ai(target) {
					return get.attitude2(target) < 0 ? 1 : -1;
				},
			})
			.forResult();
		if (result?.targets) {
			result.targets[0].damage({
				num: type === "jifa" ? 1 : 1,
				source: player,
			});
		}
	} else if (get.type(card) === "equip") {
		player.draw({
			num: type === "jifa" ? 4 : 2,
		});
	} else {
		const num = type === "jifa" ? 2 : 1;
		player.changeHujia(num, "gain");
		player.storage[`jibaomrfz_hujia`] += num;
	}
}

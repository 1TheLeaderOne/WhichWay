import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { handRule } from "../../tips/rules.ts";
import { whichWayTips } from "../../tips/index.ts";
import { isLocalPlayer, recording } from "../../achievement/runtime.ts";
import { isUnlocked } from "../../achievement/storage.ts";
import { unlockAchievement } from "../../achievement/unlock.ts";

character("char_4098_vvana", { pack: "legendSJZX", sex: "female", group: "laimrfz", hp: 4, skills: ["zhanjumrfz", "zhuhuomrfz", "yunjiaomrfz"] });

/** 本局最近一次「使用牌」的牌（〖韵脚〗的触发条件与手牌提示共用这一口径） */
const lastUsedCard = (player: Player): VCard | undefined => {
	const history = player.getAllHistory("useCard");
	return history[history.length - 1]?.card;
};

/**
 * 手牌提示：出牌阶段内，与「本局上一张使用的牌」押韵的手牌（打出去即可重置〖韵脚〗）。
 *
 * ⚠ 判定依赖的都不是手牌本身（上一张牌、是否出牌阶段），手牌差集算不出来 —— 必须由〖韵脚〗的
 * `refresh` 子技能在状态变化处调 `whichWayTips.refreshHand()` 重算，否则提示只会停在「这张牌刚
 * 摸到手时」的结果上（多半是空）。
 *
 * ⚠ 比的是**牌名**：`get.translation(card)` 对实体牌会拼上「【♠7】」，末音节于是变成「】」，
 * `get.is.yayun` 会恒为 false（这张规则之前就是这么完全没生效的）。
 */
handRule({
	id: "yunjiaomrfz_tips",
	playerFilter(player) {
		return player.hasSkill("yunjiaomrfz");
	},
	filter(card, player) {
		if (!player.isPhaseUsing()) return false;
		const last = lastUsedCard(player);
		if (!last) return false;
		return get.is.yayun(get.translation(last.name), get.translation(card.name));
	},
	text: () => "押韵",
});

skill({
	zhanjumrfz: {
		audio: ["部署1", "作战中4"],
		trigger: {
			global: "dying",
		},
		filter: function (event, player) {
			if (!game.checkMod({ name: "tao", isCard: true }, player, event.player, "unchanged", "cardSavable", player)) return false;
			return player.countCards("h") > 0 && event.player.hp <= 0;
		},
		check: function (event, player) {
			if (get.attitude(player, event.player) < 0) return false;
			return player.countCards("h") + event.player.hp > 0;
		},
		prompt: function (event, player) {
			return "【盏菊】:你可以将所有手牌当作【桃】对" + get.translation(event.player) + "使用";
		},
		async content(event, trigger, player) {
			const cards = player.getCards("h");
			trigger.player.storage.zhanjumrfz = true;
			player.useCard({ card: get.autoViewAs({ name: "tao" }), cards, targets: [trigger.player] });
		},
		group: "zhanjumrfz_recast",
		subSkill: {
			recast: {
				silent: true,
				forced: true,
				lastDo: true,
				trigger: { global: "dyingAfter" },
				filter: function (event, player) {
					return event.player.storage.zhanjumrfz && event.player.isAlive() && event.player.hp > 0;
				},
				async content(event, trigger, player) {
					delete trigger.player.storage.zhanjumrfz;
					if (player.countCards("hej") == 0) event.finish();
					else {
						const result = await player
							.chooseCard({ prompt: "【盏菊】:你可以重铸一张你区域内的牌", position: "hej" })
							.set("ai", card => 8 - get.value(card))
							.forResult();

						if (result.cards) {
							player.recast(result.cards);

							player.logSkill("zhanjumrfz");
						}
					}
				},
			},
		},
	},
	zhuhuomrfz: {
		audio: ["选中干员1", "选中干员2", "编入队伍", "3星结束行动"],
		enable: "phaseUse",
		usable: 1,
		filterCard: function (card, player) {
			return player.canRecast(card);
		},
		selectCard: 1,
		filter: function (event, player) {
			return player.countCards("he") > 0;
		},
		position: "he",
		discard: false,
		lose: false,
		check: function (card) {
			return 8 - get.value(card);
		},
		async content(event, trigger, player) {
			player.recast(event.cards);
		},
		group: "zhuhuomrfz_draw",
		ai: {
			order: 13,
			result: {
				player: 1,
			},
		},
		subSkill: {
			reget: {
				silent: true,
				forced: true,
				popup: false,
				lastDo: true,
				charlotte: true,
				mark: true,
				intro: {
					content(storage, player, skill) {
						return `·本阶段结束后获得【烛火】<br><i>何必在意韵脚，思想才能织就诗行。</i>`;
					},
				},
				trigger: {
					global: ["phaseZhunbeiAfter", "phaseJudgeAfter", "phaseUseAfter", "phaseDiscardAfter", "phaseJieshuAfter"],
				},
				async content(event, trigger, player) {
					player.addSkill("zhuhuomrfz");
					player.removeSkill("zhuhuomrfz_reget");
				},
			},
			draw: {
				direct: true,
				trigger: { player: "loseAfter" },
				filter: function (event, player) {
					if (!event.cards) return false;
					const evt = event.getParent(2);
					return evt && evt.name == "recast";
				},
				async content(event, trigger, player) {
					let num = 0;
					for (let card of trigger.cards) {
						num += get.cardNameLength(card);
					}

					if(num<1) return;

					const { index } = await player
						.chooseControl({
							controls: ["摸牌", "发牌", "cancel2"],
							choiceList: [`摸牌：你摸${get.cnNumber(Math.min(5, num))}张牌并失去此技能直到本阶段结束`, `发牌：令至多${get.cnNumber(num)}名角色摸一张牌`],
							displayIndex:false,
							ai(event, player) {
								const count = game.countPlayer(current => {
									return current !== player && get.attitude(current, player) > 2;
								});
								if (num === 1) return 0;
								if (count - num < 0) return 1;
								return 0;
							},
						})
						.forResult();

					if (typeof index !== "number" || (index !== 0 && index !== 1)) return;

					if (index === 0) {
						await player.draw(Math.min(5, num));
						player.addSkill("zhuhuomrfz_reget");
						player.removeSkill("zhuhuomrfz");
					} else if (index === 1) {
						const { targets } = await player
							.chooseTarget({
								prompt: `【烛火】：令至多${get.cnNumber(num)}名角色摸一张牌`,
								selectTarget: [1, num],
							})
							.forResult();
						if (!targets) return;
						await game.asyncDraw(targets);
					}
					player.logSkill("zhuhuomrfz");
				},
				ai: {
					expose: 0.1,
				},
			},
		},
	},
	yunjiaomrfz: {
		//提示的判定条件（上一张牌 / 是否出牌阶段）不随手牌增删而变，由这个子技能在变化处重算
		group: "yunjiaomrfz_refresh",
		subSkill: {
			refresh: {
				charlotte: true,
				forced: true,
				popup: false,
				trigger: { player: ["useCardAfter", "phaseUseBegin", "phaseDiscardBegin"], global: "phaseBefore" },
				async content(event, trigger, player) {
					whichWayTips.refreshHand(player);
				},
			},
		},
		mod: {
			aiOrder: function (player, card, num) {
				if (typeof card == "object" && !get.tag(card, "norepeat")) {
					let history = player.getAllHistory("useCard");
					if (history.length > 0) {
						let cardx = history[history.length - 1].card;
						if (get.is.yayun(get.translation(cardx.name), get.translation(card.name))) return num + 20;
					}
				}
			},
		},
		mark: true,
		intro: {
			content: function (event, player) {
				const last = lastUsedCard(player);
				if (!last) return "没有使用过牌";
				return "你上一张使用的牌是：" + get.translation(last.name) + "(" + get.pinyin(get.translation(last.name), undefined) + ")";
			},
		},
		audio: ["作战中1", "作战中2"],
		forced: true,
		trigger: { player: "useCard" },
		filter: function (event, player) {
			let history = player.getAllHistory("useCard"),
				index = history.indexOf(event);
			if (index < 1) return false;
			let evt = history[index - 1];
			return get.is.yayun(get.translation(event.card.name), get.translation(evt.card.name)) && player.isPhaseUsing();
		},
		async content(event, trigger, player) {
			player.refreshSkill();
		},
	},
});

translate({
	char_4098_vvana: "薇薇安娜",
	zhanjumrfz: "盏菊",
	zhanjumrfz_info: "当有角色处于濒死状态时，你可以将所有手牌当做【桃】对其使用，若其脱离濒死状态，你可以重铸你区域内的一张牌。",
	zhuhuomrfz: "烛火",
	zhuhuomrfz_info: "①出牌阶段限一次，你可以重铸一张牌。</br>②当你因重铸而失去牌后，你可以令:<br>1.至多X名角色摸一张牌;<br>2.你摸X（至多为5）张牌并失去此技能直到本阶段结束。<br>（X=此次失去牌的牌名字数之和）",
	yunjiaomrfz: "韵脚",
	yunjiaomrfz_info: "锁定技，出牌阶段，当你使用牌时，若此牌的牌名与你本局游戏使用的上一张牌的牌名押韵，你重置武将牌上的技能。",
});

characterTitle("char_4098_vvana", "<font color=#efd02a>金盏花</font>");

characterIntro("char_4098_vvana", "薇薇安娜·德罗斯特，莱塔尼亚施彤领选帝侯霍赫贝格家族后裔，前卡西米尔人气竞技骑士。经耀骑士临光举荐，在罗德岛登记为合作干员。</br>擅长使用光影类源石技艺，配以华丽的剑术技巧，能在战场上灵活御敌。驻留本舰期间将为罗德岛提供战术与外勤任务支援。");

addAchievement({
	id:"sonnet_vvana",
	name:"十四行诗",
	condition:"使用薇薇安娜，在一回合内使用的第四和第八张牌押同一韵。",
	relation:"char_4098_vvana",
	intro:"So long lives this, and this gives life to thee.",
	skill:{
		trigger:{
			player:"useCardAfter"
		},
		filter(event, player, name, indexedData) {
			//条件限定“一回合内”，必须用当前回合历史，不能拿整局累计的 getAllHistory
			let histories = player.getHistory("useCard");
			if(histories.length<8) return false;
			if(!recording() || !isLocalPlayer(player)) return false;
			if(player.name !== "char_4098_vvana" || isUnlocked("sonnet_vvana")) return false;
			const [fourth,eighth] = [histories[3].card,histories[7].card];
			if([fourth,eighth].some(i=>i===undefined)) return false;
			return get.is.yayun(get.translation(fourth.name),get.translation(eighth.name));
		},
		async content(event,trigger,player){
			unlockAchievement("sonnet_vvana");
		},
	},
})

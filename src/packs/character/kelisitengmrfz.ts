import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { recording, isLocalPlayer, inIdentityMode, isUnlocked, unlockAchievement, noteZhuAtGameStart, getZhuAtGameStart, isDead } from "../../achievement/helpers.ts";

character("kelisitengmrfz", { pack: "plotSJZX",
			sex: "female",
			group: "lymrfz",
			hp: 4,
			skills: ["xingtumrfz","poqiongmrfz"],
		});

skill({
	"xingtumrfz": {
			mark: true,
			intro: {
				// @ts-ignore
				content: function (event, player) {
					// @ts-ignore
					var list = ["手牌上限+1", "额定摸牌数+1", "使用【杀】的次数+1", "将手牌和体力值补至体力上限"];
					var show = {
						handlit: [],
						draw: [],
						sha: [],
						recover: [],
					};

					for (var i = 0; i < game.players.length; i++) {
						var player = game.players[i];
						if (!player.storage.xingtumrfz) continue;

						if (player.storage.xingtumrfz.includes("手牌上限+1")) {
							//@ts-ignore
							show.handlit.push(player);
						}
						if (player.storage.xingtumrfz.includes("额定摸牌数+1")) {
							//@ts-ignore
							show.draw.push(player);
						}
						if (player.storage.xingtumrfz.includes("使用【杀】的次数+1")) {
							//@ts-ignore
							show.sha.push(player);
						}
						if (player.storage.xingtumrfz.includes("将手牌和体力值补至体力上限")) {
							//@ts-ignore
							show.recover.push(player);
						}
					}
					return (
						"【星途】已选择选项的角色</br>手牌上限:" +
						get.translation(show.handlit) +
						"</br>额定摸牌:" +
						get.translation(show.draw) +
						"</br>使用【杀】:" +
						get.translation(show.sha) +
						"</br>补牌和体力:" +
						get.translation(show.recover)
					);
				},
			},
			audio: 2,
			enable: "phaseUse",
			usable: 1,
			// @ts-ignore
			filter: function (event, player) {
				return player.countCards("he") > 0;
			},
			selectTarget: [0, 2],
			// @ts-ignore
			filterTarget: function (card, player, target) {
				return target != player && target.countCards("he") > 0;
			},
			multitarget: true,
			multiline: true,
			// @ts-ignore
			async content(event, trigger, player) {
				//QQQ
				var cardx;
				const targets = event.targets.add(player);
				const cards = [];
				const recasters: Player[] = [];
				for (var i of targets) {
					const result = await i
						.chooseCard({ prompt: "【星途】:你可以重铸一张牌", position: "he", filterCard: lib.filter.cardRecastable })
						.set("ai", function (card) {
							return 8 - get.value(card);
						})
						.forResult();
					if (result.cards) {
						if (i != player) {
							cards.push(result.cards[0]);
						} else {
							cardx = result.cards[0];
						}
						recasters.push(i);
						await i.recast(result.cards);
					}
				}
				if (targets.length > 1 && cardx && cards.length > 0 && cards.filter(q => get.color(q) == get.color(cardx)).length >= cards.length / 2) {
					for (var targety of recasters) {
						var list = [],
							compare = ["手牌上限+1", "额定摸牌数+1", "使用【杀】的次数+1", "将手牌和体力值补至体力上限"];
						if (!targety.storage.xingtumrfz) targety.storage.xingtumrfz = [];
						// @ts-ignore
						for (var i of compare) {
							if (!targety.storage.xingtumrfz.includes(i)) {
								list.push(i);
							}
						}
						if (list.length) {
							const result1 = await targety.chooseControl({ controls: list })
								.set("prompt", "【星途】:请选择一项")
								.set("ai", () => {
									if (
										list.includes("将手牌和体力值补至体力上限") &&
										targety.getDamagedHp() * 2 + targety.getHandcardLimit() - targety.countCards("h") >= 5
									) {
										return "将手牌和体力值补至体力上限";
									}
									if (list.includes("额定摸牌数+1")) return "额定摸牌数+1";
									return ["手牌上限+1", "使用【杀】的次数+1"].randomGet();
								})
								.forResult();
							if (result1.control) {
								targety.storage.xingtumrfz.add(result1.control);
								game.log(targety, "选择了", result1.control);
								if (result1.control == "手牌上限+1") targety.addSkill("xingtumrfz_handlit");
								if (result1.control == "使用【杀】的次数+1") targety.addSkill("xingtumrfz_sha");
								if (result1.control == "额定摸牌数+1") targety.addSkill("xingtumrfz_draw");
								if (result1.control == "将手牌和体力值补至体力上限") {
									//@ts-ignore
									targety.drawTo(targety.maxHp);
									targety.recoverTo(targety.maxHp);
								}
							}
						}
					}
				}
			},
			subSkill: {
				handlit: {
					charlotte: true,
					mod: {
						// @ts-ignore
						maxHandcard: function (player, num) {
							return num + 1;
						},
					},
				},
				draw: {
					charlotte: true,
					forced: true,
					lastDo: true,
					trigger: { player: "phaseDrawBegin2" },
					content: function () {
						// @ts-ignore
						trigger.num++;
					},
				},
				sha: {
					charlotte: true,
					mod: {
						// @ts-ignore
						cardUsable: function (card, player, num) {
							if (card.name == "sha") return num + 1;
						},
					},
				},
			},
			ai: {
				order: 13,
				expose: 0.1,
				result: {
					player: 1,
					target: 1,
				},
			},
		},
	"poqiongmrfz": {
			audio: 2,
			derivation: ["xingyoumrfz", "jiexiangmrfz"],
			enable: "phaseUse",
			limited: true,
			skillAnimation: "epic",
			animationColor: "thunder",
			mark: true,
			intro: {
				content: "limited",
			},
			init: (player, skill) => (player.storage[skill] = false),
			// @ts-ignore
			filter: function (event, player) {
				return player.storage.poqiongmrfz == false;
			},
			async content(event, trigger, player) {
				let result;

				// step 0
				event.lose = 0;
				event.num = 0;
				event.showed = [];
				event.pd = [];
				player.storage.poqiongmrfz = true;

				// step 1 & 2 loop (original event.goto(1))
				while (event.num < 6) {
					// step 1
					result = await player
						.chooseCard({
							position: "he",
							filterCard: card => {
								return !event.showed.includes(card);
							},
						})
						.forResult();

					// step 2
					if (result.cards && result.cards.length) {
						const cards1 = game.cardsGotoOrdering(get.cards(1)).cards;
						const cards2 = result.cards[0];
						player.showCards(cards2, get.translation(player) + "展示的牌</br>点数为:" + cards2.number);
						player.showCards(cards1, "牌堆顶的牌</br>点数为:" + cards1[0].number);
						event.showed.push(cards2);
						event.pd.push(cards1[0]);

						if (cards1?.[0].number > cards2.number) {
							player.loseMaxHp();
							event.lose++;
							player.popup("失败：" + event.lose);
						}
						game.cardsDiscard(cards1);
					} else {
						const cards1 = game.cardsGotoOrdering(get.cards(1)).cards;
						player.showCards(cards1, "牌堆顶的牌</br>点数为:" + cards1[0].number);
						game.cardsDiscard(cards1);
						player.loseMaxHp();
						event.lose++;
					}
					event.num++;
				}

				// step 3
				if (event.lose < 3) {
					let num = Math.random();
					if (get.isLuckyStar(player)) num = 0.1;
					if (num < 0.2 && lib.config.FTLmrfz !== true) {
						ui.backgroundMusic.src = lib.assetURL + "extension/WhichWay/audio/BGM/fasterthanlight.mp3";
						//TODO: 成就（成就系统待实现）
					}
					player.removeSkill("xingtumrfz");
					player.addSkill("xingyoumrfz");
					player.addSkill("jiexiangmrfz");
					player.gainMaxHp(3);
					player.recoverTo(player.maxHp);
					await player.gain({ cards: event.pd, animate: "gain2" });
				} else {
					player.popup("失败");
				}
			},
			ai: {
				order: 12,
				result: {
					// @ts-ignore
					player: function (player, target, card) {
						var cards = player.getCards("he"),
							num = 0;
						for (var i = 0; i < cards.length; i++) {
							//@ts-ignore
							num += cards[i].number;
						}
						if (player.storage.xingtumrfz == undefined) return -1;
						if (player.storage.xingtumrfz.length < 3) return -1;
						return num - 42;
					},
				},
			},
		},
	"xingyoumrfz": {
			intro: {
				content: "[其他角色/你]计算与[你/其他角色]的距离+#",
			},
			audio: 2,
			enable: "phaseUse",
			// @ts-ignore
			filter: function (event, player) {
				return (
					player.countCards("he", function (card) {
						for (var i = 0; i < player.storage.xingyoumrfz.length; i++) {
							var storage = player.storage.xingyoumrfz[i];
							if (get.suit(card) == storage) return false;
						}
						return true;
					}) > 0
				);
			},
			selectCard: 1,
			filterCard: function (card) {
				var player = _status.event.player;
				for (var i = 0; i < player.storage.xingyoumrfz.length; i++) {
					var storage = player.storage.xingyoumrfz[i];
					if (get.suit(card) == storage) return false;
				}
				return true;
			},
			check: function (card) {
				return 8 - get.value(card);
			},
			init: (player, skill) => (player.storage[skill] = []),
			content: function () {
				// @ts-ignore
				player.recast(cards[0]);
				// @ts-ignore
				player.storage.xingyoumrfz.add(cards[0].suit);
			},
			group: ["xingyoumrfz_del", "xingyoumrfz_dis"],
			subSkill: {
				del: {
					charlotte: true,
					forced: true,
					silent: true,
					lastDo: true,
					trigger: { player: "phaseEnd" },
					async content(event, trigger, player) {
						player.storage.xingyoumrfz = [];
					},
				},
				dis: {
					charlotte: true,
					forced: true,
					trigger: { global: "roundStart" },
					async content(event, trigger, player) {
						player.addMark("xingyoumrfz_dis", 1, false);
						if (
							game.countPlayer(function (current) {
								return current != player && current.inRange(player);
							}) == 0
						) {
							player.loseMaxHp();
						}
					},
					mod: {
						// @ts-ignore
						globalTo: function (from, to, distance) {
							return (distance += to.countMark("xingyoumrfz_dis"));
						},
						// @ts-ignore
						globalFrom: function (from, to, distance) {
							return (distance += from.countMark("xingyoumrfz_dis"));
						},
					},
				},
			},
			ai: {
				order: 6,
			},
		},
	"jiexiangmrfz": {
			audio: 2,
			forced: true,
			trigger: { player: "die" },
			forceDie: true,
			async content(event, trigger, player) {
				let result;

				// step 0
				const targets = game.filterPlayer().remove(player);
				event.targets = targets;
				await player.draw(Math.max(event.targets.length + 1, player.recastCount()));

				// step 1 & 2 loop (original event.goto(1))
				while (event.targets.length) {
					const num = player.countCards("he") - event.targets.length;
					result = await player
						.chooseCard({ prompt: "【揭相】:请选择至少一张牌将其分配给" + get.translation(event.targets[0]), selectCard: [1, num + 1], position: "he" })
						.set("forced", true)
						.forResult();

					if (result.cards && result.cards.length) {
						const target = event.targets[0];
						await target.gain({ cards: result.cards, animate: "gain2" });
					}
					event.targets.shift();
				}

				// step 3
				for (const current of game.players) {
					if (current !== player) {
						current.gainMaxHp();
						current.recover();
					}
				}

				if (
					game.hasPlayer(current => {
						return current !== player && current.name === "baocunzhemrfz";
					})
				) {
					const audio = new Audio("extension/WhichWay/audio/CN/caidankelisitengmrfz.mp3");
					//跟随本体「游戏音量」（volumn_audio 取值 0~8）
					audio.volume = lib.config.volumn_audio / 8;
					audio.play();
				}
			},
		},
});

translate({
	"kelisitengmrfz": "克丽斯腾",
	"xingtumrfz": "星途",
	"xingtumrfz_info": "出牌阶段限一次，你可以与至多两名其他角色各重铸一张牌，然后若有至少一半（向上取整）的角色与你重铸的牌颜色相同且你至少选择了一名其他角色，则你们各选择一项（所有角色整局游戏中每项只能选择一次）：1.手牌上限+1；2.摸牌阶段摸牌数+1；3.使用【杀】的次数+1；4.将体力和手牌补至体力上限。",
	"poqiongmrfz": "破穹",
	"poqiongmrfz_info": "限定技，出牌阶段，你可以展示自己未以此法展示过的牌和弃置并展示牌堆顶的一张牌，若你展示的牌的点数更小，则你失去一点体力上限，你循环6次这个流程，若你展示的牌的点数大的次数多于牌堆展示牌的次数，你获得所有以此法展示的牌、增加3点体力上限、失去【星途】、获得【揭相】和【星游】。",
	"poqiongmrfz_append": "<span style=\"font-family: yuanli\">\"如若此后百年千年，来人漫步于繁星身侧，人们便要称颂她的名。\"</span>",
	"xingyoumrfz": "星游",
	"xingyoumrfz_info": "①锁定技，每轮开始时，[其他角色/你]计算与[你/其他角色]的距离+1，若你不在任何一个其他角色的攻击范围内，你失去一点体力上限。②出牌阶段每种花色的牌限一次，你可以重铸一张牌。",
	"jiexiangmrfz": "揭相",
	"jiexiangmrfz_info": "锁定技，当你死亡后，你摸X张牌并将你的牌依次分配给其他角色（每名角色至少分配一张牌），然后全场体力上限+1并回复一点体力。（X=你本局游戏因重铸获得的牌，X至少为存活角色数）",
});

characterTitle("kelisitengmrfz", "<font color=#DC143C>先驱者</font>");

characterIntro("kelisitengmrfz", "摘自PRTS的梗概</br>克里斯滕·莱特，莱茵生命总辖构件科主任兼联合创始人，特里蒙理工大学高能物理博士，出身于著名的莱特家族。塞雷娅称呼其为“总辖”。</br>与塞雷娅是大学同学，又是最要好的朋友，心有灵犀，互相认为对方是唯一理解自己的人。两人一拍即合，一同创建了莱茵生命。但在炎魔事件后，克丽斯腾被塞雷娅指出其行为越过了她的底线，导致塞雷娅与克丽斯腾决裂，离开莱茵生命。</br>359号基地事件期间，斐尔迪南企图架空克丽斯腾的权力，但在塞雷娅与克丽斯腾的磋商下，斐尔迪南的图谋最终失败。");

// ———— 光荣之路成就 ————
addAchievement({
	id: "FTLmrfz",
	name: "FasterThanLight",
	image: "ext:WhichWay/image/gloryroad/FTL_mrfz.png",
	intro: "<b><i>‘无需先祖预示，吾辈自会探索深空’</i></b>",
	hidden: true,
	relation: "kelisitengmrfz",
	order: 0,
	skill: {
		trigger: { player: "poqiongmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player)) return false;
			if (player.name !== "kelisitengmrfz" || isUnlocked("FTLmrfz")) return false;
			if (event.player !== player) return false;
			//【破穹】content 开头就把 lose 置 0；读不到数字说明这次结算没跑完，不能算「失败不足三次」
			return typeof event.lose === "number" && event.lose < 3;
		},
		async content(event, trigger, player) {
			const roll = get.isLuckyStar(player) ? 0.1 : Math.random();
			if (roll < 0.2) unlockAchievement("FTLmrfz");
		},
	},
});

addAchievement({
	id: "zongxiazhiyuanmrfz",
	name: "总辖之愿",
	image: "ext:WhichWay/image/gloryroad/zongxiazhiyuan_mrfz.png",
	condition: "使用克丽斯腾作为主公开局，在自己死亡的情况下获得胜利",
	intro: "晚安，克里斯滕。",
	relation: "kelisitengmrfz",
	order: 14,
	skill: {
		trigger: { global: "gameStart" },
		filter(event: any, player: any) {
			if (!recording() || !inIdentityMode()) return false;
			if (isUnlocked("zongxiazhiyuanmrfz")) return false;
			return player.identity === "zhu";
		},
		async content(event, trigger, player) {
			noteZhuAtGameStart(player);
		},
	},
	check(result: any) {
		const me = game.me;
		return result === true && me.name === "kelisitengmrfz" && isDead(me) && getZhuAtGameStart() === me;
	},
});

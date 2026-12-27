import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { recording, isLocalPlayer, isUnlocked, unlockAchievement } from "../../achievement/helpers.ts";

character("char_1016_agoat2", { pack: "legendSJZX", sex: "female", group: "laimrfz", hp: 3, skills: ["lvmengmrfz", "rechenmrfz"] });

skill({
	lvmengmrfz: {
		init: function (player) {
			player.storage.lvmengmrfz = {
				beifeng: [],
				zhongzi: [],
				pimao: [],
			};
		},
		mark: true,
		intro: {
			content: function (event, player) {
				let storage = player.storage.lvmengmrfz;
				let str = "北风：" + (storage["beifeng"].length > 0 ? get.translation(storage["beifeng"]) : "无") + "</br>种子：" + (storage["zhongzi"].length > 0 ? get.translation(storage["zhongzi"]) : "无") + "</br>皮毛：" + (storage["pimao"].length > 0 ? get.translation(storage["pimao"]) : "无");
				return str;
			},
		},
		audio: ["作战中1","作战中2","作战中3","作战中4"],
		forced: true,
		trigger: { global: "roundStart" },
		async content(event, trigger, player) {
			if (!player.storage.lvmengmrfz)
				player.storage.lvmengmrfz = {
					beifeng: [],
					zhongzi: [],
					pimao: [],
				};
			const list = [
				["未分配牌的类型（对话框较长，请下滑操作）", [["basic", "trick", "equip"], "vcard"]],
				["北风（从牌堆中获得一张你手牌中没有的花色）", []],
				["种子（此牌结算完毕后你可以将其交给一名其他角色）", []],
				["皮毛（不可被其他角色响应）", []],
			];
			const next = player.chooseToMove();
			next.set("prompt", "【旅梦】：请分配牌的类型");
			next.set("forced", true);
			next.set("list", list);
			next.set("filterMove", function (from, to, moved) {
				if (typeof to == "number") {
					if (to == 0) return true;
				}
				return true;
			});
			next.set("processAI", function () {
				let player = _status.event.player;
				let moved:any[] = [[], [], [], []];
				let hasFriend = function (player) {
					return game.hasPlayer(current => {
						return get.attitude(player, current) > 2 && current != player;
					});
				};
				if (!hasFriend(player)) {
					moved[1].addArray(["equip"]);

					if (Math.random() < 0.5) moved[1].addArray(["trick"]);
					else moved[3].addArray(["trick"]);

					moved[3].addArray(["basic"]);
				} else {
					moved[1].addArray(["equip"]);
					if (Math.random() < 0.5) {
						moved[2].addArray(["trick"]);

						moved[3].addArray(["basic"]);
					} else {
						moved[2].addArray(["trick", "basic"]);
					}
				}
				//console.log(moved);
				return moved;
			});

			const result = await next.forResult();
			if (result.bool) {
				game.broadcastAll(
					function (moved, player) {
						let transform = function (input) {
							return input.map(item => {
								if (item.length === 0) {
									return item;
								} else if (typeof item[0] === "string") {
									return item;
								} else {
									return item.map(subItem => subItem[2]);
								}
							});
						};
						moved = moved.slice(1);
						moved = transform(moved);
						player.storage.lvmengmrfz = {
							beifeng: [],
							zhongzi: [],
							pimao: [],
						};
						//console.log(moved);
						let keys = Object.keys(player.storage.lvmengmrfz);
						for (let i = 0; i < moved.length; i++) {
							for (let j = 0; j < moved[i].length; j++) {
								player.storage.lvmengmrfz[keys[i]].add(moved[i][j]);
							}
						}
					},
					result.moved,
					player
				);
			}
		},
		group: ["lvmengmrfz_beifeng", "lvmengmrfz_zhongzi", "lvmengmrfz_pimao", "lvmengmrfz_tag"],
		subSkill: {
			// 标签
			tag: {
				silent: true,
				charlotte: true,
				trigger: { player: ["gainEnd", "lvmengmrfzAfter"] },
				filter(event, player) {
					return player.storage.lvmengmrfz;
				},
				async content(event, trigger, player) {
					const storage = player.storage.lvmengmrfz,
						cards = trigger.name == "gain" ? trigger.cards : player.getCards("h");
					if (trigger.name == "lvmengmrfz") {
						for (let i of ["beifeng_lvmengmrfz", "zhongzi_lvmengmrfz", "pimao_lvmengmrfz"]) {
							player.removeGaintag(i);
						}
					}
					for (let key in storage) {
						for (let i of cards) {
							if (storage[key].includes(get.type2(i))) i.addGaintag(key + "_lvmengmrfz");
						}
					}
				},
			},
			//北风
			beifeng: {
				direct: true,
				usable: 4,
				trigger: { player: "useCardAfter" },
				filter: function (event, player) {
					let type = player.storage.lvmengmrfz["beifeng"],
						tmp_bool = false;
					if (!type || !event.card) return false;
					for (let i = 0; i < type.length; i++) {
						if (get.type(event.card, "trick") == type[i]) {
							tmp_bool = true;
							break;
						}
					}
					let cards = player.getCards("h"),
						list:any[] = [];
					for (let i of cards) {
						list.add(get.suit(i, player));
					}
					return list.length < 4 && tmp_bool;
				},
				async content(event, trigger, player) {
					let cards = player.getCards("h"),
						list:any[] = [];
					for (let i of cards) {
						list.add(get.suit(i, player));
					}
					let result = lib.suit.filter(item => !list.includes(item));
					let card = get.cardPile2(card => {
						for (let i = 0; i < result.length; i++) {
							return get.suit(card) == result[i];
						}
					});
					if (card) player.gain({ cards: [card], animate: "gain2" });
					if (!trigger.audioed) {
						trigger.audioed = true;

						player.logSkill("lvmengmrfz");
					}
				},
			},
			//种子
			zhongzi: {
				direct: true,
				trigger: { player: "useCardAfter" },
				filter: function (event, player) {
					let type = player.storage.lvmengmrfz["zhongzi"],
						tmp_bool = false;
					if (!type || !event.card) return false;
					for (let i = 0; i < type.length; i++) {
						if (get.type(event.card, "trick") == type[i]) {
							tmp_bool = true;
							break;
						}
					}
					return event.cards.filterInD().length > 0 && tmp_bool;
				},
				async content(event, trigger, player) {
					const result = await player
						.chooseTarget({
							prompt: "【旅梦】:将" + get.translation(trigger.cards) + "交给一名其他角色",
							filterTarget: function (card, player, target) {
								return target != player;
							},
						})
						.set("ai", function (target) {
							if (target.hasJudge("lebu")) return 0;
							let att = get.attitude(_status.event.player, target);
							if (att < 3) return 0;
							if (target.hasSkillTag("nogain")) att /= 10;
							if (target.hasSha() && _status.event.sha) {
								att /= 5;
							}
							if (event.wuxie && target.needsToDiscard(1)) {
								att /= 5;
							}
							return att / (1 + get.distance(player, target, "absolute"));
						})
						.set("sha", trigger.cards[0].name == "sha")
						.set("wuxie", trigger.cards[0].name == "wuxie")
						.forResult();

					if (result.targets) {
						player.line(result.targets[0]);
						if (!trigger.audioed) {
							trigger.audioed = true;

							player.logSkill("lvmengmrfz");
						}
						result.targets[0].gain({ cards: trigger.cards.filterInD(), animate: "gain2" });
					}
				},
			},
			//皮毛
			pimao: {
				direct: true,
				trigger: { player: "useCard" },
				filter: function (event, player) {
					let type = player.storage.lvmengmrfz["pimao"],
						tmp_bool = false;
					if (!type || !event.card) return false;
					for (let i = 0; i < type.length; i++) {
						if (get.type(event.card, "trick") == type[i]) {
							tmp_bool = true;
							break;
						}
					}
					return tmp_bool;
				},
				async content(event, trigger, player) {
					if (!trigger.audioed) {
						trigger.audioed = true;

						player.logSkill("lvmengmrfz");
					}

					trigger.directHit.addArray(
						game.filterPlayer(function (current) {
							return current != player;
						})
					);
				},
			},
		},
		ai: {
			threaten: 1.6,
		},
	},
	rechenmrfz: {
		mark: true,
		intro: {
			content: function (event, player) {
				let evt = player.getLastUsed();
				if (!player.isPhaseUsing()) return "不是你的出牌阶段";
				if (!evt || !evt.card) return "本回合你未使用过牌";
				return "上一张你使用的牌的花色是：" + get.translation(get.suit(evt.card));
			},
		},
		audio: ["选中干员1","选中干员2"],
		trigger: { player: "useCard" },
		forced: true,
		firstDo: true,
		filter: function (event, player) {
			let evt = player.getLastUsed(1);

			if (event.getParent("phaseUse")!.player != player) return false;
			return evt && evt.card && get.suit(event.card) == get.suit(evt.card) && !event.audioed;
		},
		async content(event, trigger, player) {
			trigger.audioed = true;
		},
		mod: {
			aiOrder: function (player, card, num) {
				if (typeof card == "object" && player.isPhaseUsing()) {
					let evt = player.getLastUsed();
					if (evt && evt.card && get.suit(evt.card) && get.suit(evt.card) == get.suit(card)) {
						return num + 10;
					}
				}
			},
			cardUsable: function (card, player) {
				let evt = player.getLastUsed();
				if (evt && evt.card && get.suit(card) == get.suit(evt.card)) return Infinity;
			},
			targetInRange: function (card:Card, player, target, now) {
				let evt = player.getLastUsed();
				if (evt && evt.card && get.suit(card) == get.suit(evt.card)) return true;
			},
		},
		group: ["rechenmrfz_syn"],
		subSkill: {
			syn: {
				silent: true,
				charlotte: true,
				direct: true,
				trigger: { player: "useCardEnd" },
				filter: function (event, player) {
					return event.getParent("phaseUse")!.player === player;
				},
				async content(event, trigger, player) {
					player.addTip("rechenmrfz_tip", `热忱 ${get.translation(get.suit(trigger.card))}`, "phaseUseEnd");
				},
			},
		},
	},
});

translate({
	char_1016_agoat2: "纯烬艾雅法拉",
	char_1016_agoat2_prefix: "纯烬",
	lvmengmrfz: "旅梦",
	lvmengmrfz_info: "锁定技，每轮开始时，你可以将基本牌、锦囊牌和装备牌分配给对应的标签；你使用对应标签的牌获得对应标签的效果。</br>北风：每回合限四次，从牌堆中获得一张你手牌中没有的花色</br>种子：此牌结算完毕后你可以将其交给一名其他角色</br>皮毛：不可被其他角色响应",
	rechenmrfz: "热忱",
	rechenmrfz_info: "锁定技，出牌阶段，当你使用的牌和你本回合上一张使用的牌的花色相同，则此牌无次数且无距离限制。",
});

characterTitle("char_1016_agoat2", "<font color=#DC143C>登山者</font>");

characterIntro("char_1016_agoat2", "艾雅法拉，火山学家，天灾信使。近年参与拍摄多部火山纪录片，并参与撰写出版火山相关书籍。现于罗德岛继续接受治疗，并视需求参与包括天灾研究在内的多项活动。");

// ———— 光荣之路成就 ————
addAchievement({
	id: "yesezhongdediyibumrfz",
	name: "夜色中的第一步",
	image: "ext:WhichWay/image/gloryroad/yesezhongdediyibu.png",
	condition: "使用纯烬艾雅法拉在一回合内使用至少八张牌。",
	intro: ["地幔缓慢移动，岩石与大地彼端的岩石碰撞，","它们相隔数百公里，却有着同一种炽热的生命。","经过漫长的黑暗，它们迎来辉煌的一瞬。 "],
	relation: "char_1016_agoat2",
	order: 21,
	skill: {
		trigger: { player: "phaseEnd" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player)) return false;
			if (player.name !== "char_1016_agoat2" || isUnlocked("yesezhongdediyibumrfz")) return false;
			if (event.player !== player) return false;
			return player.getHistory("useCard").length >= 8;
		},
		async content(event, trigger, player) {
			unlockAchievement("yesezhongdediyibumrfz");
		},
	},
});

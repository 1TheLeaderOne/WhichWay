import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

/** 〖迷踪〗的 cardname 重入保护：filterCard 会再次触发 cardname，未加锁会无限递归 */
let mizongCardnameChecking = false;

character("char_469_indigo", { pack: "rareSJZX", sex: "female", group: "yimrfz", hp: 3, skills: ["fumumrfz", "rouguangmrfz", "mizongmrfz"] });

skill({
	fumumrfz: {
		audio: ["部署2","选中干员2"],
		trigger: {
			player: "useCard",
			target: "useCardToTargeted",
		},
		filter(event, player) {
			if (event.name !== "useCard" && event.player == player) return false;

			return get.isView(event.card);
		},
		forced: true,
		async content(event, trigger, player) {
			if (trigger.name == "useCard") {
				trigger.directHit.addArray(
					game.filterPlayer(function (current) {
						return current != player;
					})
				);
			} else {
				trigger.getParent()!.excluded.add(player);
			}
		},
		ai: {
			directHit_ai: true,
			skillTagFilter: function (player, tag, arg) {
				return get.isView(arg.card);
			},
			effect: {
				target: function (card, player, target, current) {
					if (!card.isCard) return "zeroplayertarget";
				},
			},
		},
	},
	rouguangmrfz: {
		init(player, skill) {
			player.storage[skill] = {
				x: 0,
				type: [],
			};
		},
		onremove: true,
		mark: true,
		intro: {
			content(event, player) {
				let storage = player.storage.rouguangmrfz;
				return `·额定摸牌数和手牌上限+${storage["x"]}<br>·本轮已使用的类型:${get.translation(storage["type"])}`;
			},
		},
		audio: ["作战中2","作战中3"],
		trigger: {
			global: "roundStart",
			player: "useCardAfter",
		},
		silent: true,
		forced: true,
		filter(event, player) {
			let storage = player.storage.rouguangmrfz;
			if (event.name === "useCard") return !storage["type"].includes(get.type2(event.card));
			else return true;
		},

		async content(event, trigger, player) {
			if (trigger.name === "useCard") {
				player.storage.rouguangmrfz["type"].push(get.type2(trigger.card));
			} else {
				let storage = player.storage.rouguangmrfz;
				if (game.roundNumber > 1 && storage["x"] < 3 && storage["type"].length === 3) {
					player.storage.rouguangmrfz["x"]++;

					player.logSkill("rouguangmrfz");
				}
				player.storage.rouguangmrfz["type"] = [];
			}
		},
		group: "rouguangmrfz_eff",
		subSkill: {
			eff: {
				mod: {
					maxHandcard: function (player, num) {
						return (num += player.storage.rouguangmrfz["x"]);
					},
				},
				audio: "rouguangmrfz",
				forced: true,
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed && player.storage.rouguangmrfz["x"] > 0;
				},

				async content(event, trigger, player) {
					trigger.num += player.storage.rouguangmrfz["x"];
				},
			},
		},
	},
	mizongmrfz: {
		audio: ["作战中1","作战中4"],
		enable: "phaseUse",
		usable: 1,

		filter(event, player) {
			return true;
		},

		async content(event, trigger, player) {
			let targets = game.players.slice().filter(i => player.inRange(i) || player == i);
			let names = targets.map(i => i.name);
			let { moved } = await player
				.chooseToMove()
				.set("prompt", `【迷踪】:请为${get.cnNumber(targets.length, true)}名角色分配效果`)
				.set("list", [[`你攻击范围内的角色`, [names, "character"]], [`直到该角色的出牌阶段<font color = red>开始时</font>，所有当前时机<font color = red>可以使用</font>的牌随机视为当前时机<font color = red>不可使用</font>的牌`], [`直到该角色的出牌阶段<font color = red>结束时</font>，所有当前时机<font color = red>不可以使用</font>的牌随机视为当前时机<font color = red>可使用</font>的牌`]])
				.set("processAI", list => {
					let moved:any[] = [[], [], []],
						player = get.player(),
						targets = list[0][1][0].map(i => _status.event.chars.find(t => t.name === i));
					let func = function (to) {
						//沿座位逆序回查直到玩家：中途出现非友方角色即为「非友方序列」。
						//previous 必须在循环里前进，否则原写法会永远停在同一个上家上死循环；
						//走回 to 说明永远碰不到玩家（例如玩家有 undist），同样退出。
						let previous = to.getPrevious();
						while (previous && previous !== player && previous !== to) {
							if (get.attitude(player, previous) <= 2) return false;
							previous = previous.getPrevious();
						}
						return previous === player;
					};
					for (let target of targets) {
						if (target === player) moved[2].push(target);
						else if (get.attitude(target, player) < 2) moved[1].push(target);
						else if (func(target)) moved[2].push(target);
					}
					return moved;
				})
				.set("chars", targets)
				.forResult();
			if (!moved) return;

			let findPlayer = function (name, targets) {
				if (typeof name === "string") return targets.find(t => t.name === name);
				return name;
			};
			moved = [moved[0], moved[1].map(i => findPlayer(i, targets)), moved[2].map(i => findPlayer(i, targets))];

			for (let i of moved[1]) {
				i.addTempSkill("mizongmrfz_eff", { player: "phaseUseBegin" });
				i.storage.mizongmrfz_eff = true;
			}
			for (let i of moved[2]) {
				i.addTempSkill("mizongmrfz_eff", { player: "phaseUseEnd" });
				i.storage.mizongmrfz_eff = false;
			}
		},
		subSkill: {
			eff: {
				init(player) {
					if (!player.storage.mizongmrfz_cardData) {
						player.storage.mizongmrfz_cardData = {};
					}
					lib.skill.mizongmrfz_eff.inpile = lib.inpile.filter(i => get.type(i) != "equip");
				},
				group: "mizongmrfz_cardData",
				charlotte: true,
				silent: true,
				onremove(player) {
					delete player.storage.mizongmrfz_cardData;
					delete player.storage.mizongmrfz_eff;
				},
				inpile: [],
				mod: {
					cardname(card, player, name) {
						//filterCard 内部会走 lib.filter.cardEnabled → checkMod(..., "cardEnabled")；
						//若场上存在在 cardEnabled 里读牌名的技能，就会再次进入本函数，
						//形成 cardname → filterCard → cardEnabled → cardname 的无限递归。
						//重入时只用于可行性判断，直接返回原始牌名即可。
						if (mizongCardnameChecking) return card.name;
						mizongCardnameChecking = true;
						try {
							const storage = player.storage.mizongmrfz_eff;
							const event = get.event();
							if (get.type(card) === "equip") return;

							if (event.name === "_wuxie") {
								if (card.name !== "wuxie" && storage === false) return "wuxie";
								if (card.name === "wuxie" && storage === true) {
									return lib.skill.mizongmrfz_eff.inpile.filter(i => i !== "wuxie").randomGet();
								}
							}

							if (!["chooseToUse", "chooseToRespond"].includes(event.name)) return;

							const canUse: any[] = [];
							const notUse: any[] = [];
							lib.skill.mizongmrfz_eff.inpile.forEach(i => {
								const autoViewCard = get.autoViewAs({ name: i });
								if (event.filterCard(autoViewCard, player, event)) {
									canUse.push(i);
								} else {
									notUse.push(i);
								}
							});

							const cardClone = game.createCard(card.name, card.suit, card.number, card.nature);
							Object.assign(cardClone, {
								_cardid: card.cardid,
								storage: card.storage,
								gaintag: card.gaintag,
							});

							const cardData = player.storage.mizongmrfz_cardData[card.cardid!];

							if ((!cardData || event.filterCard({ name: cardData }, player, event)) && storage === true && event.filterCard(cardClone, player, event)) {
								player.storage.mizongmrfz_cardData[card.cardid!] = notUse.randomGet();
							}

							if ((!cardData || !event.filterCard({ name: cardData }, player, event)) && storage === false && !event.filterCard(cardClone, player, event)) {
								player.storage.mizongmrfz_cardData[card.cardid!] = canUse.randomGet();
							}

							return player.storage.mizongmrfz_cardData[card.cardid!];
						} finally {
							mizongCardnameChecking = false;
						}
					},
				},
			},
			cardData: {
				charlotte: true,
				silent: true,
				trigger: {
					global: ["loseAfter", "gainAfter", "loseAsyncAfter", "_wuxieAfter"],
				},
				async content(event,trigger,player) {
					player.storage.mizongmrfz_cardData = {};
				},
			},
		},
		ai: {
			order: 13,
			result: {
				player: 1,
			},
		},
	},
});

translate({
	char_469_indigo: "深靛",
	fumumrfz: "缚目",
	fumumrfz_info: "锁定技，你使用的转化牌不可被响应；当你成为其他角色使用的转化牌或虚拟牌的目标时，取消之。",
	rouguangmrfz: "柔光",
	rouguangmrfz_info: "锁定技，你的手牌上限和额定摸牌数+X（至多为3）；每轮开始时，若你于上一轮使用过三种类型的牌，X+1。",
	mizongmrfz: "迷踪",
	mizongmrfz_info: "出牌阶段限一次，你可以令你攻击范围内的任意角色或你获得其中一个效果：<br>1.直到该角色的出牌阶段开始时，所有当前时机可以使用的牌随机视为当前时机不可使用的牌（装备牌除外）；<br>2.直到该角色的出牌阶段结束时，所有当前时机不可以使用的牌随机视为当前时机可使用的牌（装备牌除外）。",
});

characterTitle("char_469_indigo", "<font color=#00E68A>灯塔守卫者</font>");

characterIntro("char_469_indigo", "深靛，来自伊比利亚的流浪术师。曾经是一座海滨灯塔的见习看守人。在游历期间，与正执行外勤任务的蓝毒和格劳克斯相识。后经蓝毒介绍，入职罗德岛。");

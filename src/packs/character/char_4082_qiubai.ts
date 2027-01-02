import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

character("char_4082_qiubai", { pack: "legendSJZX", sex: "female", group: "yanmrfz", hp: 4, skills: ["ruximrfz", "wenxuemrfz"] });

skill({
	ruximrfz: {
		audio: ["作战中1","作战中2","作战中3","作战中4"],
		trigger: { player: "useCardToPlayered" },
		filter: function (event, player) {
			if (event.target == player) return false;
			if (event.getParent()?.triggeredTargets3?.length > 1) return false;
			return event.card.name == "sha";
		},
		check: function (event, player) {
			return get.attitude(player, event.target) < 2;
		},
		subfrequent: ["link"],
		async content(event, trigger, player) {
			let result;

			// step 0
			const next = player.judge({
				judge: card => {
					const suit = get.suit(card);
					if (suit === "spade") return -2;
					if (suit === "club") return -4;
					return 0;
				},
			});
			next.judge2 = result => {
				return result.bool === false;
			};
			result = await next.forResult();

			// step 1
			const target = trigger.target || trigger.targets?.[0];
			if (!target) return;
			if (result.color === "black") {
				target.link(true);
			}
			if (result.suit === "club") {
				player.addTempSkill("ruximrfz2", "phaseEnd");
				player.addMark("ruximrfz2", 1, false);
			}
		},
		group: "ruximrfz_link",
		subSkill: {
			link: {
				trigger: { player: "useCardToPlayer" },
				filter: function (event, player) {
					if (event.target == player) return false;
					if (event.targets.length > 1) return false;
					return event.target.isLinked() || event.target.countCards("j") > 0;
				},
				frequent: true,
				async content(event, trigger, player) {
					const target = trigger.targets[0];
					let result;

					// step 0
					if (target.countCards("hej") === 0) {
						await player.draw();
						return;
					}

					// step 1
					result = await player
						.chooseBool({
							prompt: get.prompt("ruximrfz"),
							prompt2: "【入隙】:是否摸一张牌</br>选择取消则为弃置" + get.translation(target) + "的区域内一张牌",
						})
						.set("ai", () => {
							const aiPlayer = _status.event.player;
							const att = get.attitude(aiPlayer, target);
							const num = Math.random();
							if (att > 2 && target.countCards("j") > 0) return false;
							return num > 0.5;
						})
						.forResult();

					// step 2
					if (result.bool) {
						await player.draw();
					} else {
						await player.discardPlayerCard({ target, position: "hej", forced: true });
						player.line(target);
					}
				},
			},
		},
	},
	wenxuemrfz: {
		audio: ["选中干员1","选中干员2","部署1","部署2"],
		trigger: { player: "useCard2" },
		filter: function (event, player) {
			if (event.card.name != "sha") return false;
			return game.hasPlayer(current => {
				return !event.targets.includes(current) && !!player.canUse(event.card, current) && player.inRange(current) && (current.isLinked() || current.countCards("j") > 0);
			});
		},
		direct: true,
		async content(event, trigger, player) {
			const result = await player
				.chooseTarget({
					selectTarget: [1, 2],
					prompt: get.prompt("wenxuemrfz"),
					prompt2: "为" + get.translation(trigger.card) + "增加至多两个目标",
					filterTarget: function (card, player, target) {
						return !_status.event.sourcex.includes(target) && player.inRange(target) && player.canUse(_status.event.card, target) && (target.isLinked() || target.countCards("j") > 0);
					},
				})
				.set("sourcex", trigger.targets)
				.set("ai", function (target) {
					let player = _status.event.player;
					return get.effect(target, _status.event.card, player, player);
				})
				.set("card", trigger.card)
				.setHiddenSkill(event.name)
				.forResult();
			if (result.targets) {
				for (let i = 0; i < result.targets.length; i++) {
					//@ts-ignore
					player.logSkill("wenxuemrfz", result.targets[i]);
					trigger.targets.push(result.targets[i]);
				}
			}
		},
		group: ["wenxuemrfz_sha", "wenxuemrfz_count", "wenxuemrfz_clear"],
		subSkill: {
			sha: {
				direct: true,
				trigger: { player: "useCardAfter" },
				filter: function (event, player) {
					if (event.card.name != "sha") return false;
					if (
						!game.hasPlayer(current => {
							return current != player && player.inRange(current) && !!player.canUse("sha", current);
						})
					)
						return false;
					let history = player.getHistory("useCard", function (evt) {
						return evt.card && evt.card.name == "sha" && !get.is.convertedCard(evt.card) && !get.is.virtualCard(evt.card);
					});
					return history.length % 2 == 0 && event.card && !get.is.convertedCard(event.card) && !get.is.virtualCard(event.card);
				},
				async content(event, trigger, player) {
					let result;

					// step 0
					const history = player.getHistory("useCard", evt => {
						return evt.card && evt.card.name === "sha" && !get.is.convertedCard(evt.card) && !get.is.virtualCard(evt.card);
					});
					event.num = history.length / 2;
					result = await player.chooseBool({ prompt: get.prompt("wenxuemrfz"), prompt2: "可以使用" + event.num + "张【杀】" }).forResult();

					// step 1 loop (original event.redo())
					if (result.bool) {
						while (event.num > 0) {
							const used = await player
								.chooseUseTarget({
									card: get.autoViewAs({ name: "sha", isCard: true }),
									prompt: "请选择【杀】的目标 (还可使用" + event.num + "张【杀】)",
									addCount: false,
								})
								.forResult();
							if (!used?.bool) break;
							event.num--;
							//@ts-ignore
							player.logSkill("wenxuemrfz");
						}
					}
				},
			},
			count: {
				silent: true,
				forced: true,
				charlotte: true,
				trigger: { player: "useCard" },
				filter: function (event, player) {
					if (player == _status.currentPhase) return false;
					return event.card.name == "sha";
				},
				async content(event, trigger, player) {
					player.addMark("wenxuemrfz_count", 1, false);
				},
			},
			clear: {
				silent: true,
				forced: true,
				charlotte: true,
				trigger: { player: "phaseEnd" },
				async content(event, trigger, player) {
					player.removeMark("wenxuemrfz_count", player.countMark("wenxuemrfz_count"), false);
				},
			},
		},
	},
	ruximrfz2: {
		charlotte: true,
		onremove: true,
		mod: {
			cardUsable: function (card, player, num) {
				if (card.name == "sha") return num + player.countMark("ruximrfz2");
			},
		},
	},
});

translate({
	char_4082_qiubai: "仇白",
	ruximrfz: "入隙",
	ruximrfz_info: "当你使用的【杀】指定其他角色为目标后，你可以进行一次判定，若判定结果为黑色，则你横置该角色，若结果为♣，你本回合使用【杀】的次数+1；当你对横置的角色或判定区有牌的角色使用牌且此牌目标不大于1时，你可以弃置其区域内一张牌或者摸一张牌。",
	wenxuemrfz: "问雪",
	wenxuemrfz_info: "当你使用【杀】选择目标后，你可以令至多2名被横置的角色或判定区内有牌的角色（目标必须合法）成为此【杀】的目标；同一回合，每当你对其他角色累计使用2的X倍张的非虚拟【杀】时，你可以视为使用X张【杀】（不计入次数限制）。",
});

characterTitle("char_4082_qiubai", "<font color=#1885f2>春江逢雪</font>");

characterIntro("char_4082_qiubai", "仇白，剑客，出生于炎国姜齐城附近的水寨，后因家庭变故离开故乡，常年行走于炎国各地，并无固定居所与工作。</br>经调查，仇白曾在不同事件中与多位干员有过接触，后接受罗德岛的合作邀请，为罗德岛在炎国境内的各项事务提供支持。");

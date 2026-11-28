import { game, get,lib } from "noname";
import { register } from "../hooks.ts";

/* ================================ 公共工具 ================================ */

/**
 * 全场其他角色是否都在你的攻击范围内（〖焱势〗的生效条件）。
 *
 * 这里用 `player.inRange`（攻击范围）而不是 `canUse` 的距离判定：牌面写的是「攻击范围内」，
 * 且该条件会随武器/坐骑变化，必须实时计算，不能缓存。
 */
const allInRange = (player: Player): boolean => game.players.every(current => current === player || current.isOut() || player.inRange(current));

/**
 * 本回合该技能已发动次数。
 *
 * 引擎在触发技结算**之前**就会把这次发动写入本回合的 `useSkill` 历史
 * （`createTrigger` 里先 `logSkill` 再执行 content，见 content.ts 的 createTrigger），
 * 因此 content 里读到的计数已经包含本次发动：> 1 才是「此前已发动过」。
 */
const usedThisTurn = (player: Player, skill: string): number => player.countHistory("useSkill", (event: { skill?: string }) => event.skill === skill);

/* ================================== 武将 ================================== */

register("char_4247_oxi", {
	character: {
		sex: "female",
		hp: 3,
		maxHp: 4,
		group: "wumrfz",
		pack: "legendSJZX",
		skills: ["oxiliaoyuanmrfz", "chouyanmrfz", "xifengmrfz"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "塔露拉",
	title: "余火守夜人",
	intro:
		"塔露拉，感染者反抗组织“整合运动”的创始者暨前领导人。曾带领整合运动多次与迫害感染者的乌萨斯帝国官方势力展开战斗。经历多年的发展与积累，整合运动吸纳了数量众多的感染者和普通民众，最终成为圣骏堡革命中的一支关键力量。革命结束后，塔露拉主动脱离了整合运动。现在干员陈的推荐下于罗德岛接受矿石病治疗。",
	skillInfo: {
		oxiliaoyuanmrfz: {
			skillName: "燎原",
			info: "每回合限X次，你可以将红色牌当火【杀】使用或打出，你以此法使用的火【杀】无距离次数限制。（X = 你已损失的体力值 + 1）",
			skill: {
				audio: ["作战中1", "作战中2"],
				enable: ["chooseToUse", "chooseToRespond"],
				//X 随已损失体力实时变化；usable 支持函数，引擎按本回合 get.skillCount 判定
				usable(skill, player) {
					return player.getDamagedHp() + 1;
				},
				filterCard(card) {
					return get.color(card) === "red";
				},
				position: "hes",
				selectCard: 1,
				//liaoyuan 标记：mod 只对「由燎原转化」的火【杀】放开距离与次数，不影响其它火【杀】
				viewAs: { name: "sha", nature: "fire", storage:{liaoyuan: true} },
				viewAsFilter(player) {
					return player.countCards("hes", card => get.color(card) === "red") > 0;
				},
				prompt: "将一张红色牌当火【杀】使用或打出",
				check(card) {
					if (get.event().name === "chooseToRespond") {
						return 1 / Math.max(0.1, get.value(card));
					}
					return 5 - get.value(card);
				},
				mod: {
					targetInRange(card) {
						if (card?.storage?.liaoyuan === true) return true;
					},
					cardUsable(card) {
						if (card?.storage?.liaoyuan === true) return Infinity;
					},
				},
				ai: {
					respondSha: true,
				},
			},
		},
		chouyanmrfz: {
			skillName: "仇炎",
			info: "锁定技，当你造成火属性伤害后，你横置受到伤害的角色并摸两张牌，然后若本回合你发动过此技能，你失去一点体力，若你因此进入濒死状态，你失去此技能并获得“屯田”。",
			skill: {
				audio: ["作战中3", "作战中4"],
				locked: true,
				forced: true,
				trigger: { global: "damageAfter" },
				derivation:["tuntian"],
				init(player, skill) {
					game.broadcastAll((skillx,name)=>{
						lib.skill["tuntian"].audioname2 ??= {}
						lib.skill["tuntian"].audioname2[name] = skillx;
					},skill,player.name)
				},
				filter(event, player) {
					return event.source === player && event.nature === "fire" && !!event.player?.isIn();
				},
				async content(event, trigger, player) {
					const target = trigger.player;
					await target.link(true);
					await player.draw(2);
					//本回合此前已发动过：失去 1 点体力；若因此进入濒死，则失去仇炎并获得屯田
					if (usedThisTurn(player, "chouyanmrfz") > 1) {
						const loseEvent = player.loseHp(1);
						await loseEvent;
						if ((loseEvent as any)._dyinged === true) {
							//该版本 Player 没有 loseSkill，移除技能要用 removeSkill（同步方法）
							player.removeSkill("chouyanmrfz");
							player.addSkill("tuntian");
							game.log(player, "失去了技能", "#g【仇炎】", "，获得了技能", "#g【屯田】");
						}
					}
				},
			},
		},
		xifengmrfz: {
			skillName: "熄烽",
			info: "限定技，当一名角色进入濒死状态后，你可以废除你的武器栏、摸三张牌且获得“焱势”，然后其将体力值调整至3。",
			skill: {
				audio: ["完成高难行动", "3星结束行动"],
				limited: true,
				skillAnimation: true,
				animationColor: "fire",
				trigger: { global: "dying" },
				logTarget: "player",
				filter(event, player) {
					return !!event.player;
				},
				check(event, player) {
					//只在救自己或队友时交限定技；敌人濒死不值得
					return event.player === player || get.attitude(player, event.player) > 0;
				},
				async content(event, trigger, player) {
					player.awakenSkill(event.name);
					await player.disableEquip({
						slots:["equip1"]
					});
					await player.draw(3);
					player.addSkill("yanshimrfz");
					game.log(player, "获得了技能", "#g【焱势】");
					const target = trigger.player;
					if (target.hp < 3) await target.recoverTo(3);
				},
				derivation: ["yanshimrfz"],
				whichway: {
					affiliates: ["yanshimrfz"],
				},
			},
		},
		yanshimrfz: {
			skillName: "焱势",
			info: "锁定技，若全场所有其他角色均在你的攻击范围内，你获得如下效果：<br>1.手牌上限和额定摸牌数+2;<br>2.准备阶段，你横置任意名其他角色;<br>3.你造成火属性伤害后，你摸一张牌。",
			skill: {
				audio: ["部署1", "部署2"],
				locked: true,
				forced: true,
				mod: {
					maxHandcard(player, num) {
						if (allInRange(player)) return num + 2;
					},
				},
				//额定摸牌数+2：改 phaseDrawBegin2 的 num（numFixed 时不能改，与「绝境」同口径）
				trigger: { player: "phaseDrawBegin2" },
				filter(event, player) {
					return !event.numFixed && allInRange(player);
				},
				async content(event, trigger, player) {
					trigger.num += 2;
				},
				group: ["yanshimrfz_zhunbei", "yanshimrfz_damage"],
				subSkill: {
					zhunbei: {
						charlotte: true,
						forced: true,
						trigger: { player: "phaseZhunbeiBegin" },
						filter(event, player) {
							return allInRange(player) && game.hasPlayer(current => current !== player);
						},
						async content(event, trigger, player) {
							const result = await player
								.chooseTarget({
									forced: true,
									selectTarget: [1, Infinity],
									filterTarget: (card, player, target) => target !== player,
									prompt: "焱势：横置任意名其他角色",
									ai(target) {
										return -get.attitude(player, target);
									},
								})
								.forResult();
							if (result.bool) {
								for (const target of (result.targets || [])) await target.link(true);
							}
						},
					},
					damage: {
						charlotte: true,
						forced: true,
						trigger: { global: "damageAfter" },
						filter(event, player) {
							//③「造成火属性伤害后摸一张牌」同样只在全场都在攻击范围内时生效
							return allInRange(player) && event.source === player && event.nature === "fire";
						},
						async content(event, trigger, player) {
							await player.draw();
						},
					},
				},
			},
		},
	},
});

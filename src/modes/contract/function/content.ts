import { lib, game, ui, get, _status } from "noname";

/**
 * Step Content 在每个 步骤 执行前都会检查「事件拥有者已死亡 / 离场 / 被移除」并终止事件
 * （ContentCompilerBase.isPrevented，由 ArrayCompiler 逐 步骤 调用）。
 * 合并成单个 Async Content 后这个检查不再自动发生，这里在旧 步骤 的等价边界手动补回。
 *
 * @returns 事件是否已被终止
 */
function isContentPrevented(event: any, player: any): boolean {
	if (event.name === "phaseLoop") return false;
	if (!player) return false;
	if (player.isDead() && !event.forceDie) {
		game.broadcastAll(function () {
			while (_status.dieClose.length) {
				_status.dieClose.shift().close();
			}
		});
		event._oncancel?.();
	} else if (player.isOut() && !event.includeOut) {
		if (event.name == "phase" && player == _status.roundStart && !event.skill) {
			_status.roundSkipped = true;
		}
	} else if (player.removed) {
		void 0;
	} else {
		return false;
	}
	event.finish();
	return true;
}

export const ContractCustomContent = {
	/**
	 * 回合流程（旧版 步骤 0 ~ 步骤 13 逐步改写为单个 Async Content）。
	 *
	 * 与本体 phase 的差异（1:1 保留旧版逻辑）：
	 * - 回合开始前先触发 phaseBefore，再递增 game.phaseNumber；
	 * - 每轮开始时额外生成 typhoonMove 事件推进【活性源石风暴】；
	 * - 回合开始后额外结算源石风暴造成的体力流失。
	 */
	phase: async function (event: any, trigger: any, player: any) {
		// 规则集中的“回合开始后③（处理“游戏开始时”的时机）”
		// 提前phaseBefore时机解决“游戏开始时”时机和“一轮开始时”先后
		await event.trigger("phaseBefore");
		if (isContentPrevented(event, player)) return;

		game.phaseNumber++;
		// 初始化阶段列表
		if (!event.phaseList) {
			event.phaseList = ["phaseZhunbei", "phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard", "phaseJieshu"];
		}
		if (typeof event.num != "number") {
			event.num = 0;
		}
		// 规则集中的“回合开始后①”，更新游戏轮数，触发“一轮游戏开始时”
		var isRound = false;
		var roundStartEvent: any;
		var typhoonMoveEvent: any;
		if (lib.onround.every(i => i(event, player))) {
			isRound = _status.roundSkipped;
			if (_status.isRoundFilter) {
				isRound = _status.isRoundFilter(event, player);
			} else if (_status.seatNumSettled) {
				var seatNum = player.getSeatNum();
				if (seatNum != 0) {
					if (get.itemtype(_status.lastPhasedPlayer) != "player" || seatNum < _status.lastPhasedPlayer.getSeatNum()) isRound = true;
					_status.lastPhasedPlayer = player;
				}
			} else if (player == _status.roundStart) isRound = true;
			if (isRound) {
				delete _status.roundSkipped;
				game.roundNumber++;
				event._roundStart = true;
				game.updateRoundNumber();
				for (var i = 0; i < game.players.length; i++) {
					if (game.players[i].isOut() && game.players[i].outCount > 0) {
						game.players[i].outCount--;
						if (game.players[i].outCount == 0 && !game.players[i].outSkills) {
							game.players[i].in();
						}
					}
				}
				roundStartEvent = event.trigger("roundStart");

				// 源石风暴
				var next = game.createEvent("typhoonMove");
				next.nextTarget = game.typhoon.nextTarget || game.typhoon.getPath()[0];
				next.setContent(async function (typhoonEvent: any) {
					typhoonEvent.trigger("typhoonMoveBegin");
					game.typhoon.moveTo(typhoonEvent.nextTarget);
				});
				typhoonMoveEvent = next;
			}
		}
		_status.globalHistory.push({
			cardMove: [],
			custom: [],
			useCard: [],
			changeHp: [],
			everything: [],
		});
		var players = game.players.slice(0).concat(game.dead);
		for (var i = 0; i < players.length; i++) {
			var current = players[i];
			current.actionHistory.push({
				useCard: [],
				respond: [],
				skipped: [],
				lose: [],
				gain: [],
				sourceDamage: [],
				damage: [],
				custom: [],
				useSkill: [],
			});
			// 现引擎的 Stat 含 triggerSkill（Player.buildProperty / 触发技计数都会直接读它），
			// 缺了会让 player.getStat("triggerSkill") 为 undefined 并在触发技结算时报 TypeError。
			current.stat.push({ card: {}, skill: {}, triggerSkill: {} });
			if (isRound) {
				current.getHistory().isRound = true;
				current.getStat().isRound = true;
			}
		}
		if (isRound) {
			game.getGlobalHistory().isRound = true;
		}
		// 旧 步骤 边界会等完这一 步骤 产生的全部子事件，再检查终止
		if (roundStartEvent) await roundStartEvent;
		if (typhoonMoveEvent) await typhoonMoveEvent;
		if (isContentPrevented(event, player)) return;

		// 规则集中的“回合开始后②（1v1武将登场专用）”
		await event.trigger("phaseBeforeStart");
		if (isContentPrevented(event, player)) return;

		// 规则集中的“回合开始后④（卑弥呼〖纵傀〗的时机）”
		await event.trigger("phaseBeforeEnd");
		if (isContentPrevented(event, player)) return;

		// 源石风暴失去体力
		if (player.influencedTyphoon()) {
			var typhoonDamage = game.createEvent("typhoonDamage");
			typhoonDamage.player = player;
			typhoonDamage.num = 1;
			typhoonDamage.setContent(async function (damageEvent: any, trigger: any, damagePlayer: any) {
				await damageEvent.trigger("typhoonDamageBegin");
				await damagePlayer.loseHp(damageEvent.num).set("damagePrompt", '<span class="bluetext">' + get.translation(damagePlayer) + '</span>因<span class="bluetext">活性源石风暴</span>而流失了' + get.cnNumber(damageEvent.num) + "点体力");
			});
			await typhoonDamage;
			if (isContentPrevented(event, player)) return;
		}

		// 规则集中的“回合开始后⑤”，进行翻面检测
		if (player.isTurnedOver() && !event._noTurnOver) {
			player.turnOver();
			player.phaseSkipped = true;
			var players2 = game.players.slice(0).concat(game.dead);
			for (var i2 = 0; i2 < players2.length; i2++) {
				var current2 = players2[i2];
				current2.getHistory().isSkipped = true;
				current2.getStat().isSkipped = true;
			}
			event.cancel();
			return;
		} else {
			player.phaseSkipped = false;
			player.getHistory().isMe = true;
			player.getStat().isMe = true;
		}

		// 规则集中的“回合开始后⑥”，更新“当前回合角色”
		while (ui.dialogs.length) {
			ui.dialogs[0].close();
		}
		player.phaseNumber++;
		game.broadcastAll(
			function (player: any, num: any, popup: any) {
				if (lib.config.glow_phase) {
					player.classList.add("glow_phase");
				}
				player.phaseNumber = num;
				_status.currentPhase = player;
				if (popup && lib.config.show_phase_prompt) player.popup("回合开始", null, false);
			},
			player,
			player.phaseNumber,
			!player.noPhaseDelay
		);
		_status.currentPhase = player;
		_status.discarded = [];
		game.syncState();
		game.addVideo("phaseChange", player);
		if (game.phaseNumber == 1) {
			if (lib.configOL.observe) {
				lib.configOL.observeReady = true;
				game.send("server", "config", lib.configOL);
			}
		}
		game.log();
		game.log(player, "的回合开始");
		player._noVibrate = true;
		if (get.config("identity_mode") != "zhong" && get.config("identity_mode") != "purple" && !_status.connectMode) {
			var num;
			switch (get.config("auto_identity")) {
				case "one":
					num = 1;
					break;
				case "two":
					num = 2;
					break;
				case "three":
					num = 3;
					break;
				case "always":
					num = -1;
					break;
				default:
					num = 0;
					break;
			}
			if (num && !_status.identityShown && game.phaseNumber > game.players.length * num && game.showIdentity) {
				if (!_status.video) player.popup("显示身份");
				_status.identityShown = true;
				game.showIdentity(false);
			}
		}
		player.ai.tempIgnore = [];
		if (ui.land && ui.land.player == player) {
			game.addVideo("destroyLand");
			ui.land.destroy();
		}
		if (isContentPrevented(event, player)) return;

		// 规则集中的“回合开始后⑦”，国战武将明置武将牌
		await event.trigger("phaseBeginStart");
		if (isContentPrevented(event, player)) return;

		// 规则集中的“回合开始后⑨”，进行当先，化身等操作
		// 没有⑧ 因为⑧用不到
		await event.trigger("phaseBegin");
		if (isContentPrevented(event, player)) return;

		// 阶段部分：旧 步骤 8 ~ 步骤 11 的循环
		while (true) {
			if (event.num < event.phaseList.length) {
				// 规则集中没有的新时机 可以用来插入额外阶段啥的
				if (player.isIn()) {
					await event.trigger("phaseChange");
					if (isContentPrevented(event, player)) return;
				}

				if (player.isIn() && event.num < event.phaseList.length) {
					// 现引擎的 phaseList 支持 "skip阶段" 条目（如 跳过阶段 类技能写入 skipDiscard-xxx），
					// 对应阶段要取 isSkipped 且不调用 player.skipXxx（Player 上没有该阶段方法）。
					var list = event.phaseList[event.num].split("|");
					var phase = list[0].split("-");
					var skip = false;
					if (phase[0].startsWith("skip")) {
						event.currentPhase = "phase" + phase[0].slice(4);
						skip = true;
					} else {
						event.currentPhase = phase[0];
					}
					var next = player[event.currentPhase]();
					next.phaseIndex = event.num;
					if (list.length > 1) {
						next._extraPhaseReason = list[1];
					}
					if (skip) {
						next.isSkipped = true;
						if (phase.length > 1) {
							next._skipPhaseReason = phase[1];
						}
						game.log(player, "跳过了", event.currentPhase);
					}
					if (event.currentPhase == "phaseDraw" || event.currentPhase == "phaseDiscard") {
						if (!player.noPhaseDelay) {
							if (player == game.me) {
								await game.delay();
							} else {
								await game.delayx();
							}
						}
					}
					await next;
					if (isContentPrevented(event, player)) return;
				}

				if (event.currentPhase == "phaseUse") {
					game.broadcastAll(function () {
						if (ui.tempnowuxie) {
							ui.tempnowuxie.close();
							delete ui.tempnowuxie;
						}
					});
					delete player._noSkill;
				}
				event.num++;
				if (isContentPrevented(event, player)) return;
			}

			if (event.num < event.phaseList.length) {
				continue;
			}
			if (!event._phaseEndTriggered) {
				event._phaseEndTriggered = true;
				await event.trigger("phaseEnd");
				if (isContentPrevented(event, player)) return;
			}
			break;
		}

		await event.trigger("phaseAfter");
		if (isContentPrevented(event, player)) return;

		// 删除当前回合角色 此时处于“不属于任何角色的回合”的阶段
		game.broadcastAll(function (player: any) {
			player.classList.remove("glow_phase");
			delete _status.currentPhase;
		}, player);
	},

	/**
	 * 失去体力（旧版 步骤 0 ~ 步骤 1 改写为单个 Async Content）。
	 */
	loseHp: async function (event: any, trigger: any, player: any) {
		if (event.num <= 0) {
			event._triggered = null;
			event.finish();
			return;
		}
		if (lib.config.background_audio) {
			game.playAudio("effect", "loseHp");
		}
		game.broadcast(function () {
			if (lib.config.background_audio) {
				game.playAudio("effect", "loseHp");
			}
		});
		let str = event.damagePrompt ? event.damagePrompt : "失去了" + get.cnNumber(event.num) + "点体力";
		game.log(str);
		player.changeHp(-event.num);
		if (isContentPrevented(event, player)) return;
		if (player.hp <= 0 && !event.nodying) {
			game.delayx();
			event._dyinged = true;
			player.dying(event);
		}
	},
};

import { lib, game, ui, get, _status } from "noname";
import { dataVbt, vbtUT, vbtUI } from "./function.js";
import { UIRosetta } from "./ext/function/ui.js";
import { character } from "./ext/character/character.js";
import { skills } from "./ext/character/skills.js";
import { translate } from "./ext/character/translate.js";
import { utilRosetta } from "./ext/function/util.js";
import { whichWayUtil } from "../../utill.js";
import { whichWayToast } from "../../toast/index.js";

/**
 * 矢量突破（旧版 `mode/VectorBreakthrough/main.js` 的 1:1 移植）。
 *
 * 与旧版的差异（均为适配现版本，不含玩法改动）：
 * - 不带 `name`：模式 id 由 `src/modes/framework.ts` 的 `registerWhichWayMode` 注入；
 * - 导入统一走 `noname`，路径 `驶舰之向` → `WhichWay`；
 * - Step Content 全部改写为 Async Content；
 * - 旧的 `lib.config.*SJZX/vbt*` 配置键改走 `whichWayUtil`；
 * - 下雪特效：旧扩展工具对象已移除，改由 `./ext/function/util.js` 的 `createSnow` 用 canvas 实现。
 */
export const vbtRosetta = {
	//旧版是 3 段 Step Content（CSS 注入 / 建启动页 / 暂停游戏），三者都是同步调用、
	//没有需要等待的子事件，因此合并为单个 Async Content。
	async start() {
		//加载css
		const cssList = ["common", "font", "vbt"];
		for (const name of cssList) {
			lib.init.css(lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/css", name);
		}

		for (const key in game.characterVBT) {
			lib.character[key] = get.convertedCharacter(game.characterVBT[key]);
		}

		const save = game.vbtUT.getSave();
		if (save.isRound === true) {
			game.vbtUT.endSave();
			save.match.lose++;
		}
		if (save.isStart === false) {
			if (save.characters.all.length > 0 || save.hurdles.num < 1) {
				save.characters = {
					used: [],
					remain: [],
					all: [],
				};
			}
			if (save.hurdles.num < 1) {
				save.hurdles = {
					num: 0,
					list: [],
				};
			}
		}
		game.vbtUT.updateSave();
		game.vbtUI.createStart();
		if (_status.paused2 === false) game.pause2();
	},
	element: {
		player: {
			insightInto: function (target) {
				var next = game.createEvent("stratagemInsight");
				next.player = this;
				next.target = target;
				next.setContent("stratagemInsight");
				return next;
			},
			addExpose: function (num) {
				if (!game.zhu || !game.zhu.isZhu || !game.zhu.identityShown) return;
				if (typeof this.ai.shown == "number" && !this.identityShown && this.ai.shown < 1) {
					this.ai.shown += num;
					if (this.ai.shown > 0.95) {
						this.ai.shown = 0.95;
					}
				}
				return this;
			},
			$dieAfter: function () {
				if (_status.video) return;
				if (!this.node.dieidentity) {
					var str;
					if (this.special_identity) {
						str = get.translation(this.special_identity);
					} else {
						str = get.translation(this.identity + "2");
					}
					var node = ui.create.div(".damage.dieidentity", str, this);
					if (str == "野心家") {
						node.style.fontSize = "40px";
					}
					ui.refresh(node);
					node.style.opacity = 1;
					this.node.dieidentity = node;
				}
				var trans = this.style.transform;
				if (trans) {
					if (trans.indexOf("rotateY") != -1) {
						this.node.dieidentity.style.transform = "rotateY(180deg)";
					} else if (trans.indexOf("rotateX") != -1) {
						this.node.dieidentity.style.transform = "rotateX(180deg)";
					} else {
						this.node.dieidentity.style.transform = "";
					}
				} else {
					this.node.dieidentity.style.transform = "";
				}
			},
			dieAfter2: function (source) {
				if (this.identity == "fan" && source) {
					source.draw(3);
					source.recover();
				}
				else if ((this.identity == "zhong" || this.identity == "zhu") && source) source.draw(2);
			},
			dieAfter: function (source) {
				if (!this.identityShown) {
					game.broadcastAll(
						function (player, identity, identity2) {
							player.setIdentity(player.identity);
							player.identityShown = true;
							player.node.identity.classList.remove("guessing");
							if (identity) {
								player.node.identity.firstChild.innerHTML = get.translation(identity + "_bg");
								game.log(player, "的身份是", "#g" + get.translation(identity));
							} else {
								game.log(player, "的身份是", "#g" + get.translation(identity2 + "2"));
							}
						},
						this,
						this.special_identity,
						this.identity
					);
				}
				if (this.special_identity) {
					game.broadcastAll(
						function (zhu, identity) {
							zhu.removeSkill(identity);
						},
						game.zhu,
						this.special_identity
					);
				}
				game.checkResult();
				if (_status.mode == "purple") {
					var red = [];
					var blue = [];
					game.countPlayer(function (current) {
						var identity = current.identity.slice(1);
						if (identity != "Zhu") {
							if (current.identity.indexOf("r") == 0) red.push(current);
							else blue.push(current);
						}
					});
					if (red.length <= 1 && blue.length <= 1) game.broadcastAll(game.showIdentity);
					return;
				}
				if (game.zhu && game.zhu.isZhu) {
					if ((get.population("zhong") + get.population("nei") == 0 || get.population("zhong") + get.population("fan") == 0) && get.population("commoner") == 0) {
						game.broadcastAll(function () {
							if (game.showIdentity) game.showIdentity();
							if (game.zhu && game.zhu.isAlive() && get.population("nei") == 1 && get.config("nei_fullscreenpop")) game.me.$fullscreenpop('<span style="font-family:xinwei"><span data-nature="fire">主公</span><span data-nature="soil"> vs </span><span data-nature="thunder">内奸</span></span>', null, null, false);
						});
					}
				}
				if (game.zhu && game.zhu.storage.enhance_zhu && get.population("fan") < 3) {
					game.zhu.removeSkill(game.zhu.storage.enhance_zhu);
					delete game.zhu.storage.enhance_zhu;
				}
				if (this == game.zhong) {
					game.broadcastAll(function (player) {
						game.zhu = player;
						game.zhu.identityShown = true;
						game.zhu.ai.shown = 1;
						game.zhu.setIdentity();
						game.zhu.isZhu = true;
						var skills = player.getStockSkills(true, true).filter(skill => {
							if (player.hasSkill(skill)) return false;
							var info = get.info(skill);
							return info && info.zhuSkill;
						});
						if (skills.length) {
							player.addSkills(skills);
						}
						game.zhu.node.identity.classList.remove("guessing");
						if (lib.config.animation && !lib.config.low_performance) game.zhu.$legend();
						delete game.zhong;
						if (_status.clickingidentity && _status.clickingidentity[0] == game.zhu) {
							for (var i = 0; i < _status.clickingidentity[1].length; i++) {
								_status.clickingidentity[1][i].delete();
								_status.clickingidentity[1][i].style.transform = "";
							}
							delete _status.clickingidentity;
						}
					}, game.zhu);
					game.delay(2);
					game.zhu.playerfocus(1000);
				}

				if (!_status.over) {
					var giveup;
					if (get.population("fan") + get.population("nei") == 1) {
						for (var i = 0; i < game.players.length; i++) {
							if (game.players[i].identity == "fan" || game.players[i].identity == "nei") {
								giveup = game.players[i];
								break;
							}
						}
					} else if (get.population("zhong") + get.population("mingzhong") + get.population("nei") == 0) {
						giveup = game.zhu;
					}
					if (giveup) {
						giveup.showGiveup();
					}
				}
			},
			logAi: function (targets, card) {
				if (this.ai.shown == 1 || this.isMad()) return;
				var stratagemMode = get.mode() == "identity" && _status.mode == "stratagem";
				if (stratagemMode && (!game.zhu || !game.zhu.isZhu || !game.zhu.identityShown)) return;
				if (typeof targets == "number") {
					this.ai.shown += targets;
				} else {
					var effect = 0,
						c,
						shown;
					var info = get.info(card);
					if (info.ai && info.ai.expose) {
						if (_status.event.name == "_wuxie" && card.name == "wuxie") {
							const infomap = _status.event._info_map;
							if (infomap) {
								if (this != infomap.target && infomap.player && infomap.player.ai.shown) {
									this.ai.shown += 0.2;
								}
							}
						} else {
							this.ai.shown += info.ai.expose;
						}
					}
					if (targets.length > 0) {
						for (var i = 0; i < targets.length; i++) {
							shown = Math.abs(targets[i].ai.shown);
							if (shown < 0.2 || targets[i].identity == "nei") c = 0;
							else if (shown < 0.4) c = 0.5;
							else if (shown < 0.6) c = 0.8;
							else c = 1;
							var eff = get.effect(targets[i], card, this);
							effect += eff * c;
							if (eff == 0 && shown == 0 && ["zhong", "rZhong", "bZhong"].includes(this.identity) && targets[i] != this) {
								effect += 0.1;
							}
						}
					}
					if (effect > 0) {
						if (effect < 1) c = 0.5;
						else c = 1;
						if (targets.length == 1 && targets[0] == this);
						else if (targets.length == 1) this.ai.shown += 0.2 * c;
						else this.ai.shown += 0.1 * c;
					} else if (effect < 0 && this == game.me && ["nei", "commoner", "rYe", "bYe"].includes(game.me.identity)) {
						if (targets.length == 1 && targets[0] == this);
						else if (targets.length == 1) this.ai.shown -= 0.2;
						else this.ai.shown -= 0.1;
					}
				}
				if (!stratagemMode && this != game.me) this.ai.shown *= 2;
				if (this.ai.shown > 0.95) this.ai.shown = 0.95;
				if (this.ai.shown < -0.5) this.ai.shown = -0.5;
				if (_status.mode == "purple") return;
				if (stratagemMode) return;

				var marknow = !_status.connectMode && this != game.me && get.config("auto_mark_identity") && this.ai.identity_mark != "finished";
				// if(true){
				if (marknow && _status.clickingidentity && _status.clickingidentity[0] == this) {
					for (var i = 0; i < _status.clickingidentity[1].length; i++) {
						_status.clickingidentity[1][i].delete();
						_status.clickingidentity[1][i].style.transform = "";
					}
					delete _status.clickingidentity;
				}
				if (!Array.isArray(targets)) {
					targets = [];
				}
				var effect = 0,
					c,
					shown;
				var zhu = game.zhu;
				if (_status.mode == "zhong" && !game.zhu.isZhu) {
					zhu = game.zhong;
				}
				if (targets.length == 1 && targets[0] == this) {
					effect = 0;
				} else if (this.identity != "nei" && this.identity != "commoner") {
					if (this.ai.shown > 0) {
						if (this.identity == "fan") {
							effect = -1;
						} else {
							effect = 1;
						}
					}
				} else if (targets.length > 0) {
					for (var i = 0; i < targets.length; i++) {
						shown = Math.abs(targets[i].ai.shown);
						if (shown < 0.2 || targets[i].identity == "nei") c = 0;
						else if (shown < 0.4) c = 0.5;
						else if (shown < 0.6) c = 0.8;
						else c = 1;
						effect += get.effect(targets[i], card, this, zhu) * c;
					}
				}
				if (this.identity == "nei" || this.identity == "commoner") {
					if (effect > 0) {
						if (this.ai.identity_mark == "fan") {
							if (marknow) this.setIdentity();
							this.ai.identity_mark = "finished";
						} else {
							if (marknow) this.setIdentity("zhong");
							this.ai.identity_mark = "zhong";
						}
					} else if (effect < 0 && get.population("fan") > 0) {
						if (this.ai.identity_mark == "zhong") {
							if (marknow) this.setIdentity();
							this.ai.identity_mark = "finished";
						} else {
							if (marknow) this.setIdentity("fan");
							this.ai.identity_mark = "fan";
						}
					}
				} else if (marknow) {
					if (effect > 0 && this.identity != "fan") {
						this.setIdentity("zhong");
						this.ai.identity_mark = "finished";
					} else if (effect < 0 && this.identity == "fan") {
						this.setIdentity("fan");
						this.ai.identity_mark = "finished";
					}
				}
				// }
			},
			showIdentity: function () {
				this.node.identity.classList.remove("guessing");
				this.identityShown = true;
				this.ai.shown = 1;
				this.setIdentity();
				if (this.special_identity) {
					this.node.identity.firstChild.innerHTML = get.translation(this.special_identity + "_bg");
				}
				if (this.identity == "zhu") {
					this.isZhu = true;
				} else {
					delete this.isZhu;
				}
				if (_status.clickingidentity) {
					for (var i = 0; i < _status.clickingidentity[1].length; i++) {
						_status.clickingidentity[1][i].delete();
						_status.clickingidentity[1][i].style.transform = "";
					}
					delete _status.clickingidentity;
				}
			},
		},
		//旧版是 Step Content；这三个函数必须保留“每段结束后等待事件队列”的语义（弹窗选择 / 计时器），
		//按 docs/step-to-async-guide.md 迁移为 Array Content（数组内每项都是 async 函数）。
		content: {
			stratagemInsight: [
				async (event, trigger, player) => {
					const { target } = event;
					game.log(player, "洞察了", target, "与其的阵营关系");
				},
				async (event, trigger, player) => {
					const { target } = event;
					const storage = player.storage;
					if (!storage.zhibi) storage.zhibi = [];
					const zhibi = storage.zhibi;
					if (!zhibi.includes(target)) zhibi.push(target);
					const insightResult = (event.insightResult = get.insightResult(player, target));
					event.videoId = lib.status.videoId++;
					const send = (clientTarget, clientInsightResult, id) => {
						const classList = clientTarget.classList,
							nonStratagemInsightFlashing = classList.contains("flash-animation-iteration-count-infinite");
						if (nonStratagemInsightFlashing) clientTarget.nonStratagemInsightFlashing = true;
						else classList.add("flash-animation-iteration-count-infinite");
						const identity = get.translation(`${clientInsightResult}2`);
						clientTarget.prompt(identity, clientInsightResult);
						const dialog = ui.create.dialog(`${get.translation(clientTarget)}是${identity}<br>`, "forcebutton");
						ui.create.spinningIdentityCard(clientInsightResult, dialog);
						const control = ui.create.control("ok", () => {
							dialog.close();
							control.close();
							_status.imchoosing = false;
							_status.event._result = {
								bool: true,
							};
							game.resume();
						});
						dialog.videoId = id;
						game.pause();
						game.countChoose();
					};
					game.broadcastAll(
						(clientPlayer, clientTarget, id) => {
							if (clientPlayer != game.me) ui.create.dialog(`${get.translation(clientPlayer)}正在洞察${get.translation(clientTarget)}的阵营...<br>`).videoId = id;
						},
						player,
						target,
						event.videoId
					);
					if (event.isMine()) send(target, insightResult, event.videoId);
					else if (event.isOnline()) {
						player.send(send, target, insightResult, event.videoId);
						player.wait();
						game.pause();
					}
				},
				async (event, trigger, player) => {
					const { target } = event;
					game.broadcastAll("closeDialog", event.videoId);
					if (!_status.connectMode && get.config("auto_mark_identity") && !target.node.identity.firstChild.innerHTML.length)
						game.broadcastAll(
							(clientPlayer, clientTarget, insightResult) => {
								if (clientPlayer.isUnderControl(true)) clientTarget.setIdentity(insightResult);
							},
							player,
							target,
							event.insightResult
						);
					const afterInsight = clientTarget => {
						clientTarget.unprompt();
						if (clientTarget.nonStratagemInsightFlashing) {
							delete clientTarget.nonStratagemInsightFlashing;
							return;
						}
						const classList = clientTarget.classList;
						if (classList.contains("flash-animation-iteration-count-infinite")) classList.remove("flash-animation-iteration-count-infinite");
					};
					if (event.isMine()) afterInsight(target);
					else if (event.isOnline()) player.send(afterInsight, target);
				},
			],
			stratagemCamouflage: [
				async event => {
					const camouflaged = (event.targets = game.players.filter(current => current.identity == "fan" && !current.ai.stratagemCamouflage).randomGets(Math.max(Math.round(get.population() / 6), 1)));
					camouflaged.forEach(current => (current.ai.stratagemCamouflage = true));
					const me = game.me;
					if (event.players.includes(me) && me.identity == "nei") {
						event.videoId = lib.status.videoId++;
						const rebel = get.translation("fan2"),
							dialog = ui.create.dialog(`${get.translation(camouflaged)}是${rebel}<br>`, "forcebutton");
						ui.create.spinningIdentityCard("fan", dialog);
						dialog.videoId = event.videoId;
						camouflaged.forEach(victim => {
							const classList = victim.classList,
								nonCamouflageFlashing = classList.contains("flash-animation-iteration-count-infinite");
							if (nonCamouflageFlashing) victim.nonCamouflageFlashing = true;
							else classList.add("flash-animation-iteration-count-infinite");
							victim.prompt(rebel, "fan");
						});
						me.chooseControl("ok").set("dialog", dialog);
					}
					game.filterPlayer(current => {
						if (current.identity != "nei") return;
						const storage = current.storage;
						if (!storage.zhibi) storage.zhibi = [];
						storage.zhibi.addArray(camouflaged);
					});
				},
				async event => {
					const { targets } = event;
					targets.forEach(current => {
						if (game.me.identity == "nei" && get.config("nei_auto_mark_camouflage")) current.setIdentity();
						current.unprompt();
						if (current.nonCamouflageFlashing) {
							delete current.nonCamouflageFlashing;
							return;
						}
						const classList = current.classList;
						if (classList.contains("flash-animation-iteration-count-infinite")) classList.remove("flash-animation-iteration-count-infinite");
					});
				},
			],
			stratagemCamouflageOL: [
				async event => {
					const send = (clientCamouflaged, id, online) => {
						const me = game.me;
						if (me.identity == "nei") {
							const storage = me.storage;
							if (!storage.zhibi) storage.zhibi = [];
							storage.zhibi.addArray(clientCamouflaged);
							const rebel = get.translation("fan2"),
								dialog = ui.create.dialog(`${get.translation(clientCamouflaged)}是${rebel}<br>`, "forcebutton");
							ui.create.spinningIdentityCard("fan", dialog);
							dialog.videoId = id;
							clientCamouflaged.forEach(victim => {
								const classList = victim.classList,
									nonCamouflageFlashing = classList.contains("flash-animation-iteration-count-infinite");
								if (nonCamouflageFlashing) victim.nonCamouflageFlashing = true;
								else classList.add("flash-animation-iteration-count-infinite");
								victim.prompt(rebel, "fan");
							});
							me.chooseControl("ok").set("dialog", dialog);
						} else ui.create.dialog("请等待内奸身份确认...").videoId = id;
						if (online) game.resume();
					};
					const camouflaged = (event.targets = game.players.filter(current => current.identity == "fan" && !current.ai.stratagemCamouflage).randomGets(Math.max(Math.round(get.population() / 6), 1)));
					camouflaged.forEach(current => (current.ai.stratagemCamouflage = true));
					event.videoId = lib.status.videoId++;
					let time = 10000;
					if (lib.configOL && lib.configOL.choose_timeout) time = parseInt(lib.configOL.choose_timeout) * 1000;
					const aiTargets = (event.aiTargets = []);
					event.players.forEach(current => {
						current.showTimer(time);
						if (current.isOnline()) {
							current.send(send, camouflaged, event.videoId, true);
							if (current.identity == "nei") {
								current.wait();
								event.withOL = true;
							}
							return;
						}
						const me = game.me;
						if (current == me) {
							event.withMe = true;
							send(camouflaged, event.videoId);
							if (me.identity == "nei") me.wait();
							else
								event._result = {
									bool: true,
									_noHidingTimer: true,
								};
							return;
						}
						if (current.identity == "nei") aiTargets.push(current);
					});
					if (!aiTargets.length) return;
					aiTargets.randomSort();
					new Promise(resolve => setTimeout(resolve, Math.ceil(3000 + 5000 * Math.random()))).then(() => {
						const interval = setInterval(() => {
							aiTargets.shift();
							if (aiTargets.length) return;
							clearInterval(interval);
							if (event.withAI) game.resume();
						}, Math.ceil(500 + 500 * Math.random()));
					});
				},
				async (event, trigger, player, result) => {
					if (event.withMe) game.me.unwait(result);
				},
				async event => {
					if (event.withOL && !event.resultOL) game.pause();
				},
				async event => {
					if (!event.aiTargets.length) return;
					event.withAI = true;
					game.pause();
				},
				async event => {
					game.broadcastAll("closeDialog", event.videoId);
					event.players.forEach(current => current.hideTimer());
					const afterCamouflage = clientCamouflaged =>
						clientCamouflaged.forEach(victim => {
							victim.unprompt();
							if (victim.nonCamouflageFlashing) {
								delete victim.nonCamouflageFlashing;
								return;
							}
							const classList = victim.classList;
							if (classList.contains("flash-animation-iteration-count-infinite")) classList.remove("flash-animation-iteration-count-infinite");
						});
					event.players.forEach(current => {
						if (current.isOnline()) {
							current.send(afterCamouflage, event.targets);
							return;
						}
						const me = game.me;
						if (current == me && me.identity == "nei") afterCamouflage(event.targets);
					});
				},
			],
		},
	},
	get: {
		rawAttitude: function (from, to) {
			var x = 0,
				num = 0,
				temp,
				i;
			if (_status.ai.customAttitude) {
				for (i = 0; i < _status.ai.customAttitude.length; i++) {
					temp = _status.ai.customAttitude[i](from, to);
					if (temp != undefined) {
						x += temp;
						num++;
					}
				}
			}
			if (num) {
				return x / num;
			}
			if (_status.mode == "purple") {
				var real = get.realAttitude(from, to);
				if (from == to || to.identityShown || (from.storage.zhibi && from.storage.zhibi.includes(to)) || (_status.yeconfirm && ["rYe", "bYe"].includes(to.identity) && ["rYe", "bYe"].includes(to.identity))) return real * 1.1;
				return (to.ai.shown + 0.1) * real + (from.identity.slice(0, 1) == to.identity.slice(0, 1) ? 3 : -3) * (1 - to.ai.shown);
			} else if (_status.mode == "stratagem") {
				var x = 0,
					num = 0,
					temp,
					i;
				if (_status.ai.customAttitude) {
					for (i = 0; i < _status.ai.customAttitude.length; i++) {
						temp = _status.ai.customAttitude[i](from, to);
						if (temp != undefined) {
							x += temp;
							num++;
						}
					}
				}
				if (num) {
					return x / num;
				}
				var real = get.realAttitude(from, to),
					zhibi = from.storage.zhibi,
					stratagem_expose = from.storage.stratagem_expose,
					followCamouflage = true;
				if (to.ai.shown) return to.ai.shown * (real + (from.identity == to.identity || (from.identity == "zhu" && to.identity == "zhong") || (from.identity == "zhong" && to.identity == "zhu") || (from.identity == "nei" && to.identity == "zhu" && get.situation() <= 1) || (to.identity == "nei" && get.situation() <= 0 && ["zhu", "zhong"].includes(from.identity)) || (get.situation() >= 3 && from.identity == "fan") ? 2.9 : -2.9));
				if (from == to || to.identityShown || (((stratagem_expose && stratagem_expose.includes(to)) || (zhibi && zhibi.includes(to))) && !to.ai.stratagemCamouflage)) return real * 1.1;
				if (from.identity == "nei" && to.ai.stratagemCamouflage) return real * 1.1;
				if (to.identity == "nei") {
					if (from.identity == "fan") {
						if (get.population("zhong") == 0) {
							if (zhibi) {
								var dead = game.dead.slice();
								for (var current of dead) {
									if (from.storage.zhibi.includes(current) && current.ai.stratagemCamouflage) {
										if (from.storage.stratagem_expose && from.storage.stratagem_expose.includes(to)) return -7;
									}
								}
								if (zhibi.includes(to)) return 3;
							}
						}
					}
				}
				if (
					to.identity == "fan" &&
					from.identity == "nei" &&
					zhibi.includes(game.zhu) &&
					game.players
						.filter(i => i != from && !zhibi.includes(i))
						.map(i => i.identity)
						.reduce((p, c) => (!p.includes(c) ? p.push(c) && p : p), []).length == 1
				)
					return real;
				for (var fan of game.dead) {
					if (fan.identity != "fan" || !fan.storage.stratagem_revitalization) continue;
					for (var current of fan.storage.stratagem_expose) {
						if (to == current) {
							return real;
						}
					}
				}
				if (from.identity == "fan" && to.identity == "fan") {
					if (from.ai.stratagemCamouflage) {
						var zhu = game.zhu && game.zhu.isZhu && game.zhu.identityShown ? game.zhu : undefined;
						if (zhu) {
							if (zhu.storage.stratagem_expose && zhu.storage.stratagem_expose.includes(to)) return 0;
						}
						if (zhibi && zhibi.includes(to)) return -7;
					}
					if (to.ai.stratagemCamouflage) {
						var zhu = game.zhu && game.zhu.isZhu && game.zhu.identityShown ? game.zhu : undefined;
						if (zhu) {
							if (zhu.storage.stratagem_expose && zhu.storage.stratagem_expose.includes(to)) return 0;
						}
						if (zhibi && zhibi.includes(to)) return -7;
					}
				}
				if (from.identity != "nei" && zhibi && zhibi.includes(to) && !to.identityShown && followCamouflage && to.ai.stratagemCamouflage) return -5;
				if (from.identity != "nei" && stratagem_expose && stratagem_expose.includes(to) && !to.identityShown) return -5;
				if (zhibi) {
					for (var to2 of zhibi) {
						if (to2.storage.stratagem_expose) {
							if (to2.ai.stratagemCamouflage) {
								for (var to3 of to2.storage.stratagem_expose) {
									if (zhibi.slice().addArray(stratagem_expose).includes(to3)) {
										if (to == to2) {
											return real;
										}
									} else if (to == to3) {
										return Math.abs(real + 10) / 10;
									}
								}
							} else {
								for (var to3 of to2.storage.stratagem_expose) {
									if (!zhibi.slice().addArray(stratagem_expose).includes(to3) && to == to3) {
										return get.rawAttitude(to3, to) * Math.sign(real);
									}
								}
							}
						}
					}
				}
				return Math.max(-1, Math.min(-0.1, (-Math.min(5, to.countCards("hes") / 2 + 1) / 5 - Math.max(0, 5 - to.hp) / 4) / 2));
			}
			//正常身份模式态度
			var difficulty = 0;
			if (to == game.me) difficulty = 2 - get.difficulty();
			if (from == to || to.identityShown || from.storage.dongcha == to || to.identityShown || (from.storage.zhibi && from.storage.zhibi.includes(to))) {
				return get.realAttitude(from, to) + difficulty * 1.5;
			} else {
				if (from.identity == "zhong" && to.ai.shown == 0 && from.ai.tempIgnore && !from.ai.tempIgnore.includes(to)) {
					for (var i = 0; i < game.players.length; i++) {
						if (game.players[i].ai.shown == 0 && game.players[i].identity == "fan") {
							return -0.1 + difficulty * 1.5;
						}
					}
				}
				var aishown = to.ai.shown;
				if ((to.identity == "nei" || to.identity == "commoner") && to.ai.shown < 1 && (to.ai.identity_mark == "fan" || to.ai.identity_mark == "zhong")) {
					aishown = 0.5;
				} else if (aishown == 0 && to.identity != "fan" && to.identity != "zhu") {
					var fanshown = true;
					for (var i = 0; i < game.players.length; i++) {
						if (game.players[i].identity == "fan" && game.players[i].ai.shown == 0 && game.players[i] != from) {
							fanshown = false;
							break;
						}
					}
					if (fanshown) aishown = 0.3;
				}
				return get.realAttitude(from, to) * aishown + difficulty * 1.5;
			}
		},
		realAttitude: function (from, to) {
			if (_status.mode == "purple") {
				if (["rZhu", "rZhong", "bNei"].includes(from.identity)) {
					if (to.identity == "rZhu") return 8;
					if (["rZhong", "bNei"].includes(to.identity)) return 7;
					return -7;
				} else if (["bZhu", "bZhong", "rNei"].includes(from.identity)) {
					if (to.identity == "bZhu") return 8;
					if (["bZhong", "rNei"].includes(to.identity)) return 7;
					return -7;
				} else {
					if (["rYe", "bYe"].includes(to.identity)) return 7;
					if (
						["rZhu", "bZhu"].includes(to.identity) &&
						game.hasPlayer(function (current) {
							return ["rZhong", "bZhong", "rNei", "bNei"].includes(current.identity);
						})
					)
						return 6.5;
					return -7;
				}
			} else if (_status.mode == "stratagem") {
				if (!game.zhu) {
					if (from.identity == "nei" || to.identity == "nei") return -1;
					if (from.identity == to.identity) return 6;
					return -6;
				}
				var situation = get.situation();
				var identity = from.identity;
				var identity2 = to.identity;
				if (identity2 == "zhu" && !to.isZhu) {
					identity2 = "zhong";
					if (from == to) return 10;
				}
				if (from != to && to.identity == "nei" && to.ai.shown < 1 && (to.ai.identity_mark == "fan" || to.ai.identity_mark == "zhong")) {
					identity2 = to.ai.identity_mark;
				}
				if (from.identity != "nei" && from != to && get.population("fan") == 0 && identity2 == "zhong") {
					for (var i = 0; i < game.players.length; i++) {
						if (game.players[i].identity == "nei" && game.players[i].ai.identity_mark == "zhong" && game.players[i].ai.shown < 1) {
							identity2 = "nei";
							break;
						}
					}
				}
				switch (identity) {
					case "zhu":
						switch (identity2) {
							case "zhu":
								return 10;
							case "zhong":
								return 6;
							case "nei":
								if (game.players.length == 2) return -10;
								if (to.identity == "zhong") return 0;
								if (get.population("fan") == 0) {
									if (to.ai.identity_mark == "zhong" && to.ai.shown < 1) return 0;
									return -1;
								}
								if (get.population("fan") == 1 && get.population("nei") == 1 && game.players.length == 3) {
									var fan;
									for (var i = 0; i < game.players.length; i++) {
										if (game.players[i].identity == "fan") {
											fan = game.players[i];
											break;
										}
									}
									if (fan) {
										if (to.hp > 1 && to.hp > fan.hp && to.countCards("he") > fan.countCards("he")) {
											return -3;
										}
									}
									return 0;
								}
								if (situation > 1) return Math.max((situation - 8) / 3, -2);
								return Math.min(3, get.population("fan"));
							case "fan":
								if (get.population("fan") == 1 && get.population("nei") == 1 && game.players.length == 3) {
									var nei;
									for (var i = 0; i < game.players.length; i++) {
										if (game.players[i].identity == "nei") {
											nei = game.players[i];
											break;
										}
									}
									if (nei) {
										if (nei.hp > 1 && nei.hp > to.hp && nei.countCards("he") > to.countCards("he")) {
											return 0;
										}
									}
									return -3;
								}
								return -4;
						}
						break;
					case "zhong":
						switch (identity2) {
							case "zhu":
								return 10;
							case "zhong":
								if (from == to) return 5;
								if (get.population("zhong") > 1) return 3;
								return 4;
							case "nei":
								if (get.population("fan") == 0 && get.population("zhong") == 1) return -2;
								if (get.population("zhong") >= 1) return Math.min(3, -situation);
								return 3;
							case "fan":
								return -8;
						}
						break;
					case "nei":
						if (identity2 == "zhu" && game.players.length == 2) return -10;
						if (from != to && identity2 != "zhu" && game.players.length == 3) return -8;
						var strategy = get.aiStrategy();
						if (strategy == 4) {
							if (from == to) return 10;
							return 0;
						}
						var num;
						switch (identity2) {
							case "zhu":
								if (strategy == 6) return -1;
								if (strategy == 5) return 10;
								if (to.hp <= 0) return 10;
								if (get.population("fan") == 1) {
									var fan;
									for (var i = 0; i < game.players.length; i++) {
										if (game.players[i].identity == "fan") {
											fan = game.players[i];
											break;
										}
									}
									if (fan) {
										if (to.hp > 1 && to.hp > fan.hp && to.countCards("he") > fan.countCards("he")) {
											return -3;
										}
									}
									return 0;
								} else {
									if (situation > 1 || get.population("fan") == 0) num = 0;
									else num = get.population("fan") + Math.max(0, 3 - game.zhu.hp);
								}
								if (strategy == 2) num--;
								if (strategy == 3) num++;
								return num;
							case "zhong":
								if (strategy == 5) return Math.min(0, -situation);
								if (strategy == 6) return Math.max(-1, -situation);
								if (get.population("fan") == 0) num = -5;
								else if (situation <= 0) num = 0;
								else if (game.zhu && game.zhu.hp < 2) num = 0;
								else if (game.zhu && game.zhu.hp == 2) num = -1;
								else if (game.zhu && game.zhu.hp <= 2 && situation > 1) num = -1;
								else num = -2;
								if (strategy == 2) num--;
								if (strategy == 3) num++;
								return num;
							case "nei":
								if (from == to) return 10;
								if (from.ai.friend.includes(to)) return 5;
								if (get.population("fan") + get.population("zhong") > 0) return 0;
								return -5;
							case "fan":
								if (strategy == 5) return Math.max(-1, situation);
								if (strategy == 6) return Math.min(0, situation);
								if ((game.zhu && game.zhu.hp <= 2 && situation < 0) || situation < -1) num = -3;
								else if (situation < 0 || get.population("zhong") == 0) num = -2;
								else if ((game.zhu && game.zhu.hp >= 4 && situation > 0) || situation > 1) num = 1;
								else num = 0;
								if (strategy == 2) num++;
								if (strategy == 3) num--;
								return num;
						}
						break;
					case "fan":
						switch (identity2) {
							case "zhu":
								if (get.population("nei") > 0) {
									if (situation == 1) return -6;
									if (situation > 1) return -5;
								}
								return -8;
							case "zhong":
								if (game.zhu.hp >= 3 && to.hp == 1) {
									return -10;
								}
								return -7;
							case "nei":
								if (get.population("fan") == 1) return 0;
								if (get.population("zhong") == 0) return -2;
								if (game.zhu && game.zhu.hp <= 2 && game.zhu.identityShown) return -1;
								return 3;
							case "fan":
								return 5;
						}
				}
			}
			//正常身份模式态度
			if (!game.zhu) {
				if (from.identity == "nei" || to.identity == "nei" || from.identity == "commoner" || to.identity == "commoner") return -1;
				if (from.identity == to.identity) return 6;
				return -6;
			}
			var situation = get.situation();
			var identity = from.identity;
			var identity2 = to.identity;
			if (identity2 == "zhu" && !to.isZhu) {
				identity2 = "zhong";
				if (from == to) return 10;
			}
			if (from != to && to.identity == "nei" && to.ai.shown < 1 && (to.ai.identity_mark == "fan" || to.ai.identity_mark == "zhong")) {
				identity2 = to.ai.identity_mark;
			}
			if (from.identity != "nei" && from.identity != "commoner" && from != to && get.population("fan") == 0 && identity2 == "zhong") {
				for (var i = 0; i < game.players.length; i++) {
					if (game.players[i].identity == "nei" && game.players[i].ai.identity_mark == "zhong" && game.players[i].ai.shown < 1) {
						identity2 = "nei";
						break;
					} else if (game.players[i].identity == "commoner" && game.players[i].ai.identity_mark == "zhong" && game.players[i].ai.shown < 1) {
						identity2 = "commoner";
						break;
					}
				}
			}
			var zhongmode = false;
			if (!game.zhu.isZhu) {
				zhongmode = true;
			}
			switch (identity) {
				case "zhu":
					switch (identity2) {
						case "zhu":
							return 10;
						case "zhong":
						case "mingzhong":
							return 6;
						case "nei":
							if (game.players.length == 2) return -10;
							if (to.identity == "zhong") return 0;
							if (get.population("fan") == 0) {
								if (to.ai.identity_mark == "zhong" && to.ai.shown < 1) return 0;
								return -0.5;
							}
							if (zhongmode && to.ai.sizhong && to.ai.shown < 1) return 6;
							if (get.population("fan") == 1 && get.population("nei") == 1 && game.players.length == 3) {
								var fan;
								for (var i = 0; i < game.players.length; i++) {
									if (game.players[i].identity == "fan") {
										fan = game.players[i];
										break;
									}
								}
								if (fan) {
									if (to.hp > 1 && to.hp > fan.hp && to.countCards("he") > fan.countCards("he")) {
										return -3;
									}
								}
								return 0;
							}
							if (situation > 1) return 0;
							return Math.min(3, get.population("fan"));
						case "fan":
							if (get.population("fan") == 1 && get.population("nei") == 1 && game.players.length == 3) {
								var nei;
								for (var i = 0; i < game.players.length; i++) {
									if (game.players[i].identity == "nei") {
										nei = game.players[i];
										break;
									}
								}
								if (nei) {
									if (nei.hp > 1 && nei.hp > to.hp && nei.countCards("he") > to.countCards("he")) {
										return 0;
									}
								}
								return -3;
							}
							return -4;
						case "commoner":
							if (to.identity == "zhong") return 0;
							if (get.population("fan") == 0) {
								if (to.ai.identity_mark == "zhong" && to.ai.shown < 1) return 0;
								return -0.5;
							}
							if (zhongmode && to.ai.sizhong && to.ai.shown < 1) return 6;
							if (game.players.length == 3) {
								var fan;
								for (var i = 0; i < game.players.length; i++) {
									if (game.players[i].identity == "fan") {
										fan = game.players[i];
										break;
									}
								}
								if (fan) {
									if (to.hp > 1 && to.hp > fan.hp && to.countCards("he") > fan.countCards("he")) {
										return -3;
									}
								}
								return 3;
							}
							if (situation < 0 && game.zhu && game.zhu.hp <= 2) return -3.8;
							return Math.max(-4, 2 - get.population("fan"));
					}
					break;
				case "zhong":
				case "mingzhong":
					switch (identity2) {
						case "zhu":
							return 10;
						case "zhong":
						case "mingzhong":
							return 4;
						case "nei":
							if (get.population("fan") == 0) return -2;
							if (zhongmode && to.ai.sizhong && to.ai.shown < 1) return 6;
							return Math.min(3, -situation);
						case "fan":
							return -8;
						case "commoner":
							return Math.min(3, Math.max(-3, situation - 0.2));
					}
					break;
				case "nei":
					if (identity2 == "zhu" && game.players.length == 2) return -10;
					if (from != to && identity2 != "zhu" && identity2 != "commoner" && game.players.length == 3) return -8;
					var strategy = get.aiStrategy();
					if (strategy == 4) {
						if (from == to) return 10;
						return 0;
					}
					var num;
					switch (identity2) {
						case "zhu":
							if (strategy == 6) return -1;
							if (strategy == 5) return 10;
							if (to.hp <= 0) return 10;
							if (get.population("fan") == 1) {
								var fan;
								for (var i = 0; i < game.players.length; i++) {
									if (game.players[i].identity == "fan") {
										fan = game.players[i];
										break;
									}
								}
								if (fan) {
									if (to.hp > 1 && to.hp > fan.hp && to.countCards("he") > fan.countCards("he")) {
										return -1.7;
									}
								}
								return 0;
							} else {
								if (situation > 1 || get.population("fan") == 0) num = 0;
								else num = get.population("fan") + Math.max(0, 3 - game.zhu.hp);
							}
							if (strategy == 2) num--;
							if (strategy == 3) num++;
							return num;
						case "zhong":
							if (strategy == 5) return Math.min(0, -situation);
							if (strategy == 6) return Math.max(-1, -situation);
							if (get.population("fan") == 0) num = -5;
							else if (situation <= 0) num = 0;
							else if (game.zhu && game.zhu.hp < 2) num = 0;
							else if (game.zhu && game.zhu.hp == 2) num = -1;
							else if (game.zhu && game.zhu.hp <= 2 && situation > 1) num = -1;
							else num = -2;
							if (zhongmode && situation < 2) {
								num = 4;
							}
							if (strategy == 2) num--;
							if (strategy == 3) num++;
							return num;
						case "mingzhong":
							if (zhongmode) {
								if (from.ai.sizhong == undefined) {
									from.ai.sizhong = Math.random() < 0.5;
								}
								if (from.ai.sizhong) return 6;
							}
							if (strategy == 5) return Math.min(0, -situation);
							if (strategy == 6) return Math.max(-1, -situation);
							if (get.population("fan") == 0) num = -5;
							else if (situation <= 0) num = 0;
							else num = -3;
							if (strategy == 2) num--;
							if (strategy == 3) num++;
							return num;
						case "nei":
							if (from == to) return 10;
							if (from.ai.friend.includes(to)) return 5;
							if (get.population("fan") + get.population("zhong") > 0) return 0;
							return -5;
						case "fan":
							if (strategy == 5) return Math.max(-1, situation);
							if (strategy == 6) return Math.min(0, situation);
							if ((game.zhu && game.zhu.hp <= 2 && situation < 0) || situation < -1) num = -3;
							else if (situation < 0 || get.population("zhong") + get.population("mingzhong") == 0) num = -2;
							else if ((game.zhu && game.zhu.hp >= 4 && situation > 0) || situation > 1) num = 1;
							else num = 0;
							if (strategy == 2) num++;
							if (strategy == 3) num--;
							return num;
						case "commoner":
							if (game.players.length <= 4) return 5;
							return Math.min(Math.max(-situation, -2), 2);
					}
					break;
				case "fan":
					switch (identity2) {
						case "zhu":
							if (get.population("nei") > 0) {
								if (situation == 1) return -6;
								if (situation > 1) return -5;
							}
							return -8;
						case "zhong":
							if (!zhongmode && game.zhu.hp >= 3 && to.hp == 1) {
								return -10;
							}
							return -7;
						case "mingzhong":
							return -5;
						case "nei":
							if (zhongmode && to.ai.sizhong) return -7;
							if (get.population("fan") == 1) return 0;
							if (get.population("zhong") + get.population("mingzhong") == 0) return -7;
							if (game.zhu && game.zhu.hp <= 2) return -1;
							return Math.min(3, situation);
						case "fan":
							return 5;
						case "commoner":
							return 2 * get.population("fan") - 3;
					}
					break;
				case "commoner":
					switch (identity2) {
						case "zhu":
							if (situation > 0) return 2 * Math.min(4, to.hp + to.countCards("h") / 4 - 2);
							if (situation >= -3 && game.zhu) return to.hp - 2 + to.countCards("h") / 4; //return Math.min(-0.1,5-game.zhu.hp);
							return to.hp + to.countCards("h") / 3 - 4;
						case "zhong":
							if (situation > 0) {
								if (to.hp >= 2) return Math.min(3, Math.max(1, to.hp + to.countCards("h") / 4 - 4));
								else return 0;
							}
							return -2;
						case "nei":
							if (game.players.length == 3 && get.population("nei") == 1) return Math.min(3.5, to.hp - 1.5 + to.countCards("h") / 3) - (to.hp < (game.zhu ? game.zhu.hp : 0) ? 4 : 0);
							if (game.players.length <= 4 && get.population("nei") == 1) return Math.min(5, to.hp - 1.5 + to.countCards("h") / 3);
							if (situation > 0) return -3;
							return 0;
						case "fan":
							if (situation < 0) return to.hp + to.countCards("h") / 4 - 1.7 * get.population("fan") + 2;
							else if (situation == 0) return 0;
							return 0.55 * get.population("fan") - 2.1;
						case "commoner":
							return from == to ? 10 : to.hp <= 2 ? -2 : 0;
					}
					break;
			}
		},
		situation: function (absolute) {
			var i, j, player;
			var zhuzhong = 0,
				total = 0,
				zhu,
				fan = 0;
			for (i = 0; i < game.players.length; i++) {
				player = game.players[i];
				var php = player.hp;
				if (player.hasSkill("benghuai") && php > 4) {
					php = 4;
				} else if (php > 6) {
					php = 6;
				}
				j = player.countCards("h") + player.countCards("e") * 1.5 + php * 2;
				if (player.identity == "zhu") {
					zhuzhong += j * 1.2 + 5;
					total += j * 1.2 + 5;
					zhu = j;
				} else if (player.identity == "zhong" || player.identity == "mingzhong") {
					zhuzhong += j * 0.8 + 3;
					total += j * 0.8 + 3;
				} else if (player.identity == "fan") {
					zhuzhong -= j + 4;
					total += j + 4;
					fan += j + 4;
				}
			}
			if (absolute) return zhuzhong;
			var result = parseInt(10 * Math.abs(zhuzhong / total));
			if (zhuzhong < 0) result = -result;
			if (!game.zhong) {
				if (zhu < 12 && fan > 30) result--;
				if (zhu < 6 && fan > 15) result--;
				if (zhu < 4) result--;
			}
			return result;
		},
		insightResult: function (from, to) {
			var friend = "friend",
				enemy = "enemy";
			if (from.identity == "nei") return to.identity;
			if (to.identity == "nei") return friend;
			if (from.ai.stratagemCamouflage || to.ai.stratagemCamouflage) return enemy;
			if (from.identity == to.identity || (from.identity == "zhu" && to.identity == "zhong") || (from.identity == "zhong" && to.identity == "zhu")) return friend;
			return enemy;
		},
	},
	game:{
		characterVBT:character,
		vbtUT:vbtUT,
		vbtUI:vbtUI,
		vbtUI2:UIRosetta,
		dataVbt:dataVbt,
		checkResult: function () {
			var me = game.me._trueMe || game.me;
			let save = game.vbtUT.getSave();
			if(get.population("fan")<1){
				let next = game.createEvent("vbtRoundEnd");
				//旧版是 6 段 Step Content；全部是同步调用（clearArena / endRound / 存档写入），合并为单个 Async Content
				next.setContent(async function(){
					const save = game.vbtUT.getSave();
					let won = false;
					if(save.hurdles.num>6){
						won = true;
						let used = save.characters.used;
						console.log(save.hurdles);
						save.match.win++;
						if(used.length >= save.maxChars.length) save.maxChars = used;
						if(used.length <= save.minChars.length || save.minChars.length === 0) save.minChars = used;
						//通关后回滚到可开始新一局的状态：否则下次进入仍显示“继续模拟”，
						//hurdles.num 停在 7 会导致 list[7] 越界，或重复结算终关刷胜场
						save.isStart = false;
						save.characters = {
							used: [],
							remain: [],
							all: [],
						};
						save.hurdles = {
							num: 0,
							list: [],
						};
						save.buff = [];
						save.hiring = [];
						game.vbtUT.updateSave();
						game.over(true);
					} else if(save.hurdles.num===2){
						save.buff.push("gainMaxHpPassed");
						game.vbtUT.updateSave();
					} else if(save.hurdles.num===0){
						save.buff.push("drawInStart");
						game.vbtUT.updateSave();
					}
					game.clearArena();
					game.vbtUT.endRound();
					if (!won) {
						let newbuff = game.vbtUT.getNewBuff();
						save.buff.push(...newbuff);
						game.vbtUT.updateSave();
					}
					if(_status.paused2===false) game.pause2();
					_status.over = true;
				})
			} else if(get.population("zhong") + get.population("zhu") < 1){
				game.over(false);
				save.isStart = false;
				save.match.lose++;
				game.vbtUT.updateSave();
			}
		},
		showIdentity: function (me) {
			for (var i = 0; i < game.players.length; i++) {
				// if(me===false&&game.players[i]==game.me) continue;
				game.players[i].node.identity.classList.remove("guessing");
				game.players[i].identityShown = true;
				game.players[i].ai.shown = 1;
				game.players[i].setIdentity(game.players[i].identity);
				if (game.players[i].special_identity) {
					game.players[i].node.identity.firstChild.innerHTML = get.translation(game.players[i].special_identity + "_bg");
				}
				if (game.players[i].identity == "zhu") {
					game.players[i].isZhu = true;
				}
			}
			if (_status.clickingidentity) {
				for (var i = 0; i < _status.clickingidentity[1].length; i++) {
					_status.clickingidentity[1][i].delete();
					_status.clickingidentity[1][i].style.transform = "";
				}
				delete _status.clickingidentity;
			}
		},
	},
	//引擎按 characterPack 注册模式武将包（会并入 lib.characterPack）；
	//character 是 importModeConfig 的通用字段，这里与 characterPack 共用同一份数据
	character: character,
	card: {},
	characterPack: {
		vbtBoss:character,
	},
	cardPack: {},
	//菜单「其它 → 帮助」条目：内容直接读 mode/VectorBreakthrough/help/vbt.txt
	help: {
		VectorBreakthrough: {
			mount(container: Element) {
				const pre = document.createElement("pre");
				pre.style.cssText = "white-space: pre-wrap; line-height: 1.6; font-size: 16px;";
				pre.textContent = "正在加载玩法介绍…";
				container.appendChild(pre);
				fetch(`${lib.assetURL}extension/WhichWay/mode/VectorBreakthrough/help/vbt.txt`)
					.then(response => response.text())
					.then(text => {
						pre.textContent = text;
					})
					.catch(() => {
						pre.textContent = "玩法介绍加载失败（mode/VectorBreakthrough/help/vbt.txt）";
					});
			},
		},
	},
	/**
	 * 模式初始化（引擎在 loadMode 中调用，此时 lib.skill 已合并本模式的技能）。
	 *
	 * 旧版把 `_gainBuff` 定义成“全局触发”的技能，但没有显式调用 `game.addGlobalSkill`；
	 * 现版本只有注册进 `lib.skill.global` 的技能才会参与 global 时机触发，
	 * 因此这里补上注册，否则「关卡增益 / 过载训练 / 友方增益」整条链路都不会生效。
	 */
	init: function () {
		game.addGlobalSkill("_gainBuff");
		//旧版靠 addMode(name, data, info2) 的第三参把配置项挂到选模式的「配置」里；
		//现版本的 meta 只能是静态元信息，而 vbtConfig 的「删除存档」要用到 game.vbtUT，
		//所以在本体加载后补写（与危机合约的做法一致）。
		if (lib.mode.VectorBreakthrough) lib.mode.VectorBreakthrough.config = vbtConfig.config;
	},
	skill: {
		...skills,
		// 上buff
		_gainBuff :{
			firstDo: true,
			silent:true,
			charlotte:true,
			trigger:{
				global:"characterAppeared",
			},
			filter(){
				return !_status.gainedBuff_Rosetta;
			},
			async content(event,trigger,player){
				_status.gainedBuff_Rosetta = true;
				// 敌军
				let enemies = game.players.filter(i=>i.identity==="fan");
				let buff = game.vbtUT.getHurdles().buff;
				let num = game.vbtUT.getHurdles().num - 1;
				if(buff[num]){
					await buff[num].content(event,trigger,player,enemies);
				}
				// 过载训练
				if(whichWayUtil.config("vbtDif")===true){
					for(let char of game.players){
						if(char.identity==="fan"){
							char.gainMaxHp(2);
							if(game.vbtUT.getEnemies()<3) char.draw(4);
							else char.draw(2);
							char.recover(2);
							char.addSkill(["paoxiao","mashu","drlt_qianjie"]);
						} else {
							char.addSkill(["rewansha","weijing"]);
							char.gainMaxHp();
							char.recover();
							char.draw(4);
						}
					}
				}

				// 我军
				let friends = game.players.filter(i=>i.identity!=="fan");
				if(friends.length<2){
					friends[0].addSkill(["feiyang","bahu"]);
				} else if(friends.length<3){
					friends.randomGet().addSkill("olbingyi");
				} else{
					friends.randomGet().addSkill("reqicai");
				}

				let gainBuff = game.vbtUT.getGainBuff(true);
				for(let key in gainBuff.buff){
					let func = gainBuff.buff[key].content;
					await func(event,trigger,player);
				}
			},
		},

		// 开局时更新下十周年ui
		updateDecadeUI_Rosetta:{
			firstDo: true,
			silent:true,
			charlotte:true,
			trigger:{
				player:"gameDrawAfter",
			},
			async content(event, trigger, player) {
				game.vbtUI2.updateDecadeUI();
			},
		},

		// 其他技能
		chooseLoseSkill_buff:{
			silent:true,
			charlotte:true,
			trigger:{
				global: "roundStart",
			},
			filter(event, player) {
				return event.name != "phase" || game.phaseNumber == 0;
			},
			async content(event, trigger, player) {
				const targets = await player.chooseTarget(true,function (card, player, target) {
					return target!=player&&target.identity === "fan";
				}).forResult().then(r => r.targets);
				let target = targets[0];
				let skills = target.getOriginalSkills();

				const control = await player.chooseControl(skills)
					.set("prompt",`令${get.translation(target)}失去一个技能`)
					.forResult().then(r => r.control);
				target.removeSkill(control);
			},
		},

		drawIncreased_buff:{
			silent:true,
			charlotte:true,
			trigger:{player:"phaseDrawBegin2"},
			filter(event,player){
				return !event.numFixed;
			},
			async content(event, trigger, player){
				trigger.num++;
			},
		},

		drawDecreased_buff:{
			silent:true,
			charlotte:true,
			trigger:{player:"phaseDrawBegin2"},
			filter(event,player){
				return !event.numFixed;
			},
			async content(event, trigger, player){
				trigger.num--;
			},
		},

		usedShaDecreased_buff:{
			silent:true,
			charlotte:true,
			mod:{
				cardUsable(card, player, num) {
					if (card.name == "sha") return num - 1;
				},
			},
		},

		discardBydamage_buff:{
			silent:true,
			charlotte:true,
			trigger:{source:"damageEnd"},
			filter(event,player){
				return player.countCards("h")>0;
			},
			async content(event, trigger, player){
				await player.chooseToDiscard(true)
					.set("ai",card=>-get.value(card));
			},
		},

		autoswap_vbt :{
			firstDo: true,
			trigger: {
				player: ["playercontrol","chooseToUseBegin","chooseToRespondBegin","chooseToDiscardBegin","chooseToCompareBegin","chooseButtonBegin","chooseCardBegin","chooseTargetBegin","chooseCardTargetBegin","chooseControlBegin","chooseBoolBegin","choosePlayerCardBegin","discardPlayerCardBegin","gainPlayerCardBegin","chooseToMoveBegin","chooseToPlayBeatmapBegin","chooseToGiveBegin"],
			},
			forced: true,
			priority: 100,
			forceDie: true,
			popup: false,
			filter: function (event, player) {
				if (event.autochoose && event.autochoose()) return false;
				if (lib.filter.wuxieSwap(event)) return false;
				if (_status.auto || !player.isUnderControl(undefined,player._trueMe)) return false;
				return true;
			},
			async content(event, trigger, player) {
				game.swapPlayerAuto(player);
			},
		},
		feiyang: {
			trigger: { player: "phaseJudgeBegin" },
			charlotte: true,
			direct: true,
			filter: function (event, player) {
				return player.countCards("j") && player.countCards("he") > 1;
			},
			//旧版是 2 段 Step Content：选牌弃置 → 用结果弃置判定区，合并为单个 Async Content
			async content(event, trigger, player) {
				const result = await player
					.chooseToDiscard("he", 2, get.prompt("feiyang"), "弃置两张牌，然后弃置判定区里的所有牌")
					.set("logSkill", "feiyang")
					.set("ai", function (card) {
						if (_status.event.goon) return 6 - get.value(card);
						return 0;
					})
					.set(
						"goon",
						(() => {
							if (player.hasSkillTag("rejudge") && player.countCards("j") < 2) return false;
							return player.hasCard(function (card) {
								if (get.tag(card, "damage") && get.damageEffect(player, player, _status.event.player, get.natureList(card)) >= 0) return false;
								return (
									get.effect(
										player,
										{
											name: card.viewAs || card.name,
											cards: [card],
										},
										player,
										player
									) < 0
								);
							}, "j");
						})()
					)
					.forResult();
				if (result.bool) {
					await player.discardPlayerCard(player, "j", true, player.countCards("j"));
				}
			},
		},
		bahu: {
			trigger: { player: "phaseZhunbeiBegin" },
			charlotte: true,
			forced: true,
			async content(event, trigger, player) {
				await player.draw();
			},
			mod: {
				cardUsable: function (card, player, num) {
					if (card.name == "sha") return num + 1;
				},
			},
		},
	},
	translate: {
		...translate,
		zhu:"主",
		zhu2:"友",
		zhong:"友",
		fan:"敌",
		fan2:"敌",
		cai:"猜",
		zhong2:"友",

		feiyang: "飞扬",
		bahu: "跋扈",
		feiyang_info: "判定阶段开始时，若你的判定区有牌，则你可以弃置两张牌，然后弃置你判定区的所有牌。",
		bahu_info: "锁定技，准备阶段开始时，你摸一张牌。出牌阶段，你可以多使用一张【杀】。",
		vbtBoss:"矢量突破",
	},
};

/**
 * 模式配置项（旧版 `vbtConfigRosetta`，原样保留给框架接线用）。
 *
 * 注意：现版本 `src/modes/framework.ts` 的 `WHICHWAY_MODE_METAS` 目前没有把 `config` 传给
 * `lib.mode[id].config`，因此「删除存档 / 玩法介绍」两个菜单项在 `meta.config` 接线前不会出现在
 * 选模式配置里（框架文件不在本次写入范围）。
 */
export const vbtConfig = {
	translate: "矢量突破",
	config: {
		delSave:{
			name:"<button>删除存档</button>",
			clear:true,
			frequent:true,
			onclick: function () {
				if(!game.vbtUT){
					whichWayToast.showToast("请不要在其他模式执行此选项！");
					return;
				}
				//改造：不再用 confirm（本模式禁止弹窗），改为 5 秒内二次点击确认
				const now = Date.now();
				if (now < deleteSaveConfirmUntil) {
					deleteSaveConfirmUntil = 0;
					game.vbtUT.deleteSave();
					return;
				}
				deleteSaveConfirmUntil = now + 5000;
				whichWayToast.showToast("确定要删除存档吗？5 秒内再次点击「删除存档」以确认");
			},
		},
		help:{
			name:"<button>玩法介绍</button>",
			clear:true,
			frequent:true,
			onclick: function () {
				utilRosetta.getHelpDoc("vbt");
			},
		},
	},
};

/** 删除存档的二次确认截止时间（毫秒时间戳） */
let deleteSaveConfirmUntil = 0;

/** 框架默认导出：不带 name（由 registerWhichWayMode 注入模式 id） */
export default vbtRosetta;

import { lib, game, get, _status } from "noname";
import { ContractCustomGame } from "./function/game.js";
import { contractBossPackage } from "./character.js";
import { contractCustomPlayer } from "./function/player.js";
import { ContractCustomContent } from "./function/content.js";
import { whichWayUtil } from "../../utill.js";

/**
 * 危机合约#1（旧版 mode/contract/main.js 的 contractData）。
 *
 * 注意：默认导出**不带 name** —— framework 的 setMode_contract 会注入 name 后交给
 * game.import("mode", ...)；旧版的 splash / name 已由 framework 的元信息接管。
 */
const init = function () {
	// 加载css
	game.loadContractCss();

	// 创建存档（旧版 lib.config.contractSave，现走 whichWayUtil 的扩展配置）
	if (!whichWayUtil.config("contractSave")) {
		let save = {
			score: 0,
		};
		whichWayUtil.saveConfig("contractSave", save);
	}

	//初设置
	Object.defineProperty(game, "showPoint", {
		get() {
			return this._showPoint;
		},
		set(newVal) {
			this._showPoint = newVal;
			game.showPointElement.innerHTML = newVal;
			game.updateMetricsInfo();
			if (game.radarChart) game.radarChart.updateData(game.getPointType());
			return true;
		},
	});

	// 弹出帮助文档
	if (!whichWayUtil.config("contractHelpShowed")) {
		game.getHelpDoc();
		whichWayUtil.saveConfig("contractHelpShowed", true);
	}

	// 旧版通过 addMode(name, data, { config }) 注册「游玩帮助」按钮；
	// 现在模式元信息由 framework 注册（meta 未带 config），在模式本体导入后补上。
	if (lib.mode.contract) {
		lib.mode.contract.config = contractConfig;
	}

	// 旧引擎会把 importModeConfig.element.player 装到 Player 原型上；
	// 现引擎的 loadMode 只合进 lib.element.player，这里按旧行为补装一次。
	Object.defineProperties(lib.element.Player.prototype, Object.getOwnPropertyDescriptors(contractCustomPlayer));
};

const start = async function (event: any) {
	// 旧 步骤 0：暂停游戏，展示UI
	game.pause();
	game.createStartUI();
	game.hideSystemOption();
	//切歌
	game.changeContractMusic("Purification");
	// 旧 步骤 边界在 pause 后会停住，直到「开始试练」按钮调用 game.resume()
	await game.pause();

	// 旧 步骤 1
	//创建场上角色
	game.prepareArena(8);
	//改变牌堆结构
	let infoCard = lib.cardPile;
	lib.card.list = infoCard.standard.concat(infoCard.extra);
	//【封装函数】据关键词寻找到所在数组（不同版本武将切换）
	lib.seekCharacterReplace = function (name: string) {
		for (var i in lib.characterReplace) {
			var data = lib.characterReplace[i];
			if (data.includes(name)) {
				var list = data.filter((j: string) => lib.character[j]);
				break;
			}
		}
		return list || undefined;
	};

	// 初始化指标技能并添加之
	let metricsSkills = game.metricsBuff.skills;
	for (let key in metricsSkills) {
		lib.skill[key] = metricsSkills[key];
		if (Object.keys(game.metricsBuff.list).includes(key)) {
			metricsSkills[key].level = game.metricsBuff.list[key];
			// 检测subSkill
			if (metricsSkills[key].subSkill) {
				for (let key2 in metricsSkills[key].subSkill) {
					let realName = key + "_" + key2;
					metricsSkills[key].subSkill[key2].level = game.metricsBuff.list[key];
					if (
						metricsSkills[key].group &&
						(metricsSkills[key].group == realName || (Array.isArray(metricsSkills[key].group) && metricsSkills[key].group.includes(realName)))
					) {
						lib.skill[realName] = metricsSkills[key].subSkill[key2];
						delete metricsSkills[key].subSkill[key2];
						game.addGlobalSkill(realName);
					}
				}
			}
			game.addGlobalSkill(key);
		}
	}

	//修改本体的game.over函数
	const oldFunc = game.over;
	game.over = function (...args: any[]) {
		//易错点（疑似旧 bug）：args 是数组，与字符串比较恒为 false，这里原样保留
		if (args == "平局") return;
		return oldFunc.apply(this, args);
	};

	// 旧 步骤 2
	for (var i = 0; i < game.players.length; i++) {
		game.players[i].getId();
		game.players[i].setSeatNum(i + 1);
	}
	await game.chooseCharacter();

	// 旧 步骤 3
	//发牌
	var firstChoose = _status.firstAct;
	await game.gameDraw(firstChoose, function (player: any) {
		return 4;
	});

	// 旧 步骤 4
	//添加活性源石风暴
	game.generateTyphoon(game.filterPlayer((c: any) => c.getSeatNum() == 1)[0]);
	await _status.event.trigger("gameStart");

	// 旧 步骤 5
	//生成吸引信标
	await game.generateBeacon();

	// 旧 步骤 6
	game.players.forEach((c: any) => c.update());
	await game.triggerEnter();

	// 旧 步骤 7
	//修改game.swapSeat
	let old = game.swapSeat;
	game.swapSeat = function () {
		old.apply(this, arguments as any);
		game.typhoon.update();
	};

	// 旧 步骤 8
	await game.phaseLoop(_status.firstAct);
};

const contractConfig = {
	helpDoc: {
		name: "<button>游玩帮助</button>",
		clear: true,
		frequent: true,
		onclick() {
			game.getHelpDoc();
		},
	},
};

const contractData = {
	init,
	start,
	game: ContractCustomGame,
	character: contractBossPackage.character,
	translate: {
		contract_xiying: "吸引信标",
		"contract_xiying_info":
			"锁定技，<br>①【活性源石风暴】会向你移动并且到达你的位置后不会再移动。<br>②此牌离开你的装备区复制此牌并置入下家的装备区内（目标必须合法，若不合法则改为置入下家的下家直到找到一个合法的目标或者遍历所有角色），然后销毁之。",

		...contractBossPackage.translate,
	},
	skill: {
		_autoswapContract: {
			firstDo: true,
			trigger: {
				player: [
					"playercontrol",
					"chooseToUseBegin",
					"chooseToRespondBegin",
					"chooseToDiscardBegin",
					"chooseToCompareBegin",
					"chooseButtonBegin",
					"chooseCardBegin",
					"chooseTargetBegin",
					"chooseCardTargetBegin",
					"chooseControlBegin",
					"chooseBoolBegin",
					"choosePlayerCardBegin",
					"discardPlayerCardBegin",
					"gainPlayerCardBegin",
					"chooseToMoveBegin",
					"chooseToPlayBeatmapBegin",
					"chooseToGiveBegin",
				],
			},
			forced: true,
			charlotte: true,
			priority: 100,
			forceDie: true,
			popup: false,
			filter: function (event: any, player: any) {
				if (event.autochoose && event.autochoose()) return false;
				if (lib.filter.wuxieSwap(event)) return false;
				if (_status.auto || player.isUnderControl(true)) return false;
				return player.isSide(game.me);
			},
			async content(event, trigger, player) {
				game.swapPlayerAuto(player);
			},
		},
		_seeHandCard: {
			charlotte: true,
			ai: {
				viewHandcard: true,
				skillTagFilter(player: any, tag: any, arg: any) {
					if (player === arg || !player.isSide(arg)) return false;
				},
			},
		},

		// 重整 初始1轮后复活
		_contract_revive: {
			charlotte: true,
			forced: true,
			silent: true,
			forceDie: true,
			trigger: {
				player: "dieAfter",
				global: "roundStart",
			},
			filter(event: any, player: any) {
				if (event.name === "phase") return Object.keys(game.restCharacters).length > 0;
				return player.isSide(game.me);
			},
			async content(event, trigger, player) {
				if (trigger.name === "phase") {
					//revive() 会把 target 从 game.dead 移除，遍历原数组会漏掉下一个队友
					for (const target of game.dead.slice() as any[]) {
						if (target.isSide(game.me) && Object.keys(game.restCharacters).includes(target.name)) {
							game.restCharacters[target.name]--;
							player.addTip("contract_revive_time", "剩余:" + game.restCharacters[target.name] + "轮");
							if (game.restCharacters[target.name] == 0) {
								delete game.restCharacters[target.name];
								target.revive(target.maxHp);
								target.draw(3);
								target.storage.contract_revive++;
								target.removeTip("contract_revive_time");
								target.removeTip("contract_revive");
							}
						}
					}
				} else {
					if (!player.storage.contract_revive) player.storage.contract_revive = game.restRound || 1;
					game.restCharacters[player.name] = player.storage.contract_revive;
					player.addTip("contract_revive", "休整中...");
					player.addTip("contract_revive_time", "剩余:" + player.storage.contract_revive + "轮");
				}
			},
		},

		_contract_beaconCheck: {
			trigger: {
				global: "roundStart",
			},
			firstDo: true,
			charlotte: true,
			silent: true,
			forced: true,
			filter(event: any, player: any) {
				return !event.beaconCheckTriggered && !game.findPlayer((c: any) => c.countCards("e", "contract_xiying") > 0);
			},
			async content(event, trigger, player) {
				trigger.beaconCheckTriggered = true;
				game.generateBeacon();
			},
		},

		...contractBossPackage.skill,
	},
	card: {
		contract_xiying: {
			image: "ext:WhichWay/mode/contract/image/contract_xiying.png",
			audio: true,
			fullskin: true,
			type: "equip",
			subtype: "equip5",
			cardcolor: "club",
			// 不要开启 clearLose：现引擎的 lose 结算（content.ts 的 lose 步骤）本身就会为装备创建
			// lose_${name} 事件执行 onLose；再开 clearLose 会让 removeEquipTrigger 额外建一次同名事件，
			// 同一次失去装备会执行两遍 onLose（引擎 typings 也记录了这个重复执行问题），即复制两张信标。
			async onLose(event: any, trigger: any, player: any) {
				// 旧版依赖 Step Content 注入的 cards（= 事件 cards），现引擎的 lose_ 事件只带 player / card
				const cards = event.cards ?? event.card?.cards ?? [];
				for (let card of cards) {
					if (card.name === "contract_xiying") {
						function equipBeacon(target: any) {
							let o = game.createCard("contract_xiying", "heart", 13);
							if (!target.isDisabled(5)) target.equip(o);
							else if (target !== event.player) {
								equipBeacon(target.next);
							} else {
								if (!target.isDisabled(5)) target.equip(o);
							}
						}

						equipBeacon(event.player.next);
						card.fix();
						card.remove();
						card.destroyed = true;
						game.log(card, "被销毁了");
						game.typhoon.update();
					}
				}
			},
			loseDelay: false,
			ai: {
				value: function (card: any, player: any) {
					return -10;
				},
				equipValue: function (card: any, player: any) {
					return -10;
				},
				basic: {
					equipValue: -1,
					order: (card: any, player: any) => {
						const equipValue = get.equipValue(card, player) / 20;
						return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
					},
					useful: 2,
					value: (card: any, player: any, index: number, method: any) => {
						return -1;
					},
				},
				result: {
					target: (player: any, target: any, card: any) => get.equipResult(player, target, card),
				},
			},
			enable: true,
			selectTarget: -1,
			filterTarget: (card: any, player: any, target: any) => player == target && target.canEquip(card, true),
			modTarget: true,
			allowMultiple: false,
			async content(event, trigger, player) {
				const { card, target } = event;
				if (!card?.cards.some((c: any) => get.position(c, true) !== "o")) {
					await target.equip(card);
				}
			},
			toself: true,
		},
	},
	element: {
		content: ContractCustomContent,
		player: contractCustomPlayer,
		card: {},
		event: {},
	},
	get: {
		rawAttitude: function (from: any, to: any) {
			if (from.side == to.side) return 10;
			return -10;
		},
	},
	help: {},
};

export default contractData;

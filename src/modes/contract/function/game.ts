import { lib, game, ui, get, _status } from "noname";
import { contractMaps } from "../maps.js";
import { contractBossPackage } from "../character.js";
import { metricsSkill } from "../metricsSkill.js";
import { whichWayFile } from "../../../file.js";
import { whichWayUtil } from "../../../utill.js";

/**
 * 危机合约的模式级自定义 game 对象（旧版 mode/contract/function/game.js）。
 *
 * loadMode 会把这些键直接挂到全局 game 上（game.loadContractCss / game.typhoon / ...），
 * 因此这里是「模式运行时状态 + 自定义方法」的集合，语义与旧版一致（含旧版遗留写法）。
 */
export const ContractCustomGame = {
	/*
	 * 用于debug
	 */
	debug: {
		disableEquipSlot(player: any, num = 1) {
			let equips = ["equip1", "equip2", "equip3", "equip4", "equip5"].randomGets(4);
			equips.forEach((i: string) => player.disableEquip(i));
		},
	},

	/*
	 * 休整中的角色
	 */
	restCharacters: {},

	/*
	 * 休整轮数起始值
	 */
	restRound: 1,

	/*
	 * 雷达图
	 */
	radarChart: undefined,

	/*
	 * @type {string[]}
	 */
	showSystem: ["选项", "♫"],

	/*
	 * 系统菜单中原本被隐藏的菜单项
	 */
	systemHide: [],

	/*
	 * 预设的一些数据
	 */
	contractMaps: contractMaps,

	/*
	 * 选择的指标
	 */
	metricsChoose: [],

	/*
	 * 指标信息容器
	 */
	metricsInfoContainer: undefined,

	/*
	 * 指标表格
	 */
	metricsTable: undefined,

	/*
	 * 指标分数
	 */
	_showPoint: 0,

	/*
	 * 指标分数
	 */
	showPoint: 0,

	/*
	 * 武将包
	 */
	contractBossPackage: contractBossPackage,

	/*
	 * 显示分数的元素
	 */
	showPointElement: undefined,

	/*
	 * 指标的buff
	 */
	metricsBuff: {
		/*
		 * 选的buff列表
		 */
		list: {},

		/*
		 * 所有的buff的技能
		 */
		skills: metricsSkill,

		/*
		 * 禁用的技能标签
		 */
		banSkillTag: [],
		/*
		 * 初始体力值减少系数
		 */
		startHpPer: 0,
		/*
		 * 初始体力上限减少系数
		 */
		startMaxHpPer: 0,
	},

	/*
	 * 敌人
	 */
	contractEnemy: ["boss_hunlingwoliumrfz", "boss_aiguozhemrfz", "boss_lingzhangmrfz", "boss_teleixiyamrfz"],

	/*
	 * 源石风暴
	 */
	typhoon: undefined,

	getHelpDoc() {
		//防止重复点击叠多个帮助浮层
		if (document.querySelector(".contract-help-container") || (this as any)._contractHelpDocPending) return;
		(this as any)._contractHelpDocPending = true;
		const container = document.createElement("div");
		container.className = "contract-help-container";
		container.style.cssText = "\n        position: fixed;\n        top: 20px;\n        left: 20px;\n        right: 20px;\n        bottom: 20px;\n        background: white;\n        overflow: auto;\n        box-shadow: 0 0 10px rgba(0,0,0,0.3);\n        z-index: 9999;\n    ";
		container.style.display = "none";

		const closeBtn = document.createElement("button");
		closeBtn.textContent = "×";
		closeBtn.style.cssText = "\n        position: fixed;\n        right: 35px;\n        top: 30px;\n        width: 40px;\n        height: 40px;\n        border: none;\n        background: #ff4444;\n        color: white;\n        border-radius: 50%;\n        font-size: 24px;\n        cursor: pointer;\n        z-index: 10000;\n        transition: 0.3s;\n    ";

		// 保持原有的hover效果和点击事件
		closeBtn.onmouseover = () => (closeBtn.style.background = "#ff0000");
		closeBtn.onmouseout = () => (closeBtn.style.background = "#ff4444");
		const cleanup = () => {
			(this as any)._contractHelpDocPending = false;
			container.remove();
		};
		closeBtn.onclick = cleanup;

		let imgBox = ui.create.div(".contract-help", container);
		const img = new Image();
		img.src = whichWayFile.compileAbsolutePath("extension/WhichWay/mode/contract/image/help.png");
		img.style.width = "100%";

		img.onload = () => {
			(this as any)._contractHelpDocPending = false;
			container.style.display = "";
			container.appendChild(closeBtn);
		};

		imgBox.appendChild(img);
		document.body.appendChild(container);

		img.onerror = () => {
			console.error("图片加载失败");
			cleanup();
		};
	},

	/*
	 * 生成活性源石风暴
	 * @param {Player} target - 生成源石风暴的目标角色
	 * @param {number} range - 生成源石风暴的范围
	 * @param {number} loseNum - 流失体力数
	 *
	 * @return {HTMLElement} - 源石风暴
	 */
	generateTyphoon(target: any, range?: number, loseNum?: number) {
		const typhoon: any = ui.create.div(".contract-typhoon", target);
		let dialog: any = null; // 对话框引用
		let closeHandler: any = null; // 对话框全局点击关闭监听
		const closeDialog = () => {
			dialog?.remove();
			dialog = null;
			if (closeHandler) document.removeEventListener("click", closeHandler);
			closeHandler = null;
		};

		// 十周年UI适配
		if (lib.config["extension_十周年UI_enable"]) {
			const rect = target.node.campWrap.getBoundingClientRect();
			typhoon.style.left = rect.width / 2 + "px";
		}

		// 点击事件处理
		const handleClick = (e: any) => {
			e.stopPropagation();

			// 如果已有对话框则关闭
			if (dialog) {
				closeDialog();
				return;
			}

			// 创建对话框
			const typhoonRect = typhoon.getBoundingClientRect();
			dialog = ui.create.div(".typhoon-dialog", document.body, {
				width: "150px",
				height: "130px",
				position: "absolute",
				left: typhoonRect.left + window.scrollX - 50 + "px",
				transform: "translateY(-100%)",
				pointerEvents: "auto",
				zIndex: 9999,
				backgroundColor: "rgba(0, 0, 0, 0.8)",
				borderRadius: "10px",
			});

			const dialogRect = dialog.getBoundingClientRect();

			dialog.style.top = typhoonRect.top + window.scrollY + typhoonRect.height + dialogRect.height + "px";

			// 对话框内容
			dialog.innerHTML = "【活性源石风暴】<br>·影响范围：距离小于" + (range || 2) + "的角色<br>·效果：回合开始时流失" + (loseNum || 1) + "点体力";

			// 全局点击关闭
			closeHandler = (e: any) => {
				if (dialog && !dialog.contains(e.target)) closeDialog();
			};
			setTimeout(() => document.addEventListener("click", closeHandler));
		};

		typhoon.addEventListener("click", handleClick);

		// 设置当前角色
		typhoon.currentPlayer = target;

		// 流失体力数
		typhoon.loseNum = loseNum || 1;

		// 设置受影响的角色
		typhoon.influence = [];
		typhoon.range = range || 2;
		typhoon.setRange = function (num: number) {
			this.range = num;
			this.update();
		};

		game.players.forEach((char: any) => {
			if (get.distance(target, char) < typhoon.range) typhoon.influence.push(char);
		});

		//更新
		typhoon.update = function () {
			this.influence = [];
			game.players.forEach((char: any) => {
				if (get.distance(target, char) < typhoon.range) typhoon.influence.push(char);
			});

			let next = this.getPath()[0];
			this.nextTarget = next;

			//有预警就先删掉
			let old = document.querySelector(".contract-typhoonPredict");
			old?.remove();

			//绘制预警
			if (this.currentPlayer !== next && next) {
				const typhoonPredict = ui.create.div(".contract-typhoonPredict", next);
				if (lib.config["extension_十周年UI_enable"]) {
					const rect = next.node.campWrap.getBoundingClientRect();
					typhoonPredict.style.left = rect.width / 2 + "px";
				}
			}

			// 检查座位号是否正确
			if (typhoon.currentPlayer.getSeatNum() !== typhoon.seat) {
				let moveTarget = game.findPlayer((c: any) => c.getSeatNum() === typhoon.seat);
				typhoon.moveTo(moveTarget);
			}
		};

		//获取路径
		typhoon.getPath = function () {
			let findPath = function (clockwise: boolean) {
				let beacon = game.findPlayer((char: any) => char.countCards("e", "contract_xiying") > 0);
				let target = typhoon.currentPlayer;
				let cache = [];
				if (!beacon || !target) return game.filterPlayer((c: any) => c.getSeatNum() == 1);
				if (target === beacon) return [target];
				while (true) {
					if (target !== beacon) {
						target = target[clockwise ? "next" : "previous"];
						cache.push(target);
					} else break;
				}
				return cache;
			};

			let clockwise = findPath(true);
			let anticlockwise = findPath(false);
			return clockwise.length > anticlockwise.length ? anticlockwise : clockwise;
		};
		typhoon.nextTarget = typhoon.getPath()[0];
		typhoon.seat = target.getSeatNum();

		typhoon.moveTo = function (char: any) {
			this.cleanup();
			game.generateTyphoon(char, this.range, this.loseNum);
		};

		typhoon.next = function () {
			this.cleanup();
			game.generateTyphoon(this.currentPlayer.next, this.range, this.loseNum);
		};

		typhoon.previous = function () {
			this.cleanup();
			game.generateTyphoon(this.currentPlayer.previous, this.range, this.loseNum);
		};

		// 增强清理函数
		typhoon.cleanup = function () {
			closeDialog();
			typhoon.removeEventListener("click", handleClick);
			typhoon.remove();
		};

		this.typhoon = typhoon;

		typhoon.update();

		return typhoon;
	},

	/*
	 * 生成【吸引信标】
	 */
	generateBeacon() {
		const next = game.createEvent("generateBeacon");
		next.setContent(async function (event: any, trigger: any, player: any) {
			while (true) {
				let beacon = game.createCard("contract_xiying", "heart", 13);
				let cache: Array<{ player: any; card: any }> = [];
				for (let char of game.players) {
					const cards = await char
						.chooseCard()
						.set("prompt", "【争夺信标】:是否展示一张手牌？")
						.set("prompt2", "游戏开始时，所有角色可以同时展示一张手牌，然后将所有因此展示的牌置入弃牌堆，若[展示的牌中有唯一最大的/没有展示的牌]，[展示此牌的角色将【吸引信标】/将【吸引信标】]置入[任意角色/一号位]的宝具栏，否则重复这个流程")
						.set("ai", (card: any) => {
							let player = get.player();
							let all = game.players
								.slice()
								.filter((c: any) => c.side == player.side)
								.map((c: any) => c.getCards("h"))
								.flat()
								.sort((a: any, b: any) => get.number(b) - get.number(a));
							let maxCard = all
								.filter((card: any) => get.number(card) === get.number(all[0]))
								.sort((a: any, b: any) => get.value(a, player) - get.value(b, player));
							return card === maxCard[0] ? 1 : -1;
						})
						.forResult().then(r => r.cards);
					if (cards?.length > 0) cache.push({ player: char, card: cards[0] });
				}

				if (cache.length === 0) {
					let seatTarget = game.findPlayer((c: any) => c.dataset.position == 0);
					seatTarget.equip(beacon);
					return;
				}

				var dialog: any = ui.create.dialog("【吸引信标】争夺", cache.map(item => item.card));
				dialog.videoId = lib.status.videoId++;

				function isMax(cards: any[]) {
					let tmp = cards.slice().sort((a: any, b: any) => get.number(b) - get.number(a));
					return tmp.filter((card: any) => get.number(card) === get.number(tmp[0]));
				}

				let links = ui.dialog.buttons.slice().map((i: any) => i.link);
				let maxCardLinks = isMax(links);
				let target: any;

				for (var i = 0; i < cache.length; i++) {
					let showstr = get.translation(cache[i].player.name);
					if (maxCardLinks.includes(dialog.buttons[i].link)) {
						target = cache[i].player;
						showstr = showstr + "(最大)";
					}
					dialog.buttons[i].querySelector(".info").innerHTML = showstr;
				}

				let { promise, resolve } = Promise.withResolvers();
				setTimeout(() => {
					dialog.remove();
					resolve();
				}, 2000);
				await promise;

				for (const item of cache) {
					game.cardsDiscard(item.card);
				}
				ui.updatehl();

				let maxCard = isMax(cache.map(item => item.card));
				if (maxCard.length === 1 && target) {
					const targets = await target
						.chooseTarget(true)
						.set("prompt", "请将【吸引信标】置入一名角色的装备区")
						.set("ai", (target: any) => get.attitude2(target) < 0)
						.set("filterTarget", (card: any, player: any, target: any) => target.canEquip(beacon))
						.forResult().then(r => r.targets);
					if (targets && targets.length) {
						targets[0].equip(beacon);
					}
					return;
				} else if (!target) return;
			}
		});
		return next;
	},

	chooseCharacter() {
		const next = game.createEvent("chooseCharacter");
		next.showConfig = true;
		next.setContent(async function (event: any, trigger: any, player: any) {
			// 旧 步骤 0
			await event.trigger("chooseCharacterBegin");

			// 旧 步骤 1：修改武将数据
			for (let name in lib.character) {
				let info = lib.character[name];
				if (lib.filter.characterDisabled(name)) continue;

				// 去除被ban的技能
				let banSkillTag = game.metricsBuff.banSkillTag;
				for (let skill of info.skills) {
					let skillInfo = lib.skill[skill];
					if (skillInfo && !skillInfo.ContractBossSkill && banSkillTag.some((tag: string) => Object.keys(skillInfo).includes(tag))) info.skills.remove(skill);
				}
				//禁止隐匿
				info.hasHiddenSkill = false;
			}

			// 旧 步骤 2
			ui.arena.classList.add("choose-character");
			//敌友分布
			for (var i = 0; i < game.players.length; i++) {
				let current = game.players[i];
				let friendSeat = [0, 1, 2, 3];
				if (friendSeat.includes(i)) {
					current.side = true;
				} else current.side = false;
			}
			var firstChoose = game.me;
			_status.firstAct = firstChoose;
			while (true) {
				firstChoose.node.name.innerHTML = get.verticalStr(get.cnNumber(Number(firstChoose.dataset.position) + 1, true) + "号位");
				firstChoose = firstChoose.next;
				if (firstChoose == _status.firstAct) break;
			}
			for (var i = 0; i < game.players.length; i++) {
				if (game.players[i].side == game.me.side) {
					game.players[i].node.identity.firstChild.innerHTML = "友";
					game.players[i].identity = "friend";
				} else {
					game.players[i].node.identity.firstChild.innerHTML = "敌";
					game.players[i].identity = "enemy";
				}
				game.players[i].node.identity.dataset.color = game.players[i].side + "zhu";
			}
			//定义武将列表
			event.characterList = [];
			for (var i in lib.character) {
				var info = lib.character[i];
				if (lib.filter.characterDisabled(i)) continue;
				event.characterList.push(i);
			}

			// 旧 步骤 3
			let choiceNum = game.players.filter(i => i.side === game.me.side).length;
			var list = event.characterList.randomGets(40);
			let prompt: any;
			if (game.metricsBuff.banSkillTag.length) {
				let translate: any = {
					persevereSkill: "持恒技",
					juexingji: "觉醒技",
				};
				prompt = game.metricsBuff.banSkillTag.map((i: string) => translate[i]).join("、");
			}
			var str = "请选择友方角色(共" + choiceNum + "名)";
			if (prompt) str += "<br>带有" + prompt + "标签的技能被禁用！";
			var dialog: any = ui.create.dialog(str, "hidden");
			dialog.add([list, "character"]);
			for (var button of dialog.buttons) {
				//封装成函数执行
				var func = function (node: any) {
					if (lib.seekCharacterReplace(node.link)) {
						var intro = ui.create.div(".button.replaceButton", node);
						intro[lib.experimental.symbol.itemType] = "button";
						node.node.replaceButton = intro;
						intro.innerHTML = "切换";
						intro._node = node;
						intro.addEventListener(lib.config.touchscreen ? "touchend" : "click", function (this: any) {
							_status.tempNoButton = true;
							var node = this._node;
							var list = lib.seekCharacterReplace(node._link);
							var link = node.link;
							var index = list.indexOf(link);
							if (index == list.length - 1) index = 0;
							else index++;
							link = list[index];
							node.link = link;
							node.refresh(node, link);
							func(node);
							setTimeout(function () {
								delete _status.tempNoButton;
							}, 200);
						});
					}
				};
				func(button);
			}
			event.dialog = dialog;
			const chooseEvent = game.me.chooseButton(true);
			chooseEvent.set("dialog", event.dialog);
			chooseEvent.set("onfree", true);
			chooseEvent.set("selectButton", [choiceNum, choiceNum]);
			chooseEvent.set("ai", () => Math.random());
			//定义【更换】按钮
			(ui as any).create.cheat = function () {
				_status.createControl = ui.cheat2;
				ui.cheat = ui.create.control("更换", function () {
					if (ui.cheat2 && ui.cheat2.dialog == _status.event.dialog) {
						return;
					}
					if (game.changeCoin) {
						game.changeCoin(-3);
					}
					event.characterList.randomSort();
					list = event.characterList.slice(0, 5);
					var buttons = ui.create.div(".buttons");
					var node = _status.event.dialog.buttons[3].parentNode;
					for (var i = 0; i < 5; i++) {
						_status.event.dialog.buttons[i] = ui.create.button(list[i], "character", buttons);
					}
					_status.event.dialog.content.insertBefore(buttons, node);
					for (var button of _status.event.dialog.buttons.slice(3)) {
						//封装成函数执行
						var func = function (node: any) {
							if (lib.seekCharacterReplace(node.link)) {
								var intro = ui.create.div(".button.replaceButton", node);
								intro[lib.experimental.symbol.itemType] = "button";
								node.node.replaceButton = intro;
								intro.innerHTML = "切换";
								intro._node = node;
								intro.addEventListener(lib.config.touchscreen ? "touchend" : "click", function (this: any) {
									_status.tempNoButton = true;
									var node = this._node;
									var list = lib.seekCharacterReplace(node._link);
									var link = node.link;
									var index = list.indexOf(link);
									if (index == list.length - 1) index = 0;
									else index++;
									link = list[index];
									node.link = link;
									node.refresh(node, link);
									func(node);
									setTimeout(function () {
										delete _status.tempNoButton;
									}, 200);
								});
							}
						};
						func(button);
					}
					buttons.animate("start");
					node.remove();
					game.uncheck();
					game.check();
				});
				delete _status.createControl;
			};
			if (lib.onfree) {
				lib.onfree.push(function () {
					event.dialogxx = ui.create.characterDialog("heightset");
					if (ui.cheat2) {
						ui.cheat2.animate("controlpressdownx", 500);
						ui.cheat2.classList.remove("disabled");
					}
				});
			} else {
				event.dialogxx = ui.create.characterDialog("heightset");
			}
			//定义【自由选将】按钮
			(ui as any).create.cheat2 = function () {
				ui.cheat2 = ui.create.control("自由选将", function (this: any) {
					if (this.dialog == _status.event.dialog) {
						this.dialog.close();
						_status.event.dialog = this.backup;
						this.backup.open();
						delete this.backup;
						game.uncheck();
						game.check();
						if (ui.cheat) {
							ui.cheat.animate("controlpressdownx", 500);
							ui.cheat.classList.remove("disabled");
						}
					} else {
						this.backup = _status.event.dialog;
						_status.event.dialog.close();
						_status.event.dialog = _status.event.parent.dialogxx;
						this.dialog = _status.event.dialog;
						this.dialog.open();
						game.uncheck();
						game.check();
						if (ui.cheat) {
							ui.cheat.classList.add("disabled");
						}
					}
					_status.event.dialogFreeChoose = this.dialog;
				});
				if (lib.onfree) {
					ui.cheat2.classList.add("disabled");
				}
				return ui.cheat2;
			};
			ui.create.cheat2();
			//杂项
			game.me.classList.add("selectedx");

			// 旧 步骤 3 的 chooseButton 事件在这里结算
			const result = await chooseEvent.forResult();

			// 旧 步骤 4
			if (ui.cheat) {
				ui.cheat.remove();
				delete ui.cheat;
			}
			if (ui.cheat2) {
				ui.cheat2.remove();
				delete ui.cheat2;
			}
			event.dialog.close();
			if (_status.event.dialogFreeChoose) {
				_status.event.dialogFreeChoose.close();
				delete _status.event.dialogFreeChoose;
			}
			game.addRecentCharacter(...result.links);
			let choiceChars = result.links.slice();
			event.characterList.removeArray(result.links);
			game.me.classList.remove("selectedx");
			for (let char of game.players.filter((i: any) => i.side === game.me.side)) {
				char.init(choiceChars.shift());
			}
			//AI选将
			let aiChars = game.contractEnemy.slice();
			for (var current of game.players.filter((i: any) => i.side !== game.me.side)) {
				current.init(aiChars.shift());
			}

			// 旧 步骤 5
			setTimeout(function () {
				ui.arena.classList.remove("choose-character");
			}, 500);
			await event.trigger("chooseCharacterAfter");
		});
		return next;
	},

	checkResult() {
		let save: any = whichWayUtil.config("contractSave");
		if (!save) save = { score: 0 };
		let point = 0;
		game.getPointType().forEach((i: number) => (point += i));
		point = Math.max(point, save.score);
		save.score = point;
		//若敌方角色已全部阵亡，游戏胜利
		if (!game.hasPlayer((i: any) => i.side == false)) {
			whichWayUtil.saveConfig("contractSave", save);
			game.over(true);
		}
		//若我方角色已全部阵亡，游戏失败
		if (!game.hasPlayer((i: any) => i.side == true)) {
			game.over(false);
		}
	},

	/*
	 * 获取不省略的选择的指标
	 */
	expandMetrics() {
		let realChoose: any[] = [];
		let choose = this.metricsChoose;
		let metrics = this.contractMaps.metrics_maps;

		function findBase(id: string) {
			let info = metrics[id];
			if (info.base) {
				realChoose.add(info.base);
				findBase(info.base);
			}
			realChoose.add(id);
		}

		for (let id of choose) {
			findBase(id);
		}

		return realChoose;
	},

	/*
	 * 统计指标各项分支的分数
	 */
	getPointType() {
		let metrics = this.contractMaps.metrics_maps;
		let choose = game.expandMetrics();
		//labels: ['战略', '应变', '筹划', '技巧', '洞察', '调遣'],
		let point = [0, 0, 0, 0, 0, 0];
		choose.forEach((item: string) => {
			function setPoint(id: string) {
				let info = metrics[id];
				switch (info.type) {
					case "strategy":
						point[0] += info.point;
						break;
					case "strain":
						point[1] += info.point;
						break;
					case "plan":
						point[2] += info.point;
						break;
					case "techniques":
						point[3] += info.point;
						break;
					case "insight":
						point[4] += info.point;
						break;
					case "dispatch":
						point[5] += info.point;
						break;
				}
			}
			setPoint(item);
		});
		return point;
	},

	/*
	 * 加载所有必须的css
	 */
	loadContractCss() {
		game.getFileList("extension/WhichWay/mode/contract/css", (_: any, files: string[]) => {
			for (let i = 0; i < files.length; i++) {
				const file = files[i];
				if (file.endsWith(".css")) {
					lib.init.css("extension/WhichWay/mode/contract/css/" + file, null);
				}
			}
		});
	},

	/*
	 * 隐藏ui.system中的部分选项
	 */
	hideSystemOption() {
		ui.system.style.backgroundColor = "rgb(85 73 73 / 80%)";
		for (let page of ui.system.childNodes) {
			for (let option of page.childNodes) {
				let name = option.innerHTML;
				if (option.style.display === "none") this.systemHide.push(name);
				if (!this.showSystem.includes(name)) option.style.display = "none";
			}
		}
	},

	/*
	 * 展示ui.system中的部分选项
	 */
	showSystemOption() {
		ui.system.style.backgroundColor = "";
		ui.system.style.zIndex = "";
		// 旧引擎的 ui.menuContainer 是常驻 DOM 节点；现引擎改用 Vue 菜单，
		// 它在整局流程中可能尚未创建（引擎自身也按 `if (!ui.menuContainer)` 兜底），
		// 这里必须判空：否则会抛 TypeError 并让 contractStartGame 中断在 game.resume() 之前。
		if (ui.menuContainer) ui.menuContainer.style.zIndex = "";
		for (let page of ui.system.childNodes) {
			for (let option of page.childNodes) {
				let name = option.innerHTML;
				if (!this.systemHide.includes(name)) option.style.display = "";
			}
		}
	},

	/*
	 * 判断指标是否可选
	 */
	canChooseMetrics(target: any) {
		if (target.parentElement.classList.contains("contract-metrics-locked")) return false;

		let metrics = this.contractMaps.metrics_maps;
		let info = metrics[target.id];
		if (!info) return false;
		if (!info.base) return true;
		let bool = false;
		this.metricsTable.querySelectorAll(".contract-metrics").forEach((element: any) => {
			if (element.id === info.base) {
				if (element.parentElement.classList.contains("contract-metrics-locked")) {
					bool = true;
				}
			}
		});
		return this.metricsChoose.includes(info.base) || bool;
	},

	/*
	 * 开始游戏
	 */
	contractStartGame() {
		this.compileContractMetrics();
		this.showSystemOption();
		document.querySelector(".contract-background").remove();
		game.resume();
	},

	/*
	 * 构建指标列表，建立指标与实际效果的联系
	 */
	compileContractMetrics() {
		let metrics = this.contractMaps.metrics_maps;
		let choose = this.metricsChoose;
		for (let id of choose) {
			let info = metrics[id];
			if (info.skill) {
				if (!Array.isArray(info.skill)) info.skill = [info.skill, 1];
				this.metricsBuff.list[info.skill[0]] = info.skill[1];
			}
		}

		console.log(this.metricsBuff.list);

		return this.metricsBuff.list;
	},

	/*
	 * 创建开始界面
	 */
	createStartUI() {
		//设置ui.system以及相关dom的zIndex
		ui.system.style.zIndex = "11";
		const systemOb = game.observeSelectorAddition(["dialog", "popped", "hoverdialog", "static"], (element: any) => {
			if (_status.contractStartGame) systemOb.disconnect();
			else element.style.zIndex = "11";
		});

		const tempOb = game.observeSelectorAddition(
			["menu-container", "new-menu-container"],
			(element: any) => {
				element.style.zIndex = "11";
				tempOb.disconnect();
			}
		);

		const background = ui.create.div(".contract-background", document.body);
		const container = ui.create.div(".contract-container", background, {
			top: ui.system.clientHeight + "px",
		});
		setTimeout(() => {
			container.style.height = background.clientHeight - ui.system.clientHeight + "px";
		}, 1000);

		const record = ui.create.div(".contract-general", container, {
			width: "20%",
			height: "50%",
			left: "1%",
			top: "4%",
			display: "flex",
			flexWrap: "wrap",
		});

		const titleRecord = ui.create.div(".contract-total-title", record, {
			width: "100%",
			height: "20%",
			position: "relative",
			display: "flex",
			justifyContent: "center",
			fontSize: "larger",
		});
		titleRecord.innerHTML = "<p>圣所评喻</p>";

		const radarRecord = ui.create.div(".contract-total-record", record, {
			width: "100%",
			height: "80%",
			boxSizing: "border-box",
			overflow: "hidden",
			position: "relative",
		});

		const radarChart = this.createRadarChart({
			container: radarRecord,
			data: {
				labels: ["战略", "应变", "筹划", "技巧", "洞察", "调遣"],
				values: [0, 0, 0, 0, 0, 0],
			},
			colors: {
				grid: "rgba(0, 0, 0, 0.1)",
				fill: "rgba(255, 152, 0, 0.2)",
				stroke: "#ff9800",
			},
			fontSize: 12,
			levels: 4,
			maxValue: 200,
		});

		// 等待加载完后在更新数据，用于播放动画
		setTimeout(() => {
			radarChart.updateData([0, 0, 0, 0, 0, 0]);
		}, 1000);

		// 用于debug
		game.debug["radarChart"] = radarChart;
		game.debug["radarChart"]["test"] = () => {
			let toggle = true;
			setInterval(() => {
				game.debug.radarChart.updateData(toggle ? [0, 0, 0, 0, 0, 0] : [0.5, 0.8, 0.6, 0.9, 0.7, 0.5]);
				toggle = !toggle;
			}, 1000);
		};
		this.radarChart = radarChart;

		const historyRecord = ui.create.div(".contract-general", container, {
			width: "20%",
			height: "40%",
			left: "1%",
			bottom: "4%",
			display: "flex",
			flexWrap: "nowrap",
		});

		const historyTitle = ui.create.div(".center-text", historyRecord, {
			width: "100%",
			height: "20%",
			fontSize: "larger",
			top: "2%",
		});

		historyTitle.innerHTML = "<p>历史最高分</p>";

		const historyScore = ui.create.div(".contract-history-score .center-text", historyRecord, {
			width: "100%",
			height: "60%",
			top: "22%",
			fontSize: "xxx-large",
		});
		historyScore.innerHTML = "<p>" + (whichWayUtil.config("contractSave")?.score ?? 0) + "</p>";

		const metricsContianer = ui.create.div(".contract-general", container, {
			width: "75%",
			height: "50%",
			left: "23%",
			top: "4%",
			display: "flex",
			flexWrap: "nowrap",
			overflowX: "auto",
		});

		metricsContianer.addEventListener("wheel", function (this: any, e: any) {
			e.preventDefault();
			const delta = e.deltaX || e.deltaY * 0.5;
			this.scrollLeft += delta;
		});

		const metricsTitle = ui.create.div(".vertical-text .center-text", metricsContianer, {
			width: "5%",
			height: "100%",
			position: "relative",
			fontSize: "larger",
		});
		metricsTitle.innerHTML = "可选合约";

		const tableData = this.contractMaps.metrics;

		const table = this.createTable(tableData);
		game.metricsTable = table;

		metricsContianer.appendChild(table);

		//添加监听器
		table.addEventListener("click", (event: any) => {
			let target = event.target.classList.contains("contract-metrics") ? event.target : event.target.querySelector(".contract-metrics");
			if (target && game.canChooseMetrics(target)) {
				if (!target.parentElement.classList.contains("contract-metrics-selected")) {
					let metrics = game.contractMaps.metrics_maps;
					let info = metrics[target.id];
					if (!info) return;
					target.parentElement.classList.add("contract-metrics-selected");
					game.metricsChoose.push(target.id);
					game.showPoint += info.point;

					//判断是否有基于的指标
					if (info.base) {
						game.metricsTable.querySelectorAll(".contract-metrics").forEach((element: any) => {
							if (element.id === info.base) {
								element.parentElement.classList.remove("contract-metrics-selected");
								element.parentElement.classList.add("contract-metrics-locked");
								game.metricsChoose.remove(element.id);
							}
						});
					}
				} else {
					let metrics = game.contractMaps.metrics_maps;
					let info = metrics[target.id];
					target.parentElement.classList.remove("contract-metrics-selected");
					game.metricsChoose.remove(target.id);
					game.showPoint -= info.point;
					//判断是否有基于的指标
					if (info && info.base) {
						function setBase(info: any) {
							game.metricsTable.querySelectorAll(".contract-metrics").forEach((element: any) => {
								if (element.id === info.base) {
									element.parentElement.classList.remove("contract-metrics-locked");
									game.showPoint -= metrics[element.id].point;
									if (metrics[element.id].base) {
										setBase(metrics[element.id]);
									}
								}
							});
						}
						setBase(info);
					}
				}
			}
		});

		const metricsShowContainer = ui.create.div(".contract-general", container, {
			width: "75%",
			height: "40%",
			left: "23%",
			bottom: "4%",
			display: "flex",
			flexWrap: "wrap",
		});

		const pointTotalContainer = ui.create.div(".contract-pointTotalContainer", metricsShowContainer, {
			width: "100%",
			height: "20%",
			left: 0,
			bottom: 0,
		});

		const StartGame = ui.create.div(".contract-StartGame", pointTotalContainer, {
			width: "15%",
			height: "100%",
			left: 0,
			bottom: 0,
			display: "flex",
			flexWrap: "wrap",
			margin: "0.5%",
			position: "absolute",
			backgroundColor: "rgb(56 52 52 / 50%)",
			borderRadius: "10px",
			fontFamily: "charname",
			fontSize: "large",
			background: "linear-gradient(to right, rgba(255,255,255,0), rgba(0,0,0,0.5), rgba(255,255,255,0))",
		});
		StartGame.classList.add("center-text");
		StartGame.innerHTML = "开始试练";
		StartGame.addEventListener("mouseover", (event: any) => {
			let target = event.target;
			target.classList.add("contract-metrics-canSelected");
		});
		StartGame.addEventListener("mouseout", (event: any) => {
			let target = event.target;
			target.classList.remove("contract-metrics-canSelected");
		});
		StartGame.addEventListener("click", (event: any) => {
			_status.contractStartGame = true;
			game.contractStartGame();
		});

		const showPoint = ui.create.div(".contract-ShowPointTotal", pointTotalContainer, {
			width: "20%",
			height: "100%",
			left: "16%",
			bottom: 0,
			display: "flex",
			flexWrap: "wrap",
			margin: "0.5%",
			position: "absolute",
			fontFamily: "charname",
			fontSize: "xx-large",
			alignItems: "center",
		});
		showPoint.innerHTML = game.showPoint;
		game.showPointElement = showPoint;

		const metricsInfoContainer = ui.create.div(".contract-metricsInfoContainer", metricsShowContainer, {
			width: "99%",
			height: "75%",
			margin: "0.5%",
			left: 0,
			top: 0,
			overflow: "auto",
		});

		game.metricsInfoContainer = metricsInfoContainer;
	},

	updateMetricsInfo() {
		let metricsInfoContainer = game.metricsInfoContainer;
		let choose = this.expandMetrics();
		let infos = game.contractMaps.metrics_maps;

		// 先清空再创建
		metricsInfoContainer.replaceChildren();

		function createInfo(info: any, id: string) {
			if (metricsInfoContainer.querySelectorAll(".metricsInfo_" + id).length < 1) {
				const container = document.createElement("div");
				container.style.display = "flex";
				container.style.alignItems = "center";
				container.style.gap = "8px";
				container.style.margin = "4px 0";
				container.style.position = "relative";
				container.className = "metricsInfo_" + id;

				// 创建固定尺寸的图片
				const icon = document.createElement("img");
				icon.src = info.src;
				icon.style.width = "24px";
				icon.style.height = "24px";
				icon.alt = "info-icon";

				// 创建文字段落
				const text = document.createElement("span");
				text.textContent = "『" + info.name + "』" + info.intro;

				// 组合元素
				container.appendChild(icon);
				container.appendChild(text);
				metricsInfoContainer.appendChild(container);
			}
		}

		for (let key in infos) {
			if (choose.includes(key)) {
				// 创建容器元素
				createInfo(infos[key], key);
			}
		}
	},

	/**
	 * 创建3行N列表格
	 */
	createTable(data: any[]) {
		const table = document.createElement("table");
		Object.assign(table.style, {
			height: "80%",
			borderCollapse: "collapse",
			tableLayout: "fixed",
			boxSizing: "border-box",
		});

		table.style.width = "100%";

		const tbody = document.createElement("tbody");

		// 创建基准行用于测量
		const measureRow = document.createElement("tr");
		const measureCell = document.createElement("td");
		measureRow.appendChild(measureCell);
		tbody.appendChild(measureRow);
		table.appendChild(tbody);

		// 获取基础行高（不含内容）
		const baseRowHeight = measureCell.offsetHeight;
		tbody.removeChild(measureRow);

		data.slice(0, 3).forEach((rowData: any[], rowIndex: number) => {
			const tr = document.createElement("tr");
			tr.style.height = 100 / 3 + "%";

			rowData.forEach((cellData: any) => {
				const td = document.createElement("td");
				Object.assign(td.style, {
					position: "relative",
					padding: "0", // 清除默认padding
					boxSizing: "border-box",
					border: "1px solid #ddd",
					verticalAlign: "middle",
					overflow: "hidden",
				});

				// 内容容器（直接使用td作为容器）
				const contentBox = document.createElement("div");
				Object.assign(contentBox.style, {
					position: "absolute",
					top: "0",
					left: "0",
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					padding: "8px",
					boxSizing: "border-box",
				});

				// 动态尺寸同步函数
				const syncSize = () => {
					const cellHeight = tr.offsetHeight;
					const computedStyle = getComputedStyle(td);
					const paddingX = parseFloat(computedStyle.paddingLeft) + parseFloat(computedStyle.paddingRight);

					td.style.width = cellHeight - paddingX + "px";

					// 强制内容容器匹配尺寸
					contentBox.style.width = "calc(100% - " + paddingX + "px)";
					contentBox.style.height = cellHeight - paddingX + "px";
				};

				// 内容填充
				if (typeof cellData === "string") {
					const text = document.createElement("div");
					Object.assign(text.style, {
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis",
						width: "100%",
						textAlign: "center",
						fontSize: "small",
					});
					text.textContent = cellData;
					contentBox.appendChild(text);
				} else if (cellData?.src) {
					const img = new Image();
					img.src = cellData.src;
					img.alt = cellData.alt || "";
					img.id = cellData.id || "";
					img.classList.add("contract-metrics");
					if (cellData.listen !== false) {
						img.addEventListener("mouseover", (event: any) => {
							let target = event.target;
							let parent = target.parentElement;
							if (game.canChooseMetrics(target)) parent.classList.add("contract-metrics-canSelected");
							else parent.classList.add("contract-metrics-canNotSelected");
						});
						img.addEventListener("mouseout", (event: any) => {
							let target = event.target;
							let parent = target.parentElement;
							parent.classList.remove("contract-metrics-canSelected");
							parent.classList.remove("contract-metrics-canNotSelected");
						});
					}
					Object.assign(img.style, {
						width: "80%",
						height: "80%",
						objectFit: cellData.fit || "cover",
						display: "block",
					});
					contentBox.appendChild(img);
				}

				td.appendChild(contentBox);
				tr.appendChild(td);

				// 尺寸同步
				setTimeout(syncSize, 0);
				new ResizeObserver(syncSize).observe(tr);
			});

			tbody.appendChild(tr);
		});

		table.appendChild(tbody);

		// 全局尺寸同步
		const globalSync = () => {
			const rows = Array.from(tbody.rows);
			rows.forEach(tr => {
				const tds = Array.from(tr.cells);
				tds.forEach(td => {
					const paddingX = parseFloat(getComputedStyle(td).paddingLeft) + parseFloat(getComputedStyle(td).paddingRight);
					td.style.width = tr.offsetHeight - paddingX + "px";
				});
			});
		};

		setTimeout(globalSync, 50);
		new ResizeObserver(globalSync).observe(table);

		return table;
	},

	/*
	 * 创建自适应六边形雷达图
	 * @typedef {Object} RadarChartConfig
	 * @property {HTMLElement} container - 必须，承载雷达图的DOM元素
	 * @property {Object} data - 图表数据
	 * @property {string[]} data.labels - 维度标签数组（必须6个元素）
	 * @property {number[]} data.values - 各维度值数组（必须6个元素，范围0~maxValue）
	 * @property {Object} [colors] - 颜色配置
	 * @property {string} [colors.totalColor="#00ff00"] - 中间数字颜色
	 * @property {string} [colors.grid="#e0e0e0"] - 网格线颜色
	 * @property {string} [colors.fill="rgba(25, 118, 210, 0.3)"] - 数据区域填充色
	 * @property {string} [colors.stroke="#1976d2"] - 数据区域边框色
	 * @property {string} [colors.label="#424242"] - 标签文字颜色
	 * @property {number} [fontSize=14] - 标签字体大小（像素）
	 * @property {number} [levels=5] - 雷达图层级数
	 * @property {number} [maxValue=1] - 数据最大值（用于标准化）

	 * @typedef {Object} RadarChartInstance
	 * @property {function(number[]):void} updateData - 更新图表数据
	 * @property {function():void} resize - 手动触发重绘
	 * @property {function():void} destroy - 销毁图表实例
	 * 创建自适应雷达图实例
	 * @param {RadarChartConfig} config - 图表配置对象
	 * @returns {RadarChartInstance} 雷达图控制实例
	 * @throws {Error} 当容器无效时抛出错误
	 * @example
	 * //基本使用
	 * const chart = createRadarChart({
	 *   container: document.getElementById('chart'),
	 *   data: {
	 *     labels: ['A', 'B', 'C', 'D', 'E', 'F'],
	 *     values: [0.8, 0.6, 0.9, 0.7, 0.5, 0.8]
	 *   },
	 *   colors: {
	 *     grid: 'rgba(0, 0, 0, 0.1)',
	 *     fill: 'rgba(255, 152, 0, 0.2)',
	 *     stroke: '#ff9800',
	 * 	   totalColor: '#00ff00'
	 *   }
	 * });
	 *
	 * //更新数据
	 * chart.updateData([0.9, 0.7, 0.8, 0.6, 0.9, 0.7]);
	 */
	createRadarChart(config: any) {
		const {
			container = document.body,
			data = { labels: [], values: [] },
			colors = {
				grid: "#e0e0e0",
				fill: "rgba(25, 118, 210, 0.3)",
				stroke: "#1976d2",
				label: "#424242",
				totalColor: "#ff0000",
			},
			fontSize = 14,
			levels = 5,
			maxValue = 1,
		} = validateConfig(config);

		// 创建画布元素
		const { canvas, ctx } = createCanvasElement(container);

		// 状态变量
		let rafId: any, centerX: number, centerY: number, maxRadius: number;

		// 尺寸管理系统
		const sizeManager = createSizeManager(container, canvas, ctx, (width: number, height: number) => {
			centerX = width / 2;
			centerY = height / 2;
			maxRadius = Math.min(centerX, centerY) * 0.6;
		});

		// 绘图系统
		const drawingSystem = createDrawingSystem(
			ctx,
			data,
			colors,
			fontSize,
			levels,
			maxValue,
			() => ({ centerX, centerY, maxRadius }),
			() => sizeManager.update()
		);

		// 响应式处理
		const observer = setupResizeObserver(container, sizeManager, drawingSystem);

		// 初始化绘制
		sizeManager.update();
		drawingSystem.draw();

		return {
			updateData: (newData: number[]) => {
				const normalized = newData.map(v => Math.min(v, maxValue));
				drawingSystem.animateTo(normalized);
			},
			resize: () => sizeManager.update(),
			destroy: () => {
				drawingSystem.cancelAnimation();
				observer.disconnect();
				canvas.remove();
				drawingSystem.cleanup(); // 新增内存清理
			},
		};

		function validateConfig(cfg: any) {
			const defaultMaxValue = 1;
			const { maxValue = defaultMaxValue } = cfg || {};

			return {
				...cfg,
				colors: {
					totalColor: "#ff0000",
					...cfg.colors,
				},
				maxValue,
				data: {
					labels: cfg.data?.labels || [],
					values: cfg.data?.values?.map((v: number) => Math.min(v, maxValue)) || [],
				},
			};
		}

		function createCanvasElement(container: any) {
			enforceContainerStyle(container);

			const canvas = document.createElement("canvas");
			Object.assign(canvas.style, {
				display: "block",
				width: "100%",
				height: "100%",
			});
			container.appendChild(canvas);

			return {
				canvas,
				ctx: canvas.getContext("2d"),
			};
		}

		function enforceContainerStyle(container: any) {
			const style = container.style;
			if (style.position === "static") {
				style.position = "relative";
			}
			style.overflow = "hidden";
			style.boxSizing = "border-box";

			if (container.clientWidth === 0 || container.clientHeight === 0) {
				console.warn("容器元素需要设置明确的非零尺寸");
			}
		}

		function createSizeManager(container: any, canvas: any, ctx: any, onUpdate: any) {
			let dpr = window.devicePixelRatio || 1;

			return {
				update: () => {
					const width = container.clientWidth;
					const height = container.clientHeight;

					if (width <= 0 || height <= 0) return;

					dpr = window.devicePixelRatio || 1;

					canvas.width = Math.floor(width * dpr);
					canvas.height = Math.floor(height * dpr);

					canvas.style.width = width + "px";
					canvas.style.height = height + "px";

					ctx.resetTransform();
					ctx.scale(dpr, dpr);

					onUpdate(width, height);
				},
			};
		}

		function createDrawingSystem(ctx: any, data: any, colors: any, fontSize: number, levels: number, maxValue: number, getDimensions: any) {
			// 预计算静态数据
			const angles = data.labels.map((_: any, idx: number) => (Math.PI * 2 * idx) / data.labels.length - Math.PI / 2);
			let gridPaths: any[] = [];
			let lastWidth = 0,
				lastHeight = 0;

			// 动画状态
			let animationFrame: any = null;
			let currentValues = new Float32Array(data.values.length);
			let targetValues = new Float32Array(data.values.map((v: number) => Math.min(v, maxValue)));
			const ANIM_DURATION = 600;
			const FRAME_BUDGET = 8; // 8ms per frame

			// 预生成网格路径
			const precomputeGridPaths = () => {
				gridPaths = [];
				const { centerX, centerY, maxRadius } = getDimensions();

				for (let level = 1; level <= levels; level++) {
					const path = new Path2D();
					const radius = (maxRadius * level) / levels;

					angles.forEach((angle: number) => {
						const x = centerX + radius * Math.cos(angle);
						const y = centerY + radius * Math.sin(angle);
						path.lineTo(x, y);
					});

					path.closePath();
					gridPaths.push(path);
				}
			};

			return {
				draw(progress = 1) {
					performance.mark("drawStart");

					progress = Math.min(1, Math.max(0, progress));
					const [width, height] = [ctx.canvas.width / (window.devicePixelRatio || 1), ctx.canvas.height / (window.devicePixelRatio || 1)];

					ctx.clearRect(0, 0, width, height);

					// 只在尺寸变化时重新计算网格
					if (width !== lastWidth || height !== lastHeight) {
						precomputeGridPaths();
						lastWidth = width;
						lastHeight = height;
					}

					drawGrid();
					drawDataArea(progress);
					drawLabels();

					if (progress === 1) {
						currentValues.set(targetValues);
					}

					this.drawTotalScore(progress);

					performance.mark("drawEnd");
				},

				drawTotalScore(progress: number) {
					ctx.save();
					const { centerX, centerY } = getDimensions();

					let total = 0;
					for (let i = 0; i < currentValues.length; i++) {
						const startVal = currentValues[i];
						const endVal = targetValues[i];
						total += startVal + (endVal - startVal) * progress;
					}

					ctx.fillStyle = colors.totalColor;
					ctx.font = "bold " + fontSize * 1.5 + "px system-ui, sans-serif";
					ctx.textAlign = "center";
					ctx.textBaseline = "middle";
					ctx.fillText(total.toFixed(1).replace(/\.0$/, ""), centerX, centerY);

					ctx.restore();
				},

				animateTo(newValues: number[]) {
					targetValues = new Float32Array(newValues.map((v: number) => Math.min(v, maxValue)));
					const startTime = Date.now();

					const animate = (timestamp: number) => {
						const elapsed = Date.now() - startTime;
						const progress = Math.min(elapsed / ANIM_DURATION, 1);
						const eased = 1 - Math.pow(1 - progress, 3);

						const frameStart = performance.now();
						this.draw(eased);
						const frameTime = performance.now() - frameStart;

						if (progress < 1 && frameTime < FRAME_BUDGET) {
							animationFrame = requestAnimationFrame(animate);
						} else {
							currentValues.set(targetValues);
						}
					};

					cancelAnimationFrame(animationFrame);
					animationFrame = requestAnimationFrame(animate);
				},

				cancelAnimation() {
					cancelAnimationFrame(animationFrame);
					currentValues.set(targetValues);
					this.draw(1);
				},

				cleanup() {
					gridPaths = null;
					angles.length = 0;
				},
			};

			function drawDataArea(progress = 1) {
				ctx.save();
				const { centerX, centerY, maxRadius } = getDimensions();

				const points = new Float32Array(data.values.length * 2);
				for (let i = 0; i < data.values.length; i++) {
					const startVal = currentValues[i];
					const endVal = targetValues[i];
					const radius = ((startVal + (endVal - startVal) * progress) / maxValue) * maxRadius;

					points[i * 2] = centerX + radius * Math.cos(angles[i]);
					points[i * 2 + 1] = centerY + radius * Math.sin(angles[i]);
				}

				ctx.beginPath();
				ctx.moveTo(points[0], points[1]);
				for (let i = 1; i < data.values.length; i++) {
					ctx.lineTo(points[i * 2], points[i * 2 + 1]);
				}
				ctx.closePath();

				ctx.fillStyle = colors.fill;
				ctx.strokeStyle = colors.stroke;
				ctx.lineWidth = 2;
				ctx.lineJoin = "round";

				ctx.globalCompositeOperation = "source-over";
				ctx.fill();
				ctx.stroke();

				ctx.restore();
			}

			function drawGrid() {
				ctx.save();
				ctx.strokeStyle = colors.grid;
				ctx.lineWidth = 1;

				gridPaths.forEach((path: any) => {
					ctx.stroke(path);
				});

				ctx.restore();
			}

			function drawLabels() {
				ctx.save();
				const { centerX, centerY, maxRadius } = getDimensions();

				ctx.fillStyle = colors.label;
				ctx.font = fontSize + "px system-ui, sans-serif";
				ctx.textAlign = "center";
				ctx.textBaseline = "middle";

				data.labels.forEach((label: string, idx: number) => {
					const textRadius = maxRadius + fontSize * 1.5;
					const x = centerX + textRadius * Math.cos(angles[idx]);
					const y = centerY + textRadius * Math.sin(angles[idx]);
					ctx.fillText(label, x, y);
				});
				ctx.restore();
			}
		}

		function setupResizeObserver(container: any, sizeManager: any, drawingSystem: any) {
			let resizeRaf: any;
			let lastWidth = 0,
				lastHeight = 0;
			const SIZE_CHANGE_THRESHOLD = 2; // 2px变化阈值

			const observer = new ResizeObserver(entries => {
				const [entry] = entries;
				const { width, height } = entry.contentRect;

				if (Math.abs(width - lastWidth) > SIZE_CHANGE_THRESHOLD || Math.abs(height - lastHeight) > SIZE_CHANGE_THRESHOLD) {
					cancelAnimationFrame(resizeRaf);
					resizeRaf = requestAnimationFrame(() => {
						sizeManager.update();
						drawingSystem.draw();
					});
					lastWidth = width;
					lastHeight = height;
				}
			});

			observer.observe(container);
			return observer;
		}
	},

	/**
	 * 监听符合CSS选择器的DOM元素添加（支持ID和类）
	 * @param {string|string[]} selectors - 选择器描述（支持ID和类，如"#id.class1"或数组["#id", "class1"]）
	 * @param {Function} callback - 匹配元素时的回调
	 * @param {Object} [options] - 配置选项
	 * @returns {MutationObserver} 观察器实例
	 */
	observeSelectorAddition(selectors: string | string[], callback: (element: any) => void, { root = document.documentElement, observerConfig }: any = {}) {
		//数组中的每个条目是「或」关系（如 ["dialog","popped","hoverdialog","static"] 任一命中即可），
		//单个条目内的 #id 与多个 class 仍按「且」关系解析；原实现把所有 class 合成一个且选择器，
		//导致普通弹窗永远不命中
		const entries = Array.isArray(selectors)
			? selectors.filter((entry: any) => typeof entry === "string" && entry.trim()).map((entry: string) => entry.trim())
			: typeof selectors === "string" && selectors.trim()
				? [selectors.trim()]
				: [];
		if (entries.length === 0) throw new Error("至少需要提供一个有效选择器");

		const rules = entries.map(entry => {
			let entryId: string | null = null;
			const entryClasses: string[] = [];
			for (const part of entry.split(/(?=[#.])/)) {
				const piece = part.trim();
				if (!piece) continue;
				if (piece.startsWith("#")) {
					if (entryId) throw new Error("单个选择器条目不能包含多个ID");
					entryId = piece.slice(1).trim();
				} else if (piece.startsWith(".")) {
					const className = piece.slice(1).trim();
					if (className) entryClasses.push(className);
				} else {
					entryClasses.push(piece);
				}
			}
			if (!entryId && entryClasses.length === 0) throw new Error(`无效选择器: ${entry}`);
			return { id: entryId, classes: entryClasses };
		});

		const selector = rules
			.map(rule => [rule.id && "#" + CSS.escape(rule.id), ...rule.classes.map(c => "." + CSS.escape(c))].filter(Boolean).join(""))
			.join(",");

		const processedElements = new WeakSet();

		// 验证函数
		const validateElement = (element: any) => {
			return rules.some(rule => (!rule.id || element.id === rule.id) && rule.classes.every(c => element.classList.contains(c)));
		};

		const observer = new MutationObserver(mutations => {
			const checkElement = (element: any) => {
				if (element.nodeType === Node.ELEMENT_NODE && !processedElements.has(element) && validateElement(element)) {
					processedElements.add(element);
					callback(element);
				}
			};

			mutations.forEach(({ addedNodes }) => {
				addedNodes.forEach(node => {
					checkElement(node); // 检查当前节点
					if (node.querySelectorAll) {
						// 检查后代节点
						node.querySelectorAll(selector).forEach(checkElement);
					}
				});
			});
		});

		observer.observe(root, {
			childList: true,
			subtree: true,
			...observerConfig,
		});

		return observer;
	},

	/*
	 * 更改背景音乐
	 */
	changeContractMusic(name: string) {
		ui.backgroundMusic.src = whichWayFile.compileAbsolutePath("extension/WhichWay/mode/contract/music/" + name + ".mp3");
		var func = function () {
			game.changeContractMusic(name);
		};
		ui.backgroundMusic.addEventListener("ended", func, {
			once: true,
		});
	},
};

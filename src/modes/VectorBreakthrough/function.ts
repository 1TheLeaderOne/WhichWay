import { lib, game, ui, get, _status } from "noname";
import { createSnow, utilRosetta } from "./ext/function/util.js";
import { UIRosetta } from "./ext/function/ui.js";
import { dlcData } from "./dlc.js";
import { whichWayUtil } from "../../utill.js";
import { whichWayToast } from "../../toast/index.js";

/**
 * 矢量突破的模式数据（关卡增益 / 选将状态）。
 *
 * 旧版挂在 `game.dataVbt` 上供 UI、技能共享；现版本沿用同一形状。
 */
export const dataVbt: Record<string, any> = {
	/*
	* 困难模式按钮
	 */
	difButton:undefined,

	/*
	* 内容拓展按钮
	 */
	dlcButton:undefined,

	/*
	* 自由选将
	 */
	freeSelect:false,

	/*
	* 已选武将数量
	 */
	selectedChar:{
		div:undefined,
		num:0,
	},

	/*
	*关卡数据
	 */
	dataHurdles:{
		normalBuff:{
			0:{
				intro:["每名武将体力上限-1","通关后友方游戏开始时摸3张牌"],
				content: async (event, trigger, player, emeries) => {
					for(let char of emeries){
						await char.loseMaxHp();
					}
				},
			},
			1:{
				intro:["每名武将体力上限-1","每名武将均拥有标英姿","随机一名角色拥有界龙胆"],
				content: async (event, trigger, player, emeries) => {
					emeries.randomGet().addSkill("ollongdan");
					for(let char of emeries){
						char.addSkill("yingzi");
						await char.loseMaxHp();
					}
				},
			},
			2:{
				intro:["每名武将均拥有飞扬、跋扈","通关后友方初始体力+1"],
				content: async (event, trigger, player, emeries) => {
					for(let char of emeries){
						char.addSkill(["feiyang","bahu"]);
					}
				},
			},
			3:{
				intro:"每名武将均拥有卫境、飞扬、跋扈",
				content: async function (event, trigger, player, emeries) {
					for(let char of emeries){
						char.addSkill(["feiyang","bahu","weijing"]);
					}
				},
			},
			4:{
				intro:["每名武将均拥有飞扬、跋扈","随机一名角色拥有同协"],
				content: async function (event, trigger, player, emeries) {
					emeries.randomGet().addSkill("tongxie");
					for(let char of emeries){
						char.addSkill(["feiyang","bahu"]);
					}
				},
			},
			5:{
				intro:[
					"每名武将均拥有标制衡、飞扬、跋扈",
					"每名武将初始体力+2",
					"其中一名武将获得 ol忍戒 和 ol极略",
					"每名武将游戏开始时弃置两张手牌",
				],
				content: async function (event, trigger, player, emeries) {
					let flag = false;
					for(let char of emeries.randomSort()){
						if(!flag){
							char.addSkill(["renjie","jilue"]);
							flag = true;
						}
						char.addSkill(["feiyang","bahu","zhiheng"]);
						await char.gainMaxHp(2);
						await char.recover(2);
						await char.chooseToDiscard(true,2);
					}
				},
			},
			6:{
				intro:[
					"击败虚实之握·迷迭香！",
					"拥有卫境和标制衡、飞扬、跋扈"
				],
				content: async function (event, trigger, player, emeries) {
					let flag = false;
					for(let char of emeries.randomSort()){
						char.addSkill(["feiyang","bahu","zhiheng","weijing"]);
					}
				},
			},
		},
		names:["亘古幻影","蒸蒸日上","黄金时代","诸神黄昏","关山难越","行且克艰","思绪之隙"],
		dlcData:dlcData,
	},

	/*
	* 关卡奖励
	 */
	gainBuff:{
		startDiscard:{
			intro:"敌方开场时弃置两张手牌",
			async content(event,trigger,player){
				let targets = game.vbtUT.getEnemies();
				for(let char of targets){
					console.log(char);
					await char.discard(char.getCards("h").randomGets(2));
				}
			},
		},
		loseMaxHp:{
			intro:"敌方体力上限-1",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getEnemies();
				for(let char of targets){
					await char.loseMaxHp();
				}
			},
		},
		drawDecreased:{
			intro:"敌方额定摸牌数-1",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getEnemies();
				for(let char of targets){
					char.addSkill("drawDecreased_buff");
				}
			},
		},
		usedShaDecreased:{
			intro:"敌方使用杀的次数-1",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getEnemies();
				for(let char of targets){
					char.addSkill("usedShaDecreased_buff");
				}
			},
		},
		discardBydamage:{
			intro:"敌方造成伤害后须弃置一张手牌",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getEnemies();
				for(let char of targets){
					char.addSkill("discardBydamage_buff");
				}
			},
		},
		gainMaxHp:{
			intro:"友方初始体力+1",
			async content(event,trigger,player){
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					await char.gainMaxHp();
					await char.recover();
				}
			},
		},
		gainMaxHpPassed:{
			intro:"友方初始体力+1",
			choose:false,
			async content(event,trigger,player){
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					await char.gainMaxHp();
					await char.recover();
				}
			},
		},
		drawIncreased:{
			intro:"友方额定摸牌数+1",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					char.addSkill("drawIncreased_buff");
				}
			},
		},
		drawInStart:{
			intro:"游戏开始时，所有友方角色摸3张牌",
			choose:false,
			async content(event, trigger, player) {
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					await char.draw(3);
				}
			},
		},
		gainSklllGroup1:{
			intro:"友方获得界英姿",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					char.addSkill("reyingzi");
				}
			},
		},
		gainSklllGroup2:{
			intro:"友方获得标谦逊",
			async content(event, trigger, player) {
				let targets = game.vbtUT.getFriends();
				for(let char of targets){
					char.addSkill("qianxun");
				}
			},
		},
		chooseLoseSkill:{
			intro:"游戏开始时，你令敌方一名武将失去武将牌上的一个技能",
			async content(event,trigger,player){
				const targets = await player.chooseTarget(true,function (card, player, target) {
					return target!=player&&target.identity === "fan";
				}).forResult().then(r => r.targets);
				let target = targets[0];
				if(!target) return;
				let skills = target.getOriginalSkills();
				const control = await player.chooseControl(skills)
					.set("prompt",`令${get.translation(target)}失去一个技能`)
					.forResult().then(r => r.control);
				target.removeSkill(control);
			},
		},
		chooseGainSkill1:{
			intro:"游戏开始时，你令友方一名武将获得【卫境】",
			async content(event,trigger,player){
				const targets = await player.chooseTarget(true,function (card, player, target) {
					return target.identity !== "fan";
				}).forResult().then(r => r.targets);
				let target = targets[0];
				if(!target) return;
				target.addSkill("weijing");
			},
		},
	},
};


/*
* @type {Object} 通用函数
 */
export const vbtUT = {
	getEnemies(){
		return game.players.filter(i=>i.identity==="fan");
	},

	getFriends(){
		return game.players.filter(i=>i.identity!=="fan");
	},

	getDataHurdles(special){
		const normal = [
			[[...Object.keys(lib.characterPack.standard)],3],
			[
				[
					...lib.characterSort.shenhua.shenhua_lin,
					...lib.characterSort.shenhua.shenhua_feng,
					...lib.characterSort.shenhua.shenhua_huo,
					...lib.characterSort.shenhua.shenhua_shan,
				],
				3
			],
			[[...Object.keys(lib.characterPack.sp)],2],
			[
				[
					...lib.characterSort.extra.extra_feng,
					...lib.characterSort.extra.extra_lin,
					...lib.characterSort.extra.extra_huo,
					...lib.characterSort.extra.extra_shan,
				],
				2
			],
			[
				[
					...lib.characterSort.newjiang.yijiang_2022,
					...lib.characterSort.newjiang.yijiang_2023,
					...lib.characterSort.newjiang.yijiang_2024,
				],
				3
			],
			[
				["boss_zhaoyun","wu_zhugeliang","wu_luxun","wu_guanyu","yue_caiwenji","yue_xiaoqiao","yue_daqiao","dc_zhouxuān","star_caoren","chenshi","dc_huangwudie","dc_tengfanglan","dc_simashi"],
				3
			],
			[
				["midiexiangRosetta","midiexiangRosetta","midiexiangRosetta","midiexiangRosetta","spmidiexiangRosetta"],
				1
			]
		];
		const normalBuff = game.dataVbt.dataHurdles.normalBuff;
		const dlc = game.dataVbt.dataHurdles.dlcData;

		return special?dlc || null:[normal,normalBuff];
	},

	getDataGainBuff(all){
		const buff = game.dataVbt.gainBuff;

		let result = {}
		for(let key in buff){
			let info = buff[key];
			if(info.choose===false) continue;
			result[key] = buff[key];
		}
		return {
			name:Object.keys(buff),
			effect:all?buff:result,
		};
	},

	/*
	 * @description: 初始化游戏
	 */
	initGames(charSetting){
		var next = game.createEvent("VBTinit");
		next.showConfig = true;
		next.charSetting = charSetting;
		//旧版是 8 段 Step Content；这里合成单个 Async Content：
		//原 step 边界依赖子事件结算的地方（gameStart / 摸牌 / characterAppeared）改为显式 await，
		//其余调用都是同步的 UI 与身份设置。事件拥有者是 game，不涉及角色死亡/离场的终止检查。
		next.setContent(async function (event) {
			lib.init.onfree();
			if (game.zhu) delete game.zhu;
			game.clearArena();
			console.log(0);

			const charSetting = event.charSetting;
			if (charSetting) game.prepareArena(charSetting.nums);
			else game.prepareArena(2);
			for (let i = 0; i < game.players.length; i++) {
				game.players[i].getId();
			}
			let identityList: string[];
			game.saveConfig("continue_name");
			identityList = ([] as string[]).concat(
				Array.from({ length: event.charSetting.enemy.length }, () => "fan"),
				Array.from({ length: event.charSetting.friend.length - 1 }, () => "zhong")
			);
			event.list = [];
			identityList.randomSort();
			const copy_identity = identityList.slice();
			for (let i = 0; i < game.players.length; i++) {
				if (game.me === game.players[i]) {
					game.me.identity = "zhu";
					game.me.setIdentity("zhu");
					continue;
				}
				const identity = copy_identity.shift();
				game.players[i].identity = identity;
				game.players[i].setIdentity(identity);
				game.players[i].identityShown = true;
			}

			if (!game.zhu) game.zhu = game.me;
			else {
				game.me.setIdentity();
				game.me.node.identity.classList.remove("guessing");
			}
			console.log(1);

			game.showIdentity(true);
			const map: Record<string, string> = {};
			for (const i in lib.playerOL) {
				map[i] = lib.playerOL[i].identity;
			}
			game.broadcast(function (map: Record<string, string>) {
				for (const i in map) {
					lib.playerOL[i].identity = map[i];
					lib.playerOL[i].setIdentity();
					lib.playerOL[i].ai.shown = 1;
				}
			}, map);
			game.syncState();
			await event.trigger("gameStart");
			console.log(2);

			const players = get.players(lib.sort.position);
			const info = [];
			for (let i = 0; i < players.length; i++) {
				info.push({
					name: players[i].name1,
					name2: players[i].name2,
					identity: players[i].identity,
					nickname: players[i].node.nameol.innerHTML,
				});
			}
			_status.videoInited = true;
			game.addVideo("init", null, info);
			event.beginner = game.zhu;
			console.log(3);

			const { friend, enemy } = event.charSetting;
			for (let i = 0; i < game.players.length; i++) {
				if (game.players[i].identity === "fan") {
					game.players[i].init(enemy.shift());
				} else if (game.players[i].identity === "zhong" || game.players[i].identity === "zhu") {
					game.players[i].init(friend.shift());
					if (game.players[i] !== game.me) {
						game.players[i]._trueMe = game.me;
					}
				}
			}
			game.me.addSkill("updateDecadeUI_Rosetta");
			console.log(4);

			await game.gameDraw(event.beginner, () => 4);
			console.log(5);

			await event.trigger("characterAppeared");
			console.log(6);

			game.phaseLoop(event.beginner);
			game.addGlobalSkill("autoswap_vbt");
			console.log(7);
		});
	},

	/*
	* 初始化存档
	 */
	initSave(){
		//旧版把存档挂在 lib.config.vbtSave（无扩展前缀）；现版本统一走 whichWayUtil 的扩展配置键
		const save = {
			match: {
				win: 0,
				lose: 0,
				total: 0,
			},
			minChars: [],
			maxChars: [],
			isStart: false,
			characters: {
				used: [],
				remain: [],
				all: [],
			},
			hurdles: {
				num: 0,
				list: [],
			},
			buff: [],
			hiring: [],
			isRound: false,
		};
		whichWayUtil.saveConfig("vbtSave", save);
		return save;
	},

	/**
	 * 获取存档。
	 *
	 * @param {String} [key] - 存档的键，可以是 'match', 'minChars', 'maxChars', 'isStart', 'characters', 'layer', 'buff' 中的一个。
	 * @returns {Object} - 返回对应的存档对象，如果 key 为空，则返回整个存档对象。
	 */
	getSave(key?: string) {
		if (!whichWayUtil.config("vbtSave")) {
			this.initSave();
		}
		const save = whichWayUtil.config("vbtSave");
		return key ? save[key] : save;
	},

	/*
	* 删除存档
	 */
	deleteSave(){
		whichWayUtil.saveConfig("vbtSave", undefined);
		game.reload();
	},

	/*
    * 更新存档
     */
	updateSave(){
		//存的是同一个对象引用，这里重写一次让 game.saveExtensionConfig 落盘
		whichWayUtil.saveConfig("vbtSave", whichWayUtil.config("vbtSave"));
	},

	getCharacterList(num = 30) {
		let list: string[] = [];
		//内容拓展开启时只从驶舰之向干员里选（旧版读 lib.config.mrfz_allCharacter，现版本是 whichWaySave.allCharacters）
		const enable = whichWayUtil.config("vbtDLC") || false;
		for (const i in lib.character) {
			if (lib.character[i].isMinskin) continue;
			if (lib.character[i].isBoss) continue;
			if (lib.character[i].isHiddenBoss) continue;
			if (lib.character[i].isAiForbidden) continue;
			//forbidboss 是 boss 模式写入的配置，其他模式下可能不存在
			if ((lib.config.forbidboss || []).includes(i)) continue;
			if (lib.filter.characterDisabled(i)) continue;
			if (enable && !(window.whichWaySave?.allCharacters ?? []).includes(i)) continue;
			list.push(i);
		}
		list.randomSort();
		list = list.slice(0, num);

		return list;
	},

	startGame(){
		let modeInfoContainer = document.querySelector(".modeInfoContainer");
		//「继续模拟」分支（save.isStart 为真）里 createStart 不会建选将容器，
		//而本函数原来无脑 replaceChildren → 读到 null 直接抛错，
		//表现是点「继续模拟」没反应 + window.onerror 弹窗（战场侦查界面也出不来）。
		//这里补建容器，保证继续模拟和重新开始走同一条路径。
		let chooseCharactersContainer = document.querySelector(".chooseCharactersContainer");
		if (!chooseCharactersContainer) {
			const root = document.querySelector(".container");
			chooseCharactersContainer = ui.create.div(".chooseCharactersContainer", root);
		}
		modeInfoContainer?.replaceChildren();
		chooseCharactersContainer.replaceChildren();

		vbtUT.createHurdles();
		vbtUI.createShowContainer();

		let save = vbtUT.getSave();
		save.hiring.addArray(save.characters.all);
		vbtUT.updateSave();
	},

	getHurdles(){
		let save = vbtUT.getSave();
		if(whichWayUtil.config("vbtDLC")){
			let num = save.hurdles.num || 0;
			//⚠️ 不能写 `let list = save.hurdles.list || []`：initSave 建出来的 hurdles.list 是**非空对象**（[]），
			//所以那行拿到的是存档里的同一个数组，下面 push 等于把 DLC 关卡直接写进存档。后果：
			//① createHurdles 开头的 `getHurdles().list.length` 永远非 0，关卡再也不重新随机；
			//② 关掉内容拓展后仍显示 DLC 关卡（非 DLC 分支读的就是同一个 hurdles.list）；
			//③ 干员改名后旧 id 被烘进存档，光改代码救不回来 —— 战场侦查固定崩在
			//   ui.create.buttonPresets.character → get.numStr(undefined).toString()。
			//DLC 关卡本来就能由 save.hurdles.dlc 现算，所以这里用局部数组，不落库。
			let list: string[][] = [];
			let names = (game.dataVbt.dataHurdles.names || []).slice();
			let buff = [];
			const dlcList = save.hurdles.dlc;
			const dlcData = vbtUT.getDataHurdles(true);
			let original =  vbtUT.getDataHurdles();
			if(!list.length&&save.hurdles.dlc){
				for(let i=0;i<dlcList.length;i++){
					let info = dlcData[dlcList[i]];
					if(!info) continue;
					//旧版直接改 game.dataVbt.dataHurdles.names[i]：DLC 关卡名会永久污染非 DLC 的标题，
					//这里改成返回一份副本，由 createEmeryInfo 优先使用
					names[i] = info.name;
					list.push(info.chars);
					buff.push(info.effect);
				}
				list.push([original[0][6][0].randomGet()]);
			}
			if(dlcList) {
				for (let i = 0; i < dlcList.length; i++) {
					let info = dlcData[dlcList[i]];
					if (!info) continue;
					buff.push(info.effect);
				}
				buff.push(original[1][6]);
			}
			return {
				num: num,
				list: list,
				buff: buff,
				names: names,
			}
		}
		else{
			return {
				num: save.hurdles.num,
				list: save.hurdles.list,
				buff: vbtUT.getDataHurdles(whichWayUtil.config("vbtDLC") || false)[1],
			};
		}
	},

	getGainBuff(all){
		let save = vbtUT.getSave();
		let buffData = vbtUT.getDataGainBuff(all);
		let gainBuff = {};
		for(let key in buffData.effect){
			if(save.buff.includes(key)) gainBuff[key] = buffData.effect[key];
		}
		return {
			name:save.buff,
			buff:gainBuff,
		};
	},

	getNewBuff(num=1){
		let save = vbtUT.getSave();
		let buffData = vbtUT.getDataGainBuff();
		let gainBuff = [];
		for(let key of buffData.name){
			if(save.buff.includes(key)) continue;
			gainBuff.push(key);
		}
		return gainBuff.randomGets(num);
	},

	createHurdles(){
		let list = [];
		if(vbtUT.getHurdles().list.length) return vbtUT.getHurdles();

		if(whichWayUtil.config("vbtDLC")){
			let data = vbtUT.getDataHurdles(true);
			let randoms = Object.keys(data).randomGets(6);

			let save = vbtUT.getSave();
			save.hurdles.dlc = randoms;
		}
		else {
			let data = vbtUT.getDataHurdles()[0];
			for (let charList of data) {
				list.push([...charList[0].randomGets(charList[1])]);
			}

			let save = vbtUT.getSave();
			save.hurdles.list = list;
		}

		vbtUT.updateSave();
		return vbtUT.getHurdles();
	},

	startRound(charSetting){
		_status.over = false;
		let save = vbtUT.getSave();
		save.isRound = true;
		save.hurdles.num++;
		vbtUT.updateSave();
		//旧版这里用局部变量 ui 遮盖了模块顶层的 ui 对象；改名避免歧义
		const uiRoot = UIRosetta.getUI();
		if (uiRoot) uiRoot.style.display = "none";
		game.resume2();
		game.vbtUT.initGames(charSetting);
		setTimeout(()=>{
			_status.event.start();
			console.log("startRound");
		},100);
	},

	endRound(){
		const uiRoot = UIRosetta.getUI();
		if (uiRoot) uiRoot.style.display = "";
		delete _status.vbtNum;
		let save = vbtUT.getSave();
		save.isRound = false;
		if(_status.gainedBuff_Rosetta) delete _status.gainedBuff_Rosetta;
		vbtUT.updateSave();
		vbtUI.createShowContainer();
	},

	endSave(){
		let save = vbtUT.getSave();
		save.isStart = false;
		save.isRound = false;
		save.characters = {
			used: [],
			remain: [],
			all: [],
		};
		save.hurdles = {
			num: 0,
			list:[]
		}
		save.buff = [];
		vbtUT.updateSave();
	},
};

/*
* @type {Object} UI
 */
export const vbtUI = {
	createStart(){
		// 获得存档
		vbtUT.updateSave();
		const save = vbtUT.getSave();

		let BG = ui.create.div(".BG-Rosetta");
		document.body.appendChild(BG);

		//旧版启动页下雪特效来自已被移除的旧扩展工具对象；现版本用轻量 canvas 重画等量雪花
		createSnow(BG, 200);

		let container = ui.create.div(".container",BG);

		if(!save.isStart) {
			let chooseCharactersContainer = this.createChooseCharactersContainer(container);
		}

		UIRosetta.createSystem(container);

		let modeInfoContainer = ui.create.div(".modeInfoContainer",container);
		let vbtLogo = ui.create.div(".vbtLogo",modeInfoContainer);
		let vbtAchieveContainer = ui.create.div(".vbtAchieveContainer",modeInfoContainer);
		let infoBox = ui.create.div(".infoBox",vbtAchieveContainer);

		let PRTSBox = ui.create.div(".PRTSBox",infoBox);
		let PRTSimgBox = ui.create.div(".img",PRTSBox);
		let PRTSimg = document.createElement("img");
		PRTSimg.src = lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/prts.png";
		PRTSimg.classList.add("limitImageRosetta");
		PRTSimgBox.appendChild(PRTSimg);
		let PRTSinfo = ui.create.div(".text",PRTSBox);
		PRTSinfo.innerHTML = "PRTS已上线";

		let {match, minChars, maxChars, hiring} = save;
		let infoData = [
			`当您击败至少一次迷迭香后，即可开启“过载训练”模式，开启此模式后，您将无法使用“自由选将”和“换将”，同时，所有敌方的攻击欲望将会大幅度提升，当然，这也使得敌方互相增援的难度提高了。`,
			`根据干员人数的不同，我方也会获得不同的增益`,
			`您加载了扩展【驶舰之向】，已解锁拓展内容！`,
			`您在PRTS中与迷迭香小队训练${match.total}次，其中击败了迷迭香小队${match.win}次，被迷迭香小队击败了${match.lose}次`,
			maxChars.length?`您最少使用了${minChars.length}名干员(${minChars.map(i=>get.translation(i)).join("、")})完成本次训练，最多使用了${maxChars.length}名干员(${maxChars.map(i=>get.translation(i)).join("、")})完成本次训练`:undefined,
			hiring.length?`您带领了${hiring.length}名干员参加了本次训练`:`您没有带领干员参加过本次训练`
		];
		for(let text of infoData){
			if(!text) continue;
			const p = document.createElement("p");
			p.innerHTML = text;
			p.style.fontFamily = "yuanli";
			infoBox.appendChild(p);
		}

		let dlcContainer = UIRosetta.createGeneralContainer("dlcContainer",modeInfoContainer);
		let imgDlcBox = ui.create.div(".img",dlcContainer);
		let imgDlc = document.createElement("img");
		imgDlc.src = lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/ldd.png";
		UIRosetta.limitImg(imgDlc);
		imgDlcBox.appendChild(imgDlc);

		let dlcInfo = ui.create.div(".textBox",dlcContainer);
		//旧版在未开启驶舰之向时显示“需要开启”；现版本本扩展已加载，恒为可用
		dlcInfo.innerHTML = "内容拓展";

		let dlcButton = UIRosetta.createInteractiveButton(dlcContainer,(check)=>{
			if(check){
				whichWayUtil.saveConfig("vbtDLC", true);
			} else {
				whichWayUtil.saveConfig("vbtDLC", false);
			}
			const container = document.querySelector(".chooseCharactersContainer");
			container?.replaceChildren();
			if (container) vbtUI.createChooseCharactersContainer(container);
		},(target)=>{
			target.checked = whichWayUtil.config("vbtDLC") || false;
		},{
			right:"5%",
			top:"20%",
			position: "absolute",
		});

		dataVbt.dlcButton = dlcButton;

		if (save.isStart) {
			imgDlc.src = lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/locked.png";
			if (dlcButton) dlcButton.style.display = "none";
			dlcInfo.style.color = "red";
		}

		let difficultyContainer = UIRosetta.createGeneralContainer("difficultyContainer",modeInfoContainer);
		let imgDifBox = ui.create.div(".img",difficultyContainer);
		let imgDif = document.createElement("img");
		imgDif.src = lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/difficulty.png";
		UIRosetta.limitImg(imgDif);
		imgDifBox.appendChild(imgDif);

		let DifInfo = ui.create.div(".textBox",difficultyContainer);
		DifInfo.innerHTML = save.match.win<1?`请至少击败一次迷迭香！`:`过载训练`;

		let DifButton = UIRosetta.createInteractiveButton(difficultyContainer,(check)=>{
			if(check){
				whichWayUtil.saveConfig("vbtDif", true);
			} else {
				whichWayUtil.saveConfig("vbtDif", false);
			}
		},(target)=>{
			target.checked = save.match.win<1?false:whichWayUtil.config("vbtDif") || false;
		},{
			right:"5%",
			top:"20%",
			position: "absolute",
		});

		dataVbt.difButton = DifButton;

		if (save.match.win < 1 || save.isStart) {
			if (DifButton) DifButton.style.display = "none";
			DifInfo.style.color = "red";
			imgDif.src = lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/locked.png";
		}

		let startBox = UIRosetta.createGeneralContainer("startBox",modeInfoContainer);
		startBox.innerHTML = save.isStart?"继续模拟":"开始模拟";
		startBox.onclick = event=>{
			let save = vbtUT.getSave();
			const characters  = save.characters.all;
			if(characters.length == 0){
				whichWayToast.showToast("请先选择干员！");
				return;
			}
			save.match.total++;
			save.isStart = true;
			vbtUT.updateSave();
			let chooseCharactersContainer = document.querySelector(".chooseCharactersContainer")
			if(chooseCharactersContainer) chooseCharactersContainer.classList.remove("chooseCharactersContainer-display");
			else ui.create.div(".chooseCharactersContainer",container);

			vbtUT.startGame();
		}
		UIRosetta.addHover(startBox);
	},

	createChooseCharactersContainer(target){
		let chooseCharactersContainer = document.querySelector(".chooseCharactersContainer")?document.querySelector(".chooseCharactersContainer"): ui.create.div(".chooseCharactersContainer",target);
		chooseCharactersContainer.classList.add("chooseCharactersContainer-display");

		let charContainer = ui.create.div(".charContainer", chooseCharactersContainer);
		let textBox = ui.create.div(".textBox", charContainer);
		textBox.innerHTML = "请选择参战干员(0/15)";
		dataVbt.selectedChar.div = textBox;
		let chars = ui.create.div(".chars", charContainer);
		vbtUI.addChars(vbtUT.getCharacterList());

		let buttonsContainer = ui.create.div(".buttons", charContainer);
		let confrom = UIRosetta.createButton("确认",()=>{
			if(game.dataVbt.freeSelect&&whichWayUtil.config("vbtDif")&&whichWayUtil.config("vbtDif")===true) {
				whichWayToast.showToast("过载训练模式下禁止使用“自由选将”！");
				return;
			}

			let selected = document.querySelectorAll(".highlightBorderRosetta")
			if(selected.length!==15) return;
			let idList = [];
			selected.forEach(item=>{
				idList.push(item.id);
			});
			let save = vbtUT.getSave();
			save.characters.all = [];
			save.characters.all.push(...idList);
			vbtUT.updateSave();

			if (game.dataVbt.difButton) game.dataVbt.difButton.style.display = "none";
			if (game.dataVbt.dlcButton) game.dataVbt.dlcButton.style.display = "none";

			let container = document.querySelector(".container");
			container.removeChild(chooseCharactersContainer);
		},()=>{
			let selected = document.querySelectorAll(".highlightBorderRosetta")
			return selected.length === 15;
		});

		buttonsContainer.appendChild(confrom);

		let randomChars = UIRosetta.createButton("随机选将",()=>{
			if(game.dataVbt.freeSelect!==true){
				let save = vbtUT.getSave();
				let selected = vbtUT.getCharacterList(15);
				save.characters.all = [];
				save.characters.all.push(...selected);
				vbtUT.updateSave();
				if (game.dataVbt.difButton) game.dataVbt.difButton.style.display = "none";
				if (game.dataVbt.dlcButton) game.dataVbt.dlcButton.style.display = "none";
				let container = document.querySelector(".container");
				container.removeChild(chooseCharactersContainer);
			}
		},()=> {
			return game.dataVbt.freeSelect!==true;
		},buttonsContainer);

		let refresh = UIRosetta.createButton("换将",()=>{
			let save = vbtUT.getSave();
			if(whichWayUtil.config("vbtDif")&&whichWayUtil.config("vbtDif")===true&&save.match.win>0){
				whichWayToast.showToast("换将已被禁止！");
			} else if(game.dataVbt.freeSelect!==true) {
				vbtUI.addChars(vbtUT.getCharacterList());
				game.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(0/15)`;
				game.dataVbt.selectedChar.num = 0;
			}
		},()=> {
			let save = vbtUT.getSave();
			if(whichWayUtil.config("vbtDif") && whichWayUtil.config("vbtDif") === true && save.match.win > 0) return false;
			return game.dataVbt.freeSelect!==true;
		})

		buttonsContainer.appendChild(refresh);

		let freeChoose = UIRosetta.createButton("自由选将",(event)=>{
			let save = vbtUT.getSave();
			if(whichWayUtil.config("vbtDif")&&whichWayUtil.config("vbtDif")===true&&save.match.win>0){
				whichWayToast.showToast("自由选将已被禁止！");
			} else {
				let change = vbtUI.freeChoose();
				event.currentTarget.classList[change ? "add" : "remove"]("chosenRosetta");
				game.dataVbt.freeSelect = true;
				game.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(0/15)`;
				game.dataVbt.selectedChar.num = 0;
			}
		},()=> {
			let save = vbtUT.getSave();
			if(whichWayUtil.config("vbtDif") && whichWayUtil.config("vbtDif") === true && save.match.win > 0) return false;
			return true;
		})

		buttonsContainer.appendChild(freeChoose);

		return chooseCharactersContainer;
	},

	freeChoose(){
		let chars = document.querySelector(".chars");
		let children = chars.children;
		if(!_status.RosettaVbt) {
			_status.RosettaVbt = [];
			Array.from(children).forEach(item => {
				_status.RosettaVbt.push(item.id);
			});

			//自由选将对话框建一次就缓存：整库（本机 2600+ 名）建卡实测 ~330ms，
			//来回切「自由选将」不该反复付这笔钱；立绘交给 deferCharacterImages 按视口加载。
			let free = dataVbt.freeChooseDialog;
			if (!free) {
				free = ui.create.characterDialog();
				free.classList.add("RosettaCharactersDialogStyle");
				dataVbt.freeChooseDialog = free;
				UIRosetta.deferCharacterImages(free, "600px");

				let buttons = free.querySelector(".buttons");
				Array.from(buttons.children).forEach(item => {
					item.onclick = event=>{
						let target = event.currentTarget;
						target.id = target.link;
						let selected = document.querySelectorAll(".highlightBorderRosetta");
						if(selected.length>14&&!target.classList.contains("highlightBorderRosetta")) return;
						if(target.classList.contains("highlightBorderRosetta")){
							target.classList.remove("highlightBorderRosetta");
							game.dataVbt.selectedChar.num--;
						} else {
							target.classList.add("highlightBorderRosetta");
							game.dataVbt.selectedChar.num++;
						}
						game.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(${game.dataVbt.selectedChar.num}/15)`;
					};
				});
			} else {
				//复用缓存：清掉上一轮的选中高亮，避免带上旧状态
				free.querySelectorAll(".highlightBorderRosetta").forEach(item => item.classList.remove("highlightBorderRosetta"));
			}

			chars.replaceChildren(free);

			return true;
		} else{
			chars.replaceChildren();
			vbtUI.addChars(_status.RosettaVbt);
			delete _status.RosettaVbt;
			return false;
		}
	},

	addChars(list,target){
		if(!target) target = document.querySelector(".chars");
		target.replaceChildren();
		for(let name of list){
			let char = ui.create.buttonPresets.character(name,"player");
			char.id = name;
			target.appendChild(char);

			char.onclick = event=>{
				let target = event.currentTarget;
				let selected = document.querySelectorAll(".highlightBorderRosetta");
				if(selected.length>14&&!target.classList.contains("highlightBorderRosetta")) return;
				if(target.classList.contains("highlightBorderRosetta")){
					target.classList.remove("highlightBorderRosetta");
					game.dataVbt.selectedChar.num--;
				} else {
					target.classList.add("highlightBorderRosetta");
					game.dataVbt.selectedChar.num++;
				}
				game.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(${game.dataVbt.selectedChar.num}/15)`;
			}
		}
		//立绘延迟到进入视口再加载（选将卡与自由选将共用同一套处理）
		UIRosetta.deferCharacterImages(target);
	},

	createShowContainer(){
		let { all,remain,used } = vbtUT.getSave().characters;
		let target = document.querySelector(".chooseCharactersContainer");
		if(target) target.replaceChildren();

		let usedContainer = UIRosetta.createGeneralContainer("usedContainer",target)
		let titleBoxUse = ui.create.div(".titleBox",usedContainer);
		titleBoxUse.innerHTML = "已使用干员";
		let charsUsed = ui.create.div(".chars",usedContainer);

		let remainContainer = UIRosetta.createGeneralContainer("remainContainer",target)
		let titleBoxRemain = ui.create.div(".titleBox",remainContainer);
		titleBoxRemain.innerHTML = "请选择下一关上场的干员";
		let charsRemain = ui.create.div(".chars",remainContainer);

		for(let name of all){
			let char = ui.create.buttonPresets.character(name,"player");
			if(used.includes(name)) {
				charsUsed.appendChild(char);
				continue;
			}
			else charsRemain.appendChild(char);

			char.onclick = event=>{
				let target = event.currentTarget;
				let selected = document.querySelectorAll(".highlightBorderRosetta");
				if(selected.length>2&&!target.classList.contains("highlightBorderRosetta")) return;
				if(target.classList.contains("highlightBorderRosetta")){
					target.classList.remove("highlightBorderRosetta");
				} else target.classList.add("highlightBorderRosetta");
			}
		}
		//已使用 / 待上场两组卡牌的立绘同样延迟加载
		UIRosetta.deferCharacterImages(usedContainer);
		UIRosetta.deferCharacterImages(remainContainer);

		let buttons = ui.create.div(".buttons",remainContainer);
		let confrom = UIRosetta.createButton("开始作战",()=>{
			let selected = document.querySelectorAll(".highlightBorderRosetta")
			//只有 1~3 名可选（prepareArena 上限）；原来这里静默 return，按钮看起来像“点了没反应”，
			//补一句提示，与「请先选择干员！」保持同一套反馈
			if(selected.length===0){
				whichWayToast.showToast("请先选择下一关上场的干员！");
				return;
			}
			if(selected.length>3){
				whichWayToast.showToast("最多只能选择 3 名干员上场！");
				return;
			}
			let idList = [];
			selected.forEach(item=>{
				idList.push(item.link);
			});

			let save = vbtUT.getSave();
			save.characters.remain.removeArray(idList);
			save.characters.used.addArray(idList);
			vbtUT.updateSave();

			let charSetting = {
				nums : idList.length + vbtUT.getHurdles().list[_status.vbtNum].length,
				friend:idList,
				enemy : vbtUT.getHurdles().list[_status.vbtNum].slice()
			}
			vbtUT.startRound(charSetting);
		},()=>{
			let selected = document.querySelectorAll(".highlightBorderRosetta")
			return selected.length!==0&&selected.length<4;
		},buttons);

		let modeInfoContainer = document.querySelector(".modeInfoContainer");
		if(modeInfoContainer) modeInfoContainer.replaceChildren();
		let showHurdleContainer = UIRosetta.createGeneralContainer("showHurdleContainer",modeInfoContainer);
		let titleBoxHurdle = ui.create.div(".titleBox",showHurdleContainer);
		titleBoxHurdle.innerHTML = "战场侦查";

		let charsContainer = vbtUI.createEmeryInfo(showHurdleContainer);

		let buttonsChars = ui.create.div(".buttons",showHurdleContainer);

		let preious = UIRosetta.createButton("上一关",()=>{
			if(_status.vbtNum > 0){
				_status.vbtNum--;
				vbtUI.createEmeryInfo(showHurdleContainer);
			}
		},()=>{
			return _status.vbtNum > 0;
		},buttonsChars);

		let back = UIRosetta.createButton("返回当前关卡",()=>{
			if(_status.vbtNum !== vbtUT.getHurdles().num){
				_status.vbtNum = vbtUT.getHurdles().num;
				vbtUI.createEmeryInfo(showHurdleContainer);
			}
		},()=>{
			return _status.vbtNum !== vbtUT.getHurdles().num;
		},buttonsChars);

		let next = UIRosetta.createButton("下一关",()=>{
			if(_status.vbtNum < vbtUT.getDataHurdles()[0].length-1){
				_status.vbtNum++;
				vbtUI.createEmeryInfo(showHurdleContainer);
			}
		},()=>{
			return _status.vbtNum < vbtUT.getDataHurdles()[0].length-1;
		},buttonsChars);

		setTimeout(()=>{
			vbtUI.createEmeryInfo(showHurdleContainer);
			console.log("createEmeryInfo");
		},20);
	},

	createEmeryInfo(target){
		let charsContainer = document.querySelector(".charsContainer");
		if(charsContainer) {
			charsContainer.replaceChildren();
			target.appendChild(charsContainer);
		}
		else charsContainer = ui.create.div(".charsContainer",target?target:undefined);
		let titleBoxChars = ui.create.div(".titleBox",charsContainer);
		const hurdles = vbtUT.getHurdles();
		let {list,num} = hurdles;
		if(!_status.vbtNum) _status.vbtNum = num;
		//DLC 分支会把本局关卡名副本一并返回（见 getHurdles），优先用它；
		//旧版是直接改写 game.dataVbt.dataHurdles.names，DLC 关卡名会永久盖住非 DLC 的标题
		let name = (hurdles as any).names?.[_status.vbtNum] ?? dataVbt.dataHurdles.names[_status.vbtNum];
		titleBoxChars.innerHTML =  name?name:`第${_status.vbtNum+1}关`;
		let chars = ui.create.div(".chars",charsContainer);

		for(let name of list[_status.vbtNum]){
			let char = ui.create.buttonPresets.character(name,"player");
			chars.appendChild(char);
		}
		UIRosetta.deferCharacterImages(chars);

		let titleBoxChars2 = ui.create.div(".titleBox",charsContainer);
		titleBoxChars2.innerHTML = "敌军额外物资";

		let infoBox = ui.create.div(".infoBox",charsContainer);
		let buff = vbtUT.getHurdles().buff;
		let intro = buff[_status.vbtNum]?buff[_status.vbtNum].intro:"侦查无人机没有发现额外物资";
		if(!Array.isArray(intro)) intro = [intro];
		for(let i of intro){
			let p = document.createElement("p");
			p.innerHTML = "·" + i;
			infoBox.appendChild(p);
		}

		let titleBoxChars3 = ui.create.div(".titleBox",charsContainer);
		titleBoxChars3.innerHTML = "我军物资";

		let infoBox2 = ui.create.div(".infoBox",charsContainer);
		let Gainbuff = vbtUT.getGainBuff(true).buff;
		for(let key in Gainbuff){
			let p = document.createElement("p");
			p.innerHTML = "·" + Gainbuff[key].intro;
			infoBox2.appendChild(p);
		}

		return charsContainer;
	},
};

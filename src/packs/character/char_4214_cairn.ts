import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro } from "../hooks.ts";

const tmpSave = window.whichWaySave.tmpSave;

character("char_4214_cairn", { pack: "epicSJZX",
			sex: "female",
			group: "gemrfz",
			hp: 3,
			skills: ["xuanshuimrfz", "pozemrfz"],
			designer: ["培嵩", "林登万"],
		});

skill({
	"xuanshuimrfz": {
			audio: ["作战中1", "作战中2", "作战中3"],
			zhuanhuanji(player, skill) {
				if (!player.storage.xuanshuimrfz) {
					//@ts-ignore
					lib.skill.xuanshuimrfz.init(player, skill);
				}
				let storage = player.storage.xuanshuimrfz;
				if (storage.index >= 3) storage.index = 0;
				else storage.index += 1;
				lib.skill.xuanshuimrfz.updateSuit(player);
			},
			/**@param {Player} player  */
			updateSuit(player) {
				game.broadcastAll(player => {
					lib.translate[`xuanshuimrfz_bg`] = get.translation(lib.skill.xuanshuimrfz.suitList[player.storage.xuanshuimrfz.index || 0]);
					const ui = player.marks?.xuanshuimrfz?.querySelector(".background.skillmark");
					if (ui) {
						ui.innerHTML = lib.translate[`xuanshuimrfz_bg`];
					}
					//@ts-ignore
				}, player);
			},
			/**@param {Player} player  */
			getUsedSuit(player) {
				const used:any[] = [];
				const histroies = player.getHistory("useSkill", evt => evt.skill === "xuanshuimrfz");
				for (const history of histroies) {
					const event = history.event;
					/** @type {GameEvent} */
					//@ts-ignore
					const evt = event.getParent(2);
					if (Object.keys(evt).length > 0 && evt !== null && evt.card) {
						if (lib.skill.xuanshuimrfz.suitList.includes(get.suit(evt.card))) used.add(get.suit(evt.card));
					}
				}

				return used;
			},
			forced: true,
			init(player, skill) {
				player.storage[skill] = {
					index: 0,
					get used() {
						return lib.skill.xuanshuimrfz.getUsedSuit(player);
					},
				};
				lib.skill.xuanshuimrfz.updateSuit(player);
			},
			suitList: ["spade", "club", "heart", "diamond"],
			mark: true,
			intro: {
				content(storage, player) {
					return `·当前花色:${get.translation(lib.skill.xuanshuimrfz.suitList[player.storage.xuanshuimrfz.index || 0])}<br>·已使用花色:${get.translation(player.storage.xuanshuimrfz.used)}`;
				},
			},
			onremove: true,
			trigger: {
				player: "useCard1",
			},
			prompt(event) {
				//@ts-ignore
				const num = lib.skill.xuanshuimrfz.suitList.indexOf(get.suit(event.card)) || 0;
				return `【旋说】:是否摸${num + 1}张牌`;
			},
			filter(event, player) {
				return _status.currentPhase === player;
			},
			async content(event, trigger, player) {
				let used = player.storage.xuanshuimrfz.used;
				if (used.length >= 4) {
					player.disableSkill("xuanshuimrfz", ["xuanshuimrfz"]);
					player.when({ global: "phaseEnd" }).step(async (event, trigger, player) => {
						player.enableSkill("xuanshuimrfz");
					});
				}

				if (get.is.zhuanhuanji("xuanshuimrfz", player)) {
					const num = player.storage.xuanshuimrfz.index + 1 || 1;
					player.changeZhuanhuanji("xuanshuimrfz");
					player.draw(num);
				} else {
					const num = lib.skill.xuanshuimrfz.suitList.indexOf(get.suit(trigger.card));
					if (num !== -1) player.draw(num + 1);
					lib.skill.xuanshuimrfz.updateSuit(player);
				}
			},
			mod: {
				cardEnabled(card, player) {
					const suit = lib.skill.xuanshuimrfz.suitList[player.storage.xuanshuimrfz.index || 0];
					if (get.suit((card as VCard)) !== suit && lib.skill.xuanshuimrfz.forced === true && _status.currentPhase === player) {
						return false;
					}
				},
				cardSavable(card, player) {
					const suit = lib.skill.xuanshuimrfz.suitList[player.storage.xuanshuimrfz.index || 0];
					if (get.suit((card as VCard)) !== suit && lib.skill.xuanshuimrfz.forced === true && _status.currentPhase === player) {
						return false;
					}
				},
			},
		},
	"pozemrfz": {
			audio: ["部署2", "进驻设施"],
			limited: true,
			enable: "phaseUse",
			usable: 1,
			onremove: true,
			filter(event, player) {
				const skills = player.getOriginalSkills().filter(skill => {
					const info = get.info(skill);
					return Object.keys(info).some(key => ["forced", "locked", "zhuanhuanji", "juexingji", "limited", "dutySkill"].includes(key));
				});
				return player.storage.pozemrfz !== true && skills.length > 0;
			},
			async content(event, trigger, player) {
				player.awakenSkill("pozemrfz");

				const skills = player.getOriginalSkills().filter(skill => {
					const info = get.info(skill);
					//就这么多吧，其它的技能标签懒得加了
					return Object.keys(info).some(key => ["forced", "locked", "zhuanhuanji", "juexingji", "limited", "dutySkill"].includes(key));
				});
				const { index } = await player
					.chooseControl({
						controls:skills.map(skill => get.translation(skill))
					})
					.set(
						"choiceList",
						skills.map(skill => `${get.translation(skill)}:${get.skillInfoTranslation(skill)}`)
					)
					.set("displayIndex", false)
					.set("prompt", `请选择你要删除标签的技能`)
					.set("ai", () => {
						//@ts-ignore
						const { skills, player } = get.event();
						if (!skills.includes("xuanshuimrfz")) return "pozemrfz";
						if (player.countCards("he", "zhuge") > 0 || player.countCards("h", card => get.type(card) === "equip" || get.type(card) === "trick") > 2) return "xuanshuimrfz";
						if (player.hp <= 1) return "xuanshuimrfz";
						return "pozemrfz";
					})
					.set("skills", skills)
					.forResult();
				if (typeof index === "number") {
					let num = 0;
					const skill = skills[index];
					let info = get.info(skill);
					const key = `${player.playerid}_pozemrfz`;
					const tags = ["forced", "locked", "zhuanhuanji", "juexingji", "limited", "dutySkill"];
					// 记录原技能定义对象引用与被删除标签的原值；还原时就地恢复属性，保持 lib.skill 引用不变
					if (tmpSave[key] == null) tmpSave[key] = { name: skill, info, tags: {} };
					const save = tmpSave[key];

					tags.forEach(tag => {
						if (info[tag]) {
							num++;
							save.tags[tag] = info[tag];
							if (tag === "limited") player.restoreSkill(skill);
							delete info[tag];
						}
					});

					if (num > 0) player.draw(num);

					player.when({ player: "phaseEnd", global: "phaseEnd" }).step(async (event, trigger, player) => {
						const record = tmpSave[key];
						if (record && record.info) {
							for (const tag in record.tags) record.info[tag] = record.tags[tag];
							//还原完删掉，否则这条记录会一直挂在跨对局复用的 tmpSave 上
							delete tmpSave[key];
						}
					});
				}
			},
		},
});

translate({
	"char_4214_cairn": "响石",
	"xuanshuimrfz": "旋说",
	"xuanshuimrfz_info": "锁定技,转换技,你的回合内,你只能使用①♠②♣③♥④♦的手牌，且当你使用手牌时，你摸等同于当前项数的牌，若你本回合执行过【旋说】的所有选项，则本回合【旋说】失效。",
	"pozemrfz": "破则",
	"pozemrfz_info": "限定技，出牌阶段限一次，你可以删除你武将牌上其中一个技能的所有标签直到本回合结束，然后你摸X张牌。（X=你此次删除的标签数）",
});

characterTitle("char_4214_cairn", "<font color = #a52a2a>特殊渠道顾问</font>");

characterIntro("char_4214_cairn", "费尔南·伯恩，哥伦比亚人，经营着一家以“哪儿都能去”闻名的独立旅行社。除了已故的荣誉社员马丁·伯恩，费尔南便是该社的唯一成员。<br>接受治疗的同时，费尔南也与罗德岛达成了合作，以“响石”为代号，在各类外勤任务中行使向导职责。");

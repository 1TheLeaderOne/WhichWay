/**
 * 矢量突破的内容拓展（DLC）数据：干员组合 → 关卡增益。
 *
 * 旧版 `lib.characterSort` 等全局对象在现版本仍存在，但 DLC 的 effect.content 由
 * function.ts 在 `characterAppeared` 时机调用，因此这里只保存数据，不引用旧版 `game.vbtUT`。
 *
 * ⚠️ `chars` 里的干员 id 必须用**当前**的明日方舟 uid 形式（`char_XXX_yyyy`）。
 * 旧版这 15 组全是改名前的 `{拼音}mrfz` id（如 `xiaoyangmrfz`），现版本已全部改名，
 * 迁移对照表在 `json/legacyCharIds.json`。留着旧 id 的后果不是「少几个敌人」而是整屏崩：
 * 战场侦查用 `ui.create.buttonPresets.character(旧id)` 画敌人，引擎在
 * `get.numStr(undefined).toString()` 处抛 TypeError，createEmeryInfo 中断，
 * 「上一关 / 返回当前关卡 / 下一关」按钮与敌人卡都不会出现（已实测复现）。
 * 以后干员再改名，这里要跟着改。
 */
export const dlcData: Record<string, any> = {
	landengzhanshu:{
		name:"兰登战术",
		chars:["char_332_archet","char_300_phenxi","char_219_meteo"],
		effect:{
			intro:["使用【杀】的次数+1","敌方所有角色获得“武圣”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					char.addSkill("wusheng");
					char.addSkill("usableShaRosetta");
				}
			}
		},
	},

	zhigaoqiangdu:{
		name:"至高强度",
		chars:["char_427_vigil","char_1502_crosly","char_4011_lessng"],
		effect:{
			intro:["使用【杀】的次数+1","敌方所有角色获得“武圣”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					char.addSkill("wusheng");
					char.addSkill("usableShaRosetta");
				}
			}
		},
	},

	yumenshitu:{
		name:"玉门师徒",
		chars:["char_2024_chyue","char_4082_qiubai"],
		effect:{
			intro:["使用【杀】的次数+1","敌方所有角色获得“卫境”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					char.addSkill("weijing");
					char.addSkill("usableShaRosetta");
				}
			}
		},
	},

	zuobangyoubi:{
		name:"左膀右臂",
		chars:["char_206_gnosis","char_4116_blkkgt"],
		effect:{
			intro:["使用【杀】的次数+1","初始手牌+2","敌方获得技能兴邦"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					char.addSkill("new_xinbangmrfz");
					await char.draw(2);
					char.addSkill("usableShaRosetta");
				}
			}
		},
	},

	dengshanzhe:{
		name:"登山者",
		chars:["char_1016_agoat2","char_180_amgoat"],
		effect:{
			intro:["初始体力+2","使用【杀】的次数+1","初始手牌+4"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp(2);
					await char.recover(2);
					await char.draw(4);
					char.addSkill("usableShaRosetta");
				}
			}
		},
	},

	weishidaier:{
		name:"唯时代尔",
		chars:["char_1035_wisdel","char_4133_logos"],
		effect:{
			intro:["初始体力+1","使用【杀】的次数+1","拥有“智迟”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp();
					await char.recover();
					char.addSkill(["zhichi","usableShaRosetta"]);
				}
			}
		},
	},

	jiajucheng:{
		name:"家具城",
		chars:["char_2012_typhon","char_4117_ray"],
		effect:{
			intro:["敌方所有角色获得“ol谮构”","初始体力+1","使用【杀】的次数+1"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp();
					await char.recover();
					char.addSkill(["zengou","usableShaRosetta"]);
				}
			}
		},
	},

	caifengchahuahui:{
		name:"裁缝茶话会",
		chars:["char_252_bibeak","char_4155_talr","teleixiyamrfz"],
		effect:{
			intro:["敌方所有角色获得“飞影”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					char.addSkill("feiying");
				}
			}
		},
	},

	yingliuzhizhu:{
		name:"影流之主",
		chars:["char_002_amiya","char_1037_amiya3","char_1001_amiya2"],
		effect:{
			intro:["初始体力+1","敌方所有角色获得“界仁德”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp();
					await char.recover();
					char.addSkill("rerende");
				}
			}
		},
	},

	fengbaotujidui:{
		name:"风暴突击队",
		chars:["char_222_bpipe","char_4039_horn"],
		effect:{
			intro:["拥有技能“果决”","初始手牌+2"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.draw(2);
					char.addSkill("guojueRosetta");
				}
			}
		},
	},

	butui:{
		name:"不退",
		chars:["teleixisimrfz"],
		effect:{
			intro:["拥有技能“果决”、“贤望”","初始手牌+3"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.draw(3);
					char.addSkill(["guojueRosetta","xianwang"]);
				}
			}
		},
	},

	laiousixiaodui:{
		name:"莱欧斯小队",
		chars:["char_4142_laios","char_4141_marcil","char_4143_sensi","char_4144_chilc"],
		effect:{
			intro:"敌方随机一名角色获得‘同协’",
			async content(event, trigger, player, emeries) {
				emeries.randomGet().addSkill("tongxie");
			}
		},
	},

	taoqibao:{
		name:"母子出游",
		chars:["char_4026_vulpis","char_358_lisa"],
		effect:{
			intro:["初始体力+1","敌方所有角色获得“无双”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp();
					await char.recover();
					char.addSkill("wushuang");
				}
			}
		},
	},

	chuancheng:{
		name:"传承",
		chars:["teleixiyamrfz","char_1037_amiya3"],
		effect:{
			intro:"初始体力+1",
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp();
					await char.recover();
				}
			}
		},
	},

	shenpantingzhihuo:{
		name:"审判庭之火",
		chars:["char_4009_irene"],
		effect:{
			intro:["体力上限+3","拥有技能“果决”"],
			async content(event, trigger, player, emeries) {
				for(let char of emeries){
					await char.gainMaxHp(3);
					await char.recover(3);
					char.addSkill("guojueRosetta");
				}
			}
		},
	},
}

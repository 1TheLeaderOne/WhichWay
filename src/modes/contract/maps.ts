import { whichWayFile } from "../../file.js";

/**
 * 危机合约的指标数据（旧版 mode/contract/maps.js）。
 *
 * metrics：3 行 × 14 列的指标图标表，dif 表示行（新手 / 入门 / 高阶）。
 * metrics_maps：指标 id -> 指标信息（名称 / 介绍 / 标签 / 技能 / 分数 / 前置指标）。
 * metricsType：指标分类（战略 / 应变 / 筹划 / 洞察 / 技巧 / 调遣）。
 */
const primeval: any = {
	metrics: [
		["noplace:新手", "1", "4", "7", "9", "22", null, "46", "27", null, "36", "30", null, null, null],
		["noplace:入门", "2", "5", "8", "10", "23", "37", "47", "28", "12", "39", "31", "52", "44", "13"],
		["noplace:高阶", null, null, null, null, "24", "38", "48", "59", "20", "40", "29", "62", "45", "98"],
	],
	metrics_maps: {
		13: {
			name: "环境：呼吸困难",
			intro: "受到【活性源石风暴】影响的角色手牌上限-1",
			plan: true,
			skill: ["dyspnea", 1],
			point: 30,
		},

		98: {
			name: "环境：显性污染",
			intro: "因【活性源石风暴】而流失的体力+1",
			plan: true,
			skill: ["contaminatePlus", 1],
			point: 50,
		},

		44: {
			name: "目标：隐秘行动I",
			intro: "游戏开始时，你令一名友方角色受到一点伤害",
			dispatch: true,
			skill: ["covertOperations", 1],
		},
		45: {
			name: "目标：隐秘行动Ⅱ",
			intro: "游戏开始时，你令一名友方角色受到一点伤害并弃置一张手牌",
			dispatch: true,
			skill: ["covertOperations", 2],
			base: "44",
		},

		59: {
			name: "反装甲",
			intro: "所有敌人初始护甲值+1",
			strategy: true,
			skill: ["antiArmor", 1],
		},

		62: {
			name: "“灵幛”：灵巧Ⅱ",
			intro: "‘灵障’获得【天辩】（同类效果叠加）",
			techniques: true,
			skill: ["dexterous", 2],
			base: "52",
		},
		52: {
			name: "“灵幛”：灵巧Ⅰ",
			intro: "‘灵障’的出牌阶段结束时，若其本轮没有受到过伤害，其发动一次【吞噬】（同类效果叠加）",
			techniques: true,
			skill: ["dexterous", 1],
		},

		30: {
			name: "魂灵涡流：扭曲Ⅰ",
			intro: "‘魂灵涡流’的初始体力上限+1（同类效果叠加）",
			techniques: true,
			skill: ["twist", 1],
		},
		31: {
			name: "魂灵涡流：扭曲Ⅱ",
			intro: "‘魂灵涡流’的宝具栏将被替换成防具栏（同类效果叠加）",
			techniques: true,
			skill: ["twist", 2],
			base: "30",
		},
		29: {
			name: "魂灵涡流：扭曲Ⅲ",
			intro: "游戏开始时，将两张防具牌置于‘魂灵涡流’的装备区内（同类效果叠加）",
			techniques: true,
			skill: ["twist", 3],
			base: "31",
		},

		40: {
			name: "爱国者：源石血液",
			intro: "当'爱国者'造成伤害时，若其受到【活性源石风暴】的影响，伤害+1",
			techniques: true,
			skill: ["stoneBlood", 1],
		},

		39: {
			name: "爱国者：血肉长城",
			intro: "'爱国者'的初始体力上限+1",
			techniques: true,
			skill: ["wallsFlesh", 1],
		},

		36: {
			name: "爱国者：合成",
			intro: "当‘爱国者’出牌阶段开始时，若其受到【活性源石风暴】的影响，其创建并获得一张【丈八蛇矛（♠A）】(进入弃牌堆后销毁之)",
			insight: true,
			skill: ["synthesis", 1],
		},

		12: {
			name: "环境：致命风暴",
			intro: "【活性源石风暴】影响的范围+1",
			plan: true,
			skill: ["stormLethal", 1],
		},

		20: {
			name: "环境：源石之子",
			intro: "受到【活性源石风暴】影响的敌方角色摸牌阶段额定摸牌数+1",
			plan: true,
			skill: ["stormPower", 1],
		},

		27: {
			name: "目标：战略调度Ⅰ",
			intro: "所有友方单位武将牌上的持恒技失效（同类效果叠加）",
			dispatch: true,
			skill: ["dispatch", 1],
		},
		28: {
			name: "目标：战略调度Ⅱ",
			intro: "所有友方单位武将牌上的觉醒技失效（同类效果叠加）",
			dispatch: true,
			base: "27",
			skill: ["dispatch", 2],
		},

		46: {
			name: "目标：最后防线Ⅰ",
			intro: "所有友方单位护甲值始终为0（同类效果叠加）",
			insight: true,
			skill: ["defense", 1],
		},
		47: {
			name: "目标：最后防线Ⅱ",
			intro: "所有友方单位重整所需轮数的基数+1（同类效果叠加）",
			insight: true,
			base: "46",
			skill: ["defense", 2],
		},
		48: {
			name: "目标：最后防线Ⅲ",
			intro: "所有友方单位进入濒死后立刻死亡（同类效果叠加）",
			insight: true,
			base: "47",
			skill: ["defense", 3],
		},

		37: {
			name: "环境：强风暴Ⅰ",
			intro: "所有友方角色废除防具栏（同类效果叠加）",
			insight: true,
			skill: ["storm", 1],
		},
		38: {
			name: "环境：强风暴Ⅱ",
			intro: "所有友方角色废除进攻马（同类效果叠加）",
			insight: true,
			base: "37",
			skill: ["storm", 2],
		},

		22: {
			name: "目标：深度渗透I",
			intro: "所有友方单位摸牌阶段结束时须弃置一张手牌",
			strain: true,
			overlay: false,
			skill: ["penetration", 1],
		},
		23: {
			name: "目标：深度渗透Ⅱ",
			intro: "所有友方单位摸牌阶段额定摸牌数-1",
			base: "22",
			strain: true,
			overlay: false,
			skill: ["penetration", 2],
		},
		24: {
			name: "目标：深度渗透Ⅲ",
			intro: "所有友方单位摸牌阶段额定摸牌数-1，且摸牌阶段结束时须弃置一张手牌",
			base: "23",
			strain: true,
			overlay: false,
			skill: ["penetration", 3],
		},

		1: {
			name: "源石环境：刺激I",
			intro: "所有敌人对没有手牌的角色造成的伤害+1（同类效果叠加）",
			strategy: true,
			skill: ["stimulate", 1],
		},
		2: {
			name: "源石环境：刺激Ⅱ",
			intro: "所有敌人对装备区没有牌的角色造成的伤害+1（同类效果叠加）",
			base: "1",
			strategy: true,
			skill: ["stimulate", 2],
		},

		4: {
			name: "源石环境：活性I",
			intro: "所有敌人的体力上限+20%（向上取整，同类效果叠加）",
			strategy: true,
			skill: ["activate", 1],
		},
		5: {
			name: "源石环境：活性Ⅱ",
			intro: "所有敌人的体力上限+30%（向上取整，同类效果叠加）",
			base: "4",
			strategy: true,
			skill: ["activate", 2],
		},

		7: {
			name: "源石环境：侵蚀Ⅰ",
			intro: "所有我方单位的初始体力值-20%（向下取整，体力值不会低于1，同类效果叠加）",
			strain: true,
			skill: ["erode", 1],
		},
		8: {
			name: "源石环境：侵蚀Ⅱ",
			intro: "所有我方单位的初始体力值-30%（向下取整，体力值不会低于1，同类效果叠加）",
			base: "7",
			strain: true,
			skill: ["erode", 2],
		},

		9: {
			name: "环境：高价值目标I",
			intro: "所有我方单位的出牌阶段使用的第一张牌装备牌失效（同类效果叠加）",
			strain: true,
			skill: ["highValue", 1],
		},
		10: {
			name: "环境：高价值目标Ⅱ",
			intro: "所有我方单位的出牌阶段使用的第一张牌锦囊牌失效（同类效果叠加）",
			base: "9",
			strain: true,
			skill: ["highValue", 2],
		},
	},
	metricsType: {
		// 战略
		strategy: [],
		//应变
		strain: [],
		//筹划
		plan: [],
		//洞察
		insight: [],
		//技巧
		techniques: [],
		//调遣
		dispatch: [],
	},
};

/** 指标图标地址（统一走 whichWayFile 生成绝对地址） */
function metricsSrc(id: string): string {
	return whichWayFile.compileAbsolutePath("extension/WhichWay/mode/contract/image/metrics/" + id + ".png");
}

// 对metrics的路径进行补全，同时补全分数
primeval.metrics.forEach((arr: any[], dif: number) => {
	if (arr.length) {
		arr.forEach((item: any, index: number) => {
			if (typeof item === "string" && item.length > 0) {
				if (!item.startsWith("noplace:")) {
					arr[index] = { src: metricsSrc(item), id: item };

					//补全分数
					let info = primeval.metrics_maps[item];
					if (info && !info.point) {
						switch (dif) {
							case 0:
								info.point = 10;
								break;
							case 1:
								info.point = 20;
								break;
							case 2:
								info.point = 30;
								break;
							default:
								info.point = undefined;
								break;
						}
					}

					//补全图片路径
					if (info) {
						info.src = metricsSrc(item);
					}

					//补全是否叠加
					if (info && info.overlay === undefined) {
						info.overlay = true;
					}

					//自动添加到指标类型
					let type = Object.keys(primeval.metricsType);
					for (let i = 0; i < type.length; i++) {
						if (info && info[type[i]]) {
							primeval.metricsType[type[i]].add(item);
							info.type = type[i];
							break;
						}
					}
				} else {
					arr[index] = arr[index].replace("noplace:", "");
				}
			}
		});
	}
});

export const contractMaps = primeval;

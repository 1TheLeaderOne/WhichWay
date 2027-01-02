import { get as w, lib as v, game as a, _status as f, ui as d } from "noname";
import { whichWayFile as te } from "./file.js";
import { whichWayUtil as G } from "./utill.js";
const K = {
  metrics: [
    ["noplace:新手", "1", "4", "7", "9", "22", null, "46", "27", null, "36", "30", null, null, null],
    ["noplace:入门", "2", "5", "8", "10", "23", "37", "47", "28", "12", "39", "31", "52", "44", "13"],
    ["noplace:高阶", null, null, null, null, "24", "38", "48", "59", "20", "40", "29", "62", "45", "98"]
  ],
  metrics_maps: {
    13: {
      name: "环境：呼吸困难",
      intro: "受到【活性源石风暴】影响的角色手牌上限-1",
      plan: !0,
      skill: ["dyspnea", 1],
      point: 30
    },
    98: {
      name: "环境：显性污染",
      intro: "因【活性源石风暴】而流失的体力+1",
      plan: !0,
      skill: ["contaminatePlus", 1],
      point: 50
    },
    44: {
      name: "目标：隐秘行动I",
      intro: "游戏开始时，你令一名友方角色受到一点伤害",
      dispatch: !0,
      skill: ["covertOperations", 1]
    },
    45: {
      name: "目标：隐秘行动Ⅱ",
      intro: "游戏开始时，你令一名友方角色受到一点伤害并弃置一张手牌",
      dispatch: !0,
      skill: ["covertOperations", 2],
      base: "44"
    },
    59: {
      name: "反装甲",
      intro: "所有敌人初始护甲值+1",
      strategy: !0,
      skill: ["antiArmor", 1]
    },
    62: {
      name: "“灵幛”：灵巧Ⅱ",
      intro: "‘灵障’获得【天辩】（同类效果叠加）",
      techniques: !0,
      skill: ["dexterous", 2],
      base: "52"
    },
    52: {
      name: "“灵幛”：灵巧Ⅰ",
      intro: "‘灵障’的出牌阶段结束时，若其本轮没有受到过伤害，其发动一次【吞噬】（同类效果叠加）",
      techniques: !0,
      skill: ["dexterous", 1]
    },
    30: {
      name: "魂灵涡流：扭曲Ⅰ",
      intro: "‘魂灵涡流’的初始体力上限+1（同类效果叠加）",
      techniques: !0,
      skill: ["twist", 1]
    },
    31: {
      name: "魂灵涡流：扭曲Ⅱ",
      intro: "‘魂灵涡流’的宝具栏将被替换成防具栏（同类效果叠加）",
      techniques: !0,
      skill: ["twist", 2],
      base: "30"
    },
    29: {
      name: "魂灵涡流：扭曲Ⅲ",
      intro: "游戏开始时，将两张防具牌置于‘魂灵涡流’的装备区内（同类效果叠加）",
      techniques: !0,
      skill: ["twist", 3],
      base: "31"
    },
    40: {
      name: "爱国者：源石血液",
      intro: "当'爱国者'造成伤害时，若其受到【活性源石风暴】的影响，伤害+1",
      techniques: !0,
      skill: ["stoneBlood", 1]
    },
    39: {
      name: "爱国者：血肉长城",
      intro: "'爱国者'的初始体力上限+1",
      techniques: !0,
      skill: ["wallsFlesh", 1]
    },
    36: {
      name: "爱国者：合成",
      intro: "当‘爱国者’出牌阶段开始时，若其受到【活性源石风暴】的影响，其创建并获得一张【丈八蛇矛（♠A）】(进入弃牌堆后销毁之)",
      insight: !0,
      skill: ["synthesis", 1]
    },
    12: {
      name: "环境：致命风暴",
      intro: "【活性源石风暴】影响的范围+1",
      plan: !0,
      skill: ["stormLethal", 1]
    },
    20: {
      name: "环境：源石之子",
      intro: "受到【活性源石风暴】影响的敌方角色摸牌阶段额定摸牌数+1",
      plan: !0,
      skill: ["stormPower", 1]
    },
    27: {
      name: "目标：战略调度Ⅰ",
      intro: "所有友方单位武将牌上的持恒技失效（同类效果叠加）",
      dispatch: !0,
      skill: ["dispatch", 1]
    },
    28: {
      name: "目标：战略调度Ⅱ",
      intro: "所有友方单位武将牌上的觉醒技失效（同类效果叠加）",
      dispatch: !0,
      base: "27",
      skill: ["dispatch", 2]
    },
    46: {
      name: "目标：最后防线Ⅰ",
      intro: "所有友方单位护甲值始终为0（同类效果叠加）",
      insight: !0,
      skill: ["defense", 1]
    },
    47: {
      name: "目标：最后防线Ⅱ",
      intro: "所有友方单位重整所需轮数的基数+1（同类效果叠加）",
      insight: !0,
      base: "46",
      skill: ["defense", 2]
    },
    48: {
      name: "目标：最后防线Ⅲ",
      intro: "所有友方单位进入濒死后立刻死亡（同类效果叠加）",
      insight: !0,
      base: "47",
      skill: ["defense", 3]
    },
    37: {
      name: "环境：强风暴Ⅰ",
      intro: "所有友方角色废除防具栏（同类效果叠加）",
      insight: !0,
      skill: ["storm", 1]
    },
    38: {
      name: "环境：强风暴Ⅱ",
      intro: "所有友方角色废除进攻马（同类效果叠加）",
      insight: !0,
      base: "37",
      skill: ["storm", 2]
    },
    22: {
      name: "目标：深度渗透I",
      intro: "所有友方单位摸牌阶段结束时须弃置一张手牌",
      strain: !0,
      overlay: !1,
      skill: ["penetration", 1]
    },
    23: {
      name: "目标：深度渗透Ⅱ",
      intro: "所有友方单位摸牌阶段额定摸牌数-1",
      base: "22",
      strain: !0,
      overlay: !1,
      skill: ["penetration", 2]
    },
    24: {
      name: "目标：深度渗透Ⅲ",
      intro: "所有友方单位摸牌阶段额定摸牌数-1，且摸牌阶段结束时须弃置一张手牌",
      base: "23",
      strain: !0,
      overlay: !1,
      skill: ["penetration", 3]
    },
    1: {
      name: "源石环境：刺激I",
      intro: "所有敌人对没有手牌的角色造成的伤害+1（同类效果叠加）",
      strategy: !0,
      skill: ["stimulate", 1]
    },
    2: {
      name: "源石环境：刺激Ⅱ",
      intro: "所有敌人对装备区没有牌的角色造成的伤害+1（同类效果叠加）",
      base: "1",
      strategy: !0,
      skill: ["stimulate", 2]
    },
    4: {
      name: "源石环境：活性I",
      intro: "所有敌人的体力上限+20%（向上取整，同类效果叠加）",
      strategy: !0,
      skill: ["activate", 1]
    },
    5: {
      name: "源石环境：活性Ⅱ",
      intro: "所有敌人的体力上限+30%（向上取整，同类效果叠加）",
      base: "4",
      strategy: !0,
      skill: ["activate", 2]
    },
    7: {
      name: "源石环境：侵蚀Ⅰ",
      intro: "所有我方单位的初始体力值-20%（向下取整，体力值不会低于1，同类效果叠加）",
      strain: !0,
      skill: ["erode", 1]
    },
    8: {
      name: "源石环境：侵蚀Ⅱ",
      intro: "所有我方单位的初始体力值-30%（向下取整，体力值不会低于1，同类效果叠加）",
      base: "7",
      strain: !0,
      skill: ["erode", 2]
    },
    9: {
      name: "环境：高价值目标I",
      intro: "所有我方单位的出牌阶段使用的第一张牌装备牌失效（同类效果叠加）",
      strain: !0,
      skill: ["highValue", 1]
    },
    10: {
      name: "环境：高价值目标Ⅱ",
      intro: "所有我方单位的出牌阶段使用的第一张牌锦囊牌失效（同类效果叠加）",
      base: "9",
      strain: !0,
      skill: ["highValue", 2]
    }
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
    dispatch: []
  }
};
function re(t) {
  return te.compileAbsolutePath("extension/WhichWay/mode/contract/image/metrics/" + t + ".png");
}
K.metrics.forEach((t, r) => {
  t.length && t.forEach((e, i) => {
    if (typeof e == "string" && e.length > 0)
      if (e.startsWith("noplace:"))
        t[i] = t[i].replace("noplace:", "");
      else {
        t[i] = { src: re(e), id: e };
        let n = K.metrics_maps[e];
        if (n && !n.point)
          switch (r) {
            case 0:
              n.point = 10;
              break;
            case 1:
              n.point = 20;
              break;
            case 2:
              n.point = 30;
              break;
            default:
              n.point = void 0;
              break;
          }
        n && (n.src = re(e)), n && n.overlay === void 0 && (n.overlay = !0);
        let s = Object.keys(K.metricsType);
        for (let c = 0; c < s.length; c++)
          if (n && n[s[c]]) {
            K.metricsType[s[c]].add(e), n.type = s[c];
            break;
          }
      }
  });
});
const de = K, Z = {
  character: {
    boss_aiguozhemrfz: ["male", "sjzx_group", 4, ["boss_jingjunmrfz", "boss_touqiangmrfz"], []],
    boss_teleixiyamrfz: ["female", "sjzx_group", 4, ["boss_chengaimrfz", "boss_jianfumrfz", "boss_jinzhimrfz"], []],
    boss_hunlingwoliumrfz: ["male", "sjzx_group", 1, ["boss_luanliumrfz", "boss_wanxumrfz"], []],
    boss_lingzhangmrfz: ["male", "sjzx_group", 2, ["boss_tunshimrfz"], []]
  },
  skill: {
    //灵障
    boss_tunshimrfz: {
      audio: !1,
      trigger: { player: "phaseZhunbeiBegin" },
      filter(t, r) {
        return a.hasPlayer((e) => (r.inRange(e) || r.influencedTyphoon()) && r.canCompare(e));
      },
      check(t, r) {
        return a.hasPlayer((e) => (r.inRange(e) || r.influencedTyphoon()) && r.canCompare(e) && w.attitude2(e) < 0);
      },
      async cost(t, r, e) {
        t.result = await e.chooseTarget().set("prompt", "请选择拼点的角色").set("filterTarget", (i, n, s) => (n.inRange(s) || n.influencedTyphoon()) && n.canCompare(s)).set("ai", (i) => w.attitude2(i) < 0).forResult();
      },
      async content(t, r, e) {
        let i = t.targets[0];
        const { result: n } = await e.chooseToCompare(i);
        n.bool && i.damage(e.influencedTyphoon() ? 3 : 2);
      }
    },
    //魂灵涡流
    boss_luanliumrfz: {
      audio: !1,
      persevereSkill: !0,
      forced: !0,
      trigger: { global: "phaseEnd" },
      filter(t, r) {
        return r.next === t.player;
      },
      async content(t, r, e) {
        let i = r.player;
        i.name === "boss_teleixiyamrfz" ? (e.die(), i.draw(3), await i.gainMaxHp().then(() => i.recover())) : (await e.chooseBool("是否对" + w.translation(i) + "造成一点伤害？").set("ai", () => {
          let { player: s, target: c } = f.event;
          return w.attitude2(c) < 0;
        }).set("target", i).forResult().then((s) => s.bool) && i.damage(), e.when({ global: "phaseBegin" }).filter((s, c) => s.player === c.next.next).then(() => {
          a.broadcastAll(
            function(s, c) {
              a.swapSeat(s, c);
            },
            i,
            e
          );
        }).vars({
          target: i
        }));
      }
    },
    boss_wanxumrfz: {
      audio: !1,
      persevereSkill: !0,
      forced: !0,
      forceDie: !0,
      trigger: {
        player: "dieAfter"
      },
      mark: !0,
      intro: {
        content(t, r) {
          return "已复活:" + (r.storage.boss_wanxumrfz || 0) + "次";
        }
      },
      filter(t, r) {
        return r.storage.boss_wanxumrfz < 2 || !r.storage.boss_wanxumrfz;
      },
      async content(t, r, e) {
        e.storage.boss_wanxumrfz || (e.storage.boss_wanxumrfz = 0), await e.revive(e.maxHp), e.draw(3), e.storage.boss_wanxumrfz++;
        let i;
        a.countPlayer2((n) => {
          n.getSeatNum() === 2 && (i = n);
        }), await a.broadcastAll(
          function(n, s) {
            a.swapSeat(n, s);
          },
          i,
          e
        ), e.markSkill("boss_wanxumrfz");
      }
    },
    // 特蕾西娅
    boss_chengaimrfz: {
      audio: !1,
      persevereSkill: !0,
      forced: !0,
      trigger: {
        player: ["damageBegin", "phaseJudgeBefore"],
        global: "roundStart"
      },
      filter(t, r) {
        return t.name === "damage" ? r.countCards("j") > 0 : t.name === "phaseJudge" ? !0 : t.name === "phase";
      },
      async content(t, r, e) {
        if (r.name === "damage")
          r.num--;
        else if (r.name === "phaseJudge")
          r.cancel();
        else {
          let i = e.getCards("j");
          if (i) {
            const n = await e.chooseTarget(!0, [0, i.length]).set("ai", (s) => w.damageEffect(s, e, e) > 0).set("prompt", "请选择至多" + i.length + "名角色，并对其造成一点伤害").forResult().then((s) => s.targets);
            if (n)
              for (let s of n)
                e.line(s), s.damage(1, e);
            e.discard(i);
          }
          ["lebu", "bingliang", "shandian"].forEach((n) => {
            e.canAddJudge(n) && e.addJudge({ name: n }, w.cards(1));
          });
        }
      },
      global: "boss_chengaimrfz_move",
      subSkill: {
        move: {
          audio: !1,
          enable: "phaseUse",
          usable: 1,
          persevereSkill: !0,
          filter(t, r) {
            let e = a.filterPlayer((i) => i.name === "boss_teleixiyamrfz")[0]?.getCards("j");
            return e && e.length > 0 && e.some((i) => r.canAddJudge(i));
          },
          async content(t, r, e) {
            const i = a.filterPlayer((l) => l.name === "boss_teleixiyamrfz")[0], n = await e.choosePlayerCard(!0, "j", i).set("filterButton", (l) => e.canAddJudge(l)).forResult().then((l) => l.links);
            if (!n) return;
            let s = n[0].viewAs || n[0].name, c = n[0];
            e.addJudge({ name: s }, c), i.removeVirtualJudge(c);
          },
          ai: {
            order: 13,
            result: {
              player(t, r) {
                return w.attitude2(a.filterPlayer((e) => e.name === "boss_teleixiyamrfz")[0]) > 0 ? -1 : 1;
              }
            }
          }
        }
      }
    },
    boss_jinzhimrfz: {
      audio: !1,
      persevereSkill: !0,
      forced: !0,
      trigger: { player: "dyingAfter" },
      filter(t, r) {
        return a.hasPlayer((e) => {
          let i = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((n) => !e.isDisabled(n));
          return e !== r && i.length > 0;
        });
      },
      async content(t, r, e) {
        e.recover();
        const i = await e.chooseTarget().set("prompt", "请随机废除一名其他角色的一个装备栏").set("ai", (s) => w.attitude2(s) > 0 ? -1 : s.countDisabledSlot() + 1).set("filterTarget", (s, c, l) => {
          let u = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((m) => !l.isDisabled(m));
          return l !== c && u.length > 0;
        }).forResult("targets");
        let n = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((s) => !i[0].isDisabled(s));
        await i[0].disableEquip(n.randomGet()).then(() => {
          ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((c) => !i[0].isDisabled(c)).length < 1 && i[0].addSkill("boss_jianfumrfz_dying");
        });
      }
    },
    boss_jianfumrfz: {
      audio: !1,
      trigger: { global: "dying" },
      filter(t, r) {
        return t.player !== r;
      },
      async cost(t, r, e) {
        t.result = await e.chooseTarget().set("prompt", "你可以随机废除一名其他角色的一个装备栏").set("ai", (i) => w.attitude2(i) > 0 ? -1 : i.countDisabledSlot() + 1).set("filterTarget", (i, n, s) => {
          let c = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((l) => !s.isDisabled(l));
          return s !== n && c.length > 0;
        }).forResult();
      },
      async content(t, r, e) {
        let i = t.targets[0], n = ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((c) => !i.isDisabled(c));
        async function s() {
          await i.disableEquip(n.randomGet());
        }
        await s().then(() => {
          ["equip1", "equip2", "equip3", "equip4", "equip5"].filter((l) => !i.isDisabled(l)).length < 1 && i.addSkill("boss_jianfumrfz_dying");
        });
      },
      subSkill: {
        dying: {
          audio: !1,
          forced: !0,
          charlotte: !0,
          mark: !0,
          markText: "茧缚",
          intro: {
            name: "茧缚",
            content: "每回合开始时受到一点伤害并跳过所有阶段"
          },
          trigger: {
            player: "phaseBegin"
          },
          async content(t, r, e) {
            e.damage(), e.skipList.add(...v.phaseName);
          }
        }
      }
    },
    // 爱国者
    boss_jingjunmrfz: {
      audio: !1,
      persevereSkill: !0,
      forced: !0,
      trigger: {
        player: ["phaseDrawBegin2", "useCard2"]
      },
      filter(t, r) {
        return t.name === "phaseDraw" ? r.hp >= 3 : r.hp < 3 && t.card && w.name(t.card) === "sha";
      },
      async content(t, r, e) {
        r.name === "phaseDraw" ? r.num += 2 : r.effectCount++;
      }
    },
    boss_touqiangmrfz: {
      audio: !1,
      enable: "phaseUse",
      usable: 1,
      filter(t, r) {
        return r.countCards("he", (e) => w.subtype(e) === "equip1");
      },
      filterTarget(t, r, e) {
        return e !== r;
      },
      filterCard(t, r) {
        return w.subtype(t) === "equip1";
      },
      selectTarget: 1,
      selectCard: 1,
      position: "he",
      async content(t, r, e) {
        t.targets[0].damage(2);
      },
      ai: {
        order: "13",
        result: {
          target: -1
        }
      }
    }
  },
  translate: {
    sjzx_group: "泰拉",
    boss_lingzhangmrfz: "灵障",
    boss_tunshimrfz: "吞噬",
    boss_tunshimrfz_info: "准备阶段，你可以与一名攻击范围内的其他角色拼点，若你赢，你对其造成两点伤害。<br>·受到【活性源石风暴】影响时：准备阶段，你可以与一名其他角色拼点，若你赢，你对其造成三点伤害。",
    boss_hunlingwoliumrfz: "魂灵涡流",
    boss_luanliumrfz: "乱流",
    boss_luanliumrfz_info: "持恒技，你的上家回合结束后，你于其上家回合开始时与其交换座位，若其是‘特蕾西娅’，你死亡，然后其摸三张牌、获得一点体力上限并回复一点体力值，否则你可以对其造成一点伤害。",
    boss_wanxumrfz: "万绪",
    boss_wanxumrfz_info: "持恒技，当你死亡后，若你死亡的次数小于3，你与二号位交换座次，然后你复活、将手牌调整至3并回复所有体力值。",
    boss_aiguozhemrfz: "爱国者",
    boss_jingjunmrfz: "进军",
    boss_jingjunmrfz_info: "持恒技，当你体力值小于3时，你使用的【杀】额外结算一次，当你的体力值不小于3时，你摸牌阶段额外摸两张牌。",
    boss_touqiangmrfz: "投枪",
    boss_touqiangmrfz_info: "出牌阶段限一次，你可以弃置一张武器牌并对一名其他角色造成两点伤害。",
    boss_teleixiyamrfz: "特蕾西娅",
    boss_chengaimrfz: "尘埃",
    boss_chengaimrfz_info: "持恒技，①你始终跳过判定阶段；当你判定区有牌时，你受到的伤害-1。<br>②每轮开始时，你移除你判定区内的所有牌，然后你可以对X名角色造成1点伤害，然后你将牌堆顶三张牌分别当做【乐不思蜀】、【兵粮寸断】和【闪电】置入你的判定区。（X=你以此法移除的牌的数量）<br>③其他角色的出牌阶段限一次，其可以将你判定区内的一张牌移至其判定区内。",
    boss_jianfumrfz: "茧缚",
    boss_jianfumrfz_info: "当有一名其他角色进入濒死状态时，你可以随机废除其一个装备栏，若其装备栏被全部废除，则其回合开始时受到一点伤害并跳过所有阶段。",
    boss_jinzhimrfz: "禁制",
    boss_jinzhimrfz_info: "持恒技，当你脱离濒死状态后，你回复一点体力，然后你随机废除一名其他角色的一个装备栏并执行一次【茧缚】。"
  }
};
for (let t in Z.skill)
  Z.skill[t].ContractBossSkill = !0;
for (let t in Z.character)
  Z.character[t][4].push("forbidai"), Z.character[t][4].push("ext:WhichWay/mode/contract/image/character/" + t + ".png");
const ee = Z, Y = {
  // 呼吸困难
  dyspnea: {
    mod: {
      maxHandcard: function(t, r) {
        if (t.influencedTyphoon()) return r -= 1;
      }
    }
  },
  //显性污染
  contaminatePlus: {
    trigger: {
      player: "typhoonDamageBegin"
    },
    filter(t, r) {
      return this.level > 0 && !t.contaminatePlusTriggered;
    },
    async content(t, r, e) {
      r.contaminatePlusTriggered = !0, a.log(e, "因为", "#g【合约指标】，", "#b活性源石风暴", "流失的体力值+1"), r.num++;
    }
  },
  // 隐秘行动
  covertOperations: {
    trigger: {
      global: "gameStart"
    },
    lastDo: !0,
    filter(t, r) {
      return r.isSide() && this.level > 0 && !t.covertOperationsTriggered;
    },
    async content(t, r, e) {
      r.covertOperationsTriggered = !0;
      let i = v.skill.covertOperations.level, n = "【合约指标】:请令一名友方角色受到一点伤害";
      i > 1 && (n += "，且其须弃置一张牌");
      let c = (await e.chooseTarget(!0).set("prompt", n).set("filterTarget", (l, u, m) => m.isSide()).forResult("targets"))[0];
      c.damage("nosource"), i > 1 && c.chooseToDiscard(!0, "【合约指标】:请弃置一张牌");
    }
  },
  // 反装甲
  antiArmor: {
    trigger: {
      global: "gameStart"
    },
    filter(t, r) {
      return !r.isSide() && this.level > 0;
    },
    async content(t, r, e) {
      e.changeHujia();
    }
  },
  // 灵障灵巧
  dexterous: {
    trigger: {
      player: ["phaseUseEnd", "damageEnd"]
    },
    filter(t, r) {
      return r.name !== "boss_lingzhangmrfz" || r.hasSkill("dexterous_damaged") ? !1 : t.name === "damage" ? !0 : this.level > 0 && !r.isSide();
    },
    async content(t, r, e) {
      if (r.name === "damage")
        e.addTempSkill("dexterous_damaged", { global: "roundStart" });
      else {
        let n = (await e.chooseTarget().set("prompt", "请选择拼点的角色").set("filterTarget", (c, l, u) => (l.inRange(u) || l.influencedTyphoon()) && l.canCompare(u)).set("ai", (c) => w.attitude2(c) < 0).forResult("targets"))[0];
        if (!n) return;
        const { result: s } = await e.chooseToCompare(n);
        s.bool && n.damage(e.influencedTyphoon() ? 3 : 2);
      }
    },
    group: "dexterous_gain",
    subSkill: {
      gain: {
        trigger: {
          global: "gameStart"
        },
        filter(t, r) {
          return !r.isSide() && r.name === "boss_lingzhangmrfz" && this.level > 1;
        },
        async content(t, r, e) {
          e.addSkill("tianbian");
        }
      }
    }
  },
  dexterous_damaged: {},
  // 魂灵涡流扭曲
  twist: {
    trigger: {
      global: "gameStart"
    },
    filter(t, r) {
      return !r.isSide() && r.name === "boss_hunlingwoliumrfz" && this.level > 0;
    },
    async content(t, r, e) {
      if (e.maxHp += 1, e.hp += 1, a.log(e, "因为", "#g【合约指标】", "将体力值和体力上限调整至", e.hp), v.skill.twist.level > 1 && (e.disableEquip(5), e.expandEquip(2)), v.skill.twist.level > 2)
        for (let i = 0; i < 2; i++) {
          let n = w.cardPile((s) => w.subtype(s) === "equip2");
          await e.equip(n);
        }
    }
  },
  // 爱国者源石血液
  stoneBlood: {
    trigger: { source: "damageBegin1" },
    filter(t, r) {
      return r.name === "boss_aiguozhemrfz" && this.level > 0 && r.influencedTyphoon();
    },
    async content(t, r, e) {
      r.num++, a.log(e, "因为", "#g【合约指标】", "造成的伤害+1");
    }
  },
  // 爱国者血肉城墙
  wallsFlesh: {
    trigger: {
      global: "gameStart"
    },
    filter(t, r) {
      return r.name === "boss_aiguozhemrfz" && this.level > 0;
    },
    async content(t, r, e) {
      e.maxHp += 1, e.hp += 1, a.log(e, "因为", "#g【合约指标】", "将体力值和体力上限调整至", e.hp);
    }
  },
  // 爱国者合成
  synthesis: {
    trigger: { player: "phaseUseBegin" },
    filter(t, r) {
      return r.name === "boss_aiguozhemrfz" && this.level > 0 && r.influencedTyphoon();
    },
    async content(t, r, e) {
      let i = a.createCard("zhangba", "spade", 1);
      e.storage.synthesis_destroy || (e.storage.synthesis_destroy = []), e.storage.synthesis_destroy.add(i), e.gain(i), e.addSkill("synthesis_destroy");
    }
  },
  synthesis_destroy: {
    trigger: {
      global: ["loseEnd", "cardsDiscardEnd"]
    },
    forced: !0,
    charlotte: !0,
    popup: !1,
    onremove: !0,
    filter: function(t, r) {
      if (t.name == "lose" && t.position != d.discardPile) return !1;
      var e = r.storage.synthesis_destroy;
      if (!e) return !1;
      for (var i of t.cards)
        if (e.includes(i)) return !0;
      return !1;
    },
    // 旧版是无 步骤 标签的 Step Content（单个 step），这里改为 Async Content
    async content(t, r, e) {
      var i = [], n = e.storage.synthesis_destroy;
      for (var s of r.cards)
        n.includes(s) && (n.remove(s), i.push(s));
      a.cardsGotoSpecial(i), a.log(i, "被移出了游戏"), n.length || e.removeSkill("synthesis_destroy");
    }
  },
  // 致命风暴
  stormLethal: {
    trigger: { global: "enterGame" },
    filter(t, r) {
      return this.level > 0 && !t.stormLethalTriggered;
    },
    async content(t, r, e) {
      r.stormLethalTriggered = !0, a.typhoon.setRange(a.typhoon.range + 1), a.log("因为", "#g【合约指标】", "#b活性源石风暴", "影响范围+1");
    }
  },
  // 源石之子
  stormPower: {
    trigger: { player: "phaseDrawBegin2" },
    filter(t, r) {
      return this.level > 0 && !r.isSide();
    },
    async content(t, r, e) {
      r.num += 1, a.log(e, "因为", "#g【合约指标】", "摸牌阶段额定摸牌数+1");
    }
  },
  // 战略调度
  dispatch: {
    trigger: {
      global: "chooseCharacterBegin"
    },
    filter(t, r) {
      return this.level >= 1 && !t.banSkillTagTriggered;
    },
    async content(t, r, e) {
      r.banSkillTagTriggered = !0;
      let i = ["persevereSkill"].concat(v.skill.dispatch.level > 1 ? ["juexingji"] : []);
      a.metricsBuff.banSkillTag.add(...i);
      let n = {
        persevereSkill: "持恒技",
        juexingji: "觉醒技"
      };
      a.log("因为", "#g【合约指标】", "带有", "#y" + i.map((s) => n[s]).join("、"), "标签的技能被禁用了");
    }
  },
  // 最后防线
  defense: {
    trigger: { global: "gameStart" },
    filter(t, r) {
      return r.dataset.position == 0 && this.level >= 2;
    },
    async content(t, r, e) {
      a.restRound++, a.log("因为", "#g【合约指标】", "友方角色休整轮数+1");
    },
    group: ["defense_die", "defense_noHujia"],
    subSkill: {
      die: {
        trigger: { player: "dying" },
        filter(t, r) {
          return r.isSide() && this.level >= 3;
        },
        async content(t, r, e) {
          e.die(), a.log(e, "因为", "#g【合约指标】", "跳过濒死阶段");
        }
      },
      noHujia: {
        trigger: {
          player: "changeHujiaBegin"
        },
        filter(t, r) {
          return r.isSide() && this.level >= 1;
        },
        async content(t, r, e) {
          e.hujia = 0, r.cancel(), a.log(e, "因为", "#g【合约指标】", "护甲始终为0");
        }
      }
    }
  },
  // 强风暴
  storm: {
    trigger: { global: "gameStart" },
    filter(t, r) {
      return r.isSide();
    },
    async content(t, r, e) {
      ["equip2"].concat(this.level === 1 ? [] : ["equip4"]).forEach((i) => {
        e.disableEquip(i);
      });
    }
  },
  // 渗透
  penetration: {
    trigger: {
      player: "phaseDrawBegin2"
    },
    filter(t, r) {
      return [2, 3].includes(this.level) && r.isSide();
    },
    async content(t, r, e) {
      r.num--, a.log(e, "因为", "#g【合约指标】", "摸牌阶段额定摸牌数-1");
    },
    group: "penetration_dis",
    subSkill: {
      dis: {
        trigger: { player: "phaseDrawEnd" },
        filter(t, r) {
          return r.isSide() && [1, 3].includes(this.level);
        },
        async content(t, r, e) {
          e.chooseToDiscard(!0, "【合约指标】:请弃置一张手牌");
        }
      }
    }
  },
  // 刺激
  stimulate: {
    trigger: { source: "damageBegin1" },
    filter(t, r) {
      const e = this.level === 1 ? "h" : "e";
      return t.player.countCards(e) < 1 && !r.isSide();
    },
    async content(t, r, e) {
      const i = this.level === 1 ? "h" : "e";
      r.player.countCards(i) < 1 && (r.num++, a.log(r.player, "因为", "#g【合约指标】", "受到的伤害+1"));
    }
  },
  // 活性
  activate: {
    trigger: {
      global: "gameStart"
    },
    filter(t, r) {
      return !r.isSide();
    },
    async content(t, r, e) {
      let i = this.level === 1 ? 0.2 : 0.3, n = Math.ceil(e.maxHp * i);
      e.maxHp += n, e.hp += n, a.log(e, "因为", "#g【合约指标】", "将体力值和体力上限调整至", e.hp);
    }
  },
  // 侵蚀
  erode: {
    trigger: {
      global: "gameStart"
    },
    filter(t, r) {
      return r.isSide() && r.hp > 1;
    },
    async content(t, r, e) {
      let i = this.level === 1 ? 0.2 : 0.3;
      e.hp = Math.max(1, Math.floor(e.hp * (1 - i))), a.log(e, "因为", "#g【合约指标】", "将体力值调整至", e.hp);
    }
  },
  // 高价值目标
  highValue: {
    trigger: {
      player: "useCard"
    },
    filter(t, r) {
      let e = this.level === 1 ? ["equip"] : ["equip", "trick"];
      return !r.isSide() || !r.isPhaseUsing() ? !1 : t.card && e.some((i) => w.type2(t.card, r) === i) && r.getHistory("useCard", (i) => e.some((n) => w.type2(i.card) === n)).indexOf(t) === 0;
    },
    async content(t, r, e) {
      a.log(), a.log(e, "使用的", "#y" + w.translation(r.card), "因为", "#g【合约指标】", "失效了"), r.cancel();
    }
  }
};
for (let t in Y) {
  let r = {
    charlotte: !0,
    forced: !0,
    silent: !0,
    audio: !1,
    forceDie: !0
  };
  if (Y[t].subSkill)
    for (let e in Y[t].subSkill)
      Object.assign(Y[t].subSkill[e], {
        ...r,
        sourceSkill: t
      });
  Object.assign(Y[t], r);
}
const ue = Y, he = {
  /*
   * 用于debug
   */
  debug: {
    disableEquipSlot(t, r = 1) {
      ["equip1", "equip2", "equip3", "equip4", "equip5"].randomGets(4).forEach((i) => t.disableEquip(i));
    }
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
  radarChart: void 0,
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
  contractMaps: de,
  /*
   * 选择的指标
   */
  metricsChoose: [],
  /*
   * 指标信息容器
   */
  metricsInfoContainer: void 0,
  /*
   * 指标表格
   */
  metricsTable: void 0,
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
  contractBossPackage: ee,
  /*
   * 显示分数的元素
   */
  showPointElement: void 0,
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
    skills: ue,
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
    startMaxHpPer: 0
  },
  /*
   * 敌人
   */
  contractEnemy: ["boss_hunlingwoliumrfz", "boss_aiguozhemrfz", "boss_lingzhangmrfz", "boss_teleixiyamrfz"],
  /*
   * 源石风暴
   */
  typhoon: void 0,
  getHelpDoc() {
    if (document.querySelector(".contract-help-container") || this._contractHelpDocPending) return;
    this._contractHelpDocPending = !0;
    const t = document.createElement("div");
    t.className = "contract-help-container", t.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        right: 20px;
        bottom: 20px;
        background: white;
        overflow: auto;
        box-shadow: 0 0 10px rgba(0,0,0,0.3);
        z-index: 9999;
    `, t.style.display = "none";
    const r = document.createElement("button");
    r.textContent = "×", r.style.cssText = `
        position: fixed;
        right: 35px;
        top: 30px;
        width: 40px;
        height: 40px;
        border: none;
        background: #ff4444;
        color: white;
        border-radius: 50%;
        font-size: 24px;
        cursor: pointer;
        z-index: 10000;
        transition: 0.3s;
    `, r.onmouseover = () => r.style.background = "#ff0000", r.onmouseout = () => r.style.background = "#ff4444";
    const e = () => {
      this._contractHelpDocPending = !1, t.remove();
    };
    r.onclick = e;
    let i = d.create.div(".contract-help", t);
    const n = new Image();
    n.src = te.compileAbsolutePath("extension/WhichWay/mode/contract/image/help.png"), n.style.width = "100%", n.onload = () => {
      this._contractHelpDocPending = !1, t.style.display = "", t.appendChild(r);
    }, i.appendChild(n), document.body.appendChild(t), n.onerror = () => {
      console.error("图片加载失败"), e();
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
  generateTyphoon(t, r, e) {
    const i = d.create.div(".contract-typhoon", t);
    let n = null, s = null;
    const c = () => {
      n?.remove(), n = null, s && document.removeEventListener("click", s), s = null;
    };
    if (v.config.extension_十周年UI_enable) {
      const u = t.node.campWrap.getBoundingClientRect();
      i.style.left = u.width / 2 + "px";
    }
    const l = (u) => {
      if (u.stopPropagation(), n) {
        c();
        return;
      }
      const m = i.getBoundingClientRect();
      n = d.create.div(".typhoon-dialog", document.body, {
        width: "150px",
        height: "130px",
        position: "absolute",
        left: m.left + window.scrollX - 50 + "px",
        transform: "translateY(-100%)",
        pointerEvents: "auto",
        zIndex: 9999,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        borderRadius: "10px"
      });
      const h = n.getBoundingClientRect();
      n.style.top = m.top + window.scrollY + m.height + h.height + "px", n.innerHTML = "【活性源石风暴】<br>·影响范围：距离小于" + (r || 2) + "的角色<br>·效果：回合开始时流失" + (e || 1) + "点体力", s = (b) => {
        n && !n.contains(b.target) && c();
      }, setTimeout(() => document.addEventListener("click", s));
    };
    return i.addEventListener("click", l), i.currentPlayer = t, i.loseNum = e || 1, i.influence = [], i.range = r || 2, i.setRange = function(u) {
      this.range = u, this.update();
    }, a.players.forEach((u) => {
      w.distance(t, u) < i.range && i.influence.push(u);
    }), i.update = function() {
      this.influence = [], a.players.forEach((h) => {
        w.distance(t, h) < i.range && i.influence.push(h);
      });
      let u = this.getPath()[0];
      if (this.nextTarget = u, document.querySelector(".contract-typhoonPredict")?.remove(), this.currentPlayer !== u && u) {
        const h = d.create.div(".contract-typhoonPredict", u);
        if (v.config.extension_十周年UI_enable) {
          const b = u.node.campWrap.getBoundingClientRect();
          h.style.left = b.width / 2 + "px";
        }
      }
      if (i.currentPlayer.getSeatNum() !== i.seat) {
        let h = a.findPlayer((b) => b.getSeatNum() === i.seat);
        i.moveTo(h);
      }
    }, i.getPath = function() {
      let u = function(b) {
        let _ = a.findPlayer((p) => p.countCards("e", "contract_xiying") > 0), y = i.currentPlayer, T = [];
        if (!_ || !y) return a.filterPlayer((p) => p.getSeatNum() == 1);
        if (y === _) return [y];
        for (; y !== _; )
          y = y[b ? "next" : "previous"], T.push(y);
        return T;
      }, m = u(!0), h = u(!1);
      return m.length > h.length ? h : m;
    }, i.nextTarget = i.getPath()[0], i.seat = t.getSeatNum(), i.moveTo = function(u) {
      this.cleanup(), a.generateTyphoon(u, this.range, this.loseNum);
    }, i.next = function() {
      this.cleanup(), a.generateTyphoon(this.currentPlayer.next, this.range, this.loseNum);
    }, i.previous = function() {
      this.cleanup(), a.generateTyphoon(this.currentPlayer.previous, this.range, this.loseNum);
    }, i.cleanup = function() {
      c(), i.removeEventListener("click", l), i.remove();
    }, this.typhoon = i, i.update(), i;
  },
  /*
   * 生成【吸引信标】
   */
  generateBeacon() {
    const t = a.createEvent("generateBeacon");
    return t.setContent(async function(r, e, i) {
      for (; ; ) {
        let c = function(p) {
          let z = p.slice().sort((E, x) => w.number(x) - w.number(E));
          return z.filter((E) => w.number(E) === w.number(z[0]));
        }, l = a.createCard("contract_xiying", "heart", 13), u = [];
        for (let p of a.players) {
          const z = await p.chooseCard().set("prompt", "【争夺信标】:是否展示一张手牌？").set("prompt2", "游戏开始时，所有角色可以同时展示一张手牌，然后将所有因此展示的牌置入弃牌堆，若[展示的牌中有唯一最大的/没有展示的牌]，[展示此牌的角色将【吸引信标】/将【吸引信标】]置入[任意角色/一号位]的宝具栏，否则重复这个流程").set("ai", (E) => {
            let x = w.player(), S = a.players.slice().filter((o) => o.side == x.side).map((o) => o.getCards("h")).flat().sort((o, g) => w.number(g) - w.number(o)), k = S.filter((o) => w.number(o) === w.number(S[0])).sort((o, g) => w.value(o, x) - w.value(g, x));
            return E === k[0] ? 1 : -1;
          }).forResult().then((E) => E.cards);
          z?.length > 0 && u.push({ player: p, card: z[0] });
        }
        if (u.length === 0) {
          a.findPlayer((z) => z.dataset.position == 0).equip(l);
          return;
        }
        var n = d.create.dialog("【吸引信标】争夺", u.map((p) => p.card));
        n.videoId = v.status.videoId++;
        let m = d.dialog.buttons.slice().map((p) => p.link), h = c(m), b;
        for (var s = 0; s < u.length; s++) {
          let p = w.translation(u[s].player.name);
          h.includes(n.buttons[s].link) && (b = u[s].player, p = p + "(最大)"), n.buttons[s].querySelector(".info").innerHTML = p;
        }
        let { promise: _, resolve: y } = Promise.withResolvers();
        setTimeout(() => {
          n.remove(), y();
        }, 2e3), await _;
        for (const p of u)
          a.cardsDiscard(p.card);
        if (d.updatehl(), c(u.map((p) => p.card)).length === 1 && b) {
          const p = await b.chooseTarget(!0).set("prompt", "请将【吸引信标】置入一名角色的装备区").set("ai", (z) => w.attitude2(z) < 0).set("filterTarget", (z, E, x) => x.canEquip(l)).forResult().then((z) => z.targets);
          p && p.length && p[0].equip(l);
          return;
        } else if (!b) return;
      }
    }), t;
  },
  chooseCharacter() {
    const t = a.createEvent("chooseCharacter");
    return t.showConfig = !0, t.setContent(async function(r, e, i) {
      await r.trigger("chooseCharacterBegin");
      for (let x in v.character) {
        let S = v.character[x];
        if (v.filter.characterDisabled(x)) continue;
        let k = a.metricsBuff.banSkillTag;
        for (let o of S.skills) {
          let g = v.skill[o];
          g && !g.ContractBossSkill && k.some((C) => Object.keys(g).includes(C)) && S.skills.remove(o);
        }
        S.hasHiddenSkill = !1;
      }
      d.arena.classList.add("choose-character");
      for (var n = 0; n < a.players.length; n++) {
        let x = a.players[n];
        [0, 1, 2, 3].includes(n) ? x.side = !0 : x.side = !1;
      }
      var s = a.me;
      for (f.firstAct = s; s.node.name.innerHTML = w.verticalStr(w.cnNumber(Number(s.dataset.position) + 1, !0) + "号位"), s = s.next, s != f.firstAct; )
        ;
      for (var n = 0; n < a.players.length; n++)
        a.players[n].side == a.me.side ? (a.players[n].node.identity.firstChild.innerHTML = "友", a.players[n].identity = "friend") : (a.players[n].node.identity.firstChild.innerHTML = "敌", a.players[n].identity = "enemy"), a.players[n].node.identity.dataset.color = a.players[n].side + "zhu";
      r.characterList = [];
      for (var n in v.character)
        v.character[n], !v.filter.characterDisabled(n) && r.characterList.push(n);
      let c = a.players.filter((x) => x.side === a.me.side).length;
      var l = r.characterList.randomGets(40);
      let u;
      if (a.metricsBuff.banSkillTag.length) {
        let x = {
          persevereSkill: "持恒技",
          juexingji: "觉醒技"
        };
        u = a.metricsBuff.banSkillTag.map((S) => x[S]).join("、");
      }
      var m = "请选择友方角色(共" + c + "名)";
      u && (m += "<br>带有" + u + "标签的技能被禁用！");
      var h = d.create.dialog(m, "hidden");
      h.add([l, "character"]);
      for (var b of h.buttons) {
        var _ = function(x) {
          if (v.seekCharacterReplace(x.link)) {
            var S = d.create.div(".button.replaceButton", x);
            S[v.experimental.symbol.itemType] = "button", x.node.replaceButton = S, S.innerHTML = "切换", S._node = x, S.addEventListener(v.config.touchscreen ? "touchend" : "click", function() {
              f.tempNoButton = !0;
              var k = this._node, o = v.seekCharacterReplace(k._link), g = k.link, C = o.indexOf(g);
              C == o.length - 1 ? C = 0 : C++, g = o[C], k.link = g, k.refresh(k, g), _(k), setTimeout(function() {
                delete f.tempNoButton;
              }, 200);
            });
          }
        };
        _(b);
      }
      r.dialog = h;
      const y = a.me.chooseButton(!0);
      y.set("dialog", r.dialog), y.set("onfree", !0), y.set("selectButton", [c, c]), y.set("ai", () => Math.random()), d.create.cheat = function() {
        f.createControl = d.cheat2, d.cheat = d.create.control("更换", function() {
          if (!(d.cheat2 && d.cheat2.dialog == f.event.dialog)) {
            a.changeCoin && a.changeCoin(-3), r.characterList.randomSort(), l = r.characterList.slice(0, 5);
            for (var x = d.create.div(".buttons"), S = f.event.dialog.buttons[3].parentNode, k = 0; k < 5; k++)
              f.event.dialog.buttons[k] = d.create.button(l[k], "character", x);
            f.event.dialog.content.insertBefore(x, S);
            for (var o of f.event.dialog.buttons.slice(3)) {
              var g = function(C) {
                if (v.seekCharacterReplace(C.link)) {
                  var q = d.create.div(".button.replaceButton", C);
                  q[v.experimental.symbol.itemType] = "button", C.node.replaceButton = q, q.innerHTML = "切换", q._node = C, q.addEventListener(v.config.touchscreen ? "touchend" : "click", function() {
                    f.tempNoButton = !0;
                    var B = this._node, L = v.seekCharacterReplace(B._link), H = B.link, D = L.indexOf(H);
                    D == L.length - 1 ? D = 0 : D++, H = L[D], B.link = H, B.refresh(B, H), g(B), setTimeout(function() {
                      delete f.tempNoButton;
                    }, 200);
                  });
                }
              };
              g(o);
            }
            x.animate("start"), S.remove(), a.uncheck(), a.check();
          }
        }), delete f.createControl;
      }, v.onfree ? v.onfree.push(function() {
        r.dialogxx = d.create.characterDialog("heightset"), d.cheat2 && (d.cheat2.animate("controlpressdownx", 500), d.cheat2.classList.remove("disabled"));
      }) : r.dialogxx = d.create.characterDialog("heightset"), d.create.cheat2 = function() {
        return d.cheat2 = d.create.control("自由选将", function() {
          this.dialog == f.event.dialog ? (this.dialog.close(), f.event.dialog = this.backup, this.backup.open(), delete this.backup, a.uncheck(), a.check(), d.cheat && (d.cheat.animate("controlpressdownx", 500), d.cheat.classList.remove("disabled"))) : (this.backup = f.event.dialog, f.event.dialog.close(), f.event.dialog = f.event.parent.dialogxx, this.dialog = f.event.dialog, this.dialog.open(), a.uncheck(), a.check(), d.cheat && d.cheat.classList.add("disabled")), f.event.dialogFreeChoose = this.dialog;
        }), v.onfree && d.cheat2.classList.add("disabled"), d.cheat2;
      }, d.create.cheat2(), a.me.classList.add("selectedx");
      const T = await y.forResult();
      d.cheat && (d.cheat.remove(), delete d.cheat), d.cheat2 && (d.cheat2.remove(), delete d.cheat2), r.dialog.close(), f.event.dialogFreeChoose && (f.event.dialogFreeChoose.close(), delete f.event.dialogFreeChoose), a.addRecentCharacter(...T.links);
      let p = T.links.slice();
      r.characterList.removeArray(T.links), a.me.classList.remove("selectedx");
      for (let x of a.players.filter((S) => S.side === a.me.side))
        x.init(p.shift());
      let z = a.contractEnemy.slice();
      for (var E of a.players.filter((x) => x.side !== a.me.side))
        E.init(z.shift());
      setTimeout(function() {
        d.arena.classList.remove("choose-character");
      }, 500), await r.trigger("chooseCharacterAfter");
    }), t;
  },
  checkResult() {
    let t = G.config("contractSave");
    t || (t = { score: 0 });
    let r = 0;
    a.getPointType().forEach((e) => r += e), r = Math.max(r, t.score), t.score = r, a.hasPlayer((e) => e.side == !1) || (G.saveConfig("contractSave", t), a.over(!0)), a.hasPlayer((e) => e.side == !0) || a.over(!1);
  },
  /*
   * 获取不省略的选择的指标
   */
  expandMetrics() {
    let t = [], r = this.metricsChoose, e = this.contractMaps.metrics_maps;
    function i(n) {
      let s = e[n];
      s.base && (t.add(s.base), i(s.base)), t.add(n);
    }
    for (let n of r)
      i(n);
    return t;
  },
  /*
   * 统计指标各项分支的分数
   */
  getPointType() {
    let t = this.contractMaps.metrics_maps, r = a.expandMetrics(), e = [0, 0, 0, 0, 0, 0];
    return r.forEach((i) => {
      function n(s) {
        let c = t[s];
        switch (c.type) {
          case "strategy":
            e[0] += c.point;
            break;
          case "strain":
            e[1] += c.point;
            break;
          case "plan":
            e[2] += c.point;
            break;
          case "techniques":
            e[3] += c.point;
            break;
          case "insight":
            e[4] += c.point;
            break;
          case "dispatch":
            e[5] += c.point;
            break;
        }
      }
      n(i);
    }), e;
  },
  /*
   * 加载所有必须的css
   */
  loadContractCss() {
    a.getFileList("extension/WhichWay/mode/contract/css", (t, r) => {
      for (let e = 0; e < r.length; e++) {
        const i = r[e];
        i.endsWith(".css") && v.init.css("extension/WhichWay/mode/contract/css/" + i, null);
      }
    });
  },
  /*
   * 隐藏ui.system中的部分选项
   */
  hideSystemOption() {
    d.system.style.backgroundColor = "rgb(85 73 73 / 80%)";
    for (let t of d.system.childNodes)
      for (let r of t.childNodes) {
        let e = r.innerHTML;
        r.style.display === "none" && this.systemHide.push(e), this.showSystem.includes(e) || (r.style.display = "none");
      }
  },
  /*
   * 展示ui.system中的部分选项
   */
  showSystemOption() {
    d.system.style.backgroundColor = "", d.system.style.zIndex = "", d.menuContainer && (d.menuContainer.style.zIndex = "");
    for (let t of d.system.childNodes)
      for (let r of t.childNodes) {
        let e = r.innerHTML;
        this.systemHide.includes(e) || (r.style.display = "");
      }
  },
  /*
   * 判断指标是否可选
   */
  canChooseMetrics(t) {
    if (t.parentElement.classList.contains("contract-metrics-locked")) return !1;
    let e = this.contractMaps.metrics_maps[t.id];
    if (!e) return !1;
    if (!e.base) return !0;
    let i = !1;
    return this.metricsTable.querySelectorAll(".contract-metrics").forEach((n) => {
      n.id === e.base && n.parentElement.classList.contains("contract-metrics-locked") && (i = !0);
    }), this.metricsChoose.includes(e.base) || i;
  },
  /*
   * 开始游戏
   */
  contractStartGame() {
    this.compileContractMetrics(), this.showSystemOption(), document.querySelector(".contract-background").remove(), a.resume();
  },
  /*
   * 构建指标列表，建立指标与实际效果的联系
   */
  compileContractMetrics() {
    let t = this.contractMaps.metrics_maps, r = this.metricsChoose;
    for (let e of r) {
      let i = t[e];
      i.skill && (Array.isArray(i.skill) || (i.skill = [i.skill, 1]), this.metricsBuff.list[i.skill[0]] = i.skill[1]);
    }
    return console.log(this.metricsBuff.list), this.metricsBuff.list;
  },
  /*
   * 创建开始界面
   */
  createStartUI() {
    d.system.style.zIndex = "11";
    const t = a.observeSelectorAddition(["dialog", "popped", "hoverdialog", "static"], (k) => {
      f.contractStartGame ? t.disconnect() : k.style.zIndex = "11";
    }), r = a.observeSelectorAddition(
      ["menu-container", "new-menu-container"],
      (k) => {
        k.style.zIndex = "11", r.disconnect();
      }
    ), e = d.create.div(".contract-background", document.body), i = d.create.div(".contract-container", e, {
      top: d.system.clientHeight + "px"
    });
    setTimeout(() => {
      i.style.height = e.clientHeight - d.system.clientHeight + "px";
    }, 1e3);
    const n = d.create.div(".contract-general", i, {
      width: "20%",
      height: "50%",
      left: "1%",
      top: "4%",
      display: "flex",
      flexWrap: "wrap"
    }), s = d.create.div(".contract-total-title", n, {
      width: "100%",
      height: "20%",
      position: "relative",
      display: "flex",
      justifyContent: "center",
      fontSize: "larger"
    });
    s.innerHTML = "<p>圣所评喻</p>";
    const c = d.create.div(".contract-total-record", n, {
      width: "100%",
      height: "80%",
      boxSizing: "border-box",
      overflow: "hidden",
      position: "relative"
    }), l = this.createRadarChart({
      container: c,
      data: {
        labels: ["战略", "应变", "筹划", "技巧", "洞察", "调遣"],
        values: [0, 0, 0, 0, 0, 0]
      },
      colors: {
        grid: "rgba(0, 0, 0, 0.1)",
        fill: "rgba(255, 152, 0, 0.2)",
        stroke: "#ff9800"
      },
      fontSize: 12,
      levels: 4,
      maxValue: 200
    });
    setTimeout(() => {
      l.updateData([0, 0, 0, 0, 0, 0]);
    }, 1e3), a.debug.radarChart = l, a.debug.radarChart.test = () => {
      let k = !0;
      setInterval(() => {
        a.debug.radarChart.updateData(k ? [0, 0, 0, 0, 0, 0] : [0.5, 0.8, 0.6, 0.9, 0.7, 0.5]), k = !k;
      }, 1e3);
    }, this.radarChart = l;
    const u = d.create.div(".contract-general", i, {
      width: "20%",
      height: "40%",
      left: "1%",
      bottom: "4%",
      display: "flex",
      flexWrap: "nowrap"
    }), m = d.create.div(".center-text", u, {
      width: "100%",
      height: "20%",
      fontSize: "larger",
      top: "2%"
    });
    m.innerHTML = "<p>历史最高分</p>";
    const h = d.create.div(".contract-history-score .center-text", u, {
      width: "100%",
      height: "60%",
      top: "22%",
      fontSize: "xxx-large"
    });
    h.innerHTML = "<p>" + (G.config("contractSave")?.score ?? 0) + "</p>";
    const b = d.create.div(".contract-general", i, {
      width: "75%",
      height: "50%",
      left: "23%",
      top: "4%",
      display: "flex",
      flexWrap: "nowrap",
      overflowX: "auto"
    });
    b.addEventListener("wheel", function(k) {
      k.preventDefault();
      const o = k.deltaX || k.deltaY * 0.5;
      this.scrollLeft += o;
    });
    const _ = d.create.div(".vertical-text .center-text", b, {
      width: "5%",
      height: "100%",
      position: "relative",
      fontSize: "larger"
    });
    _.innerHTML = "可选合约";
    const y = this.contractMaps.metrics, T = this.createTable(y);
    a.metricsTable = T, b.appendChild(T), T.addEventListener("click", (k) => {
      let o = k.target.classList.contains("contract-metrics") ? k.target : k.target.querySelector(".contract-metrics");
      if (o && a.canChooseMetrics(o))
        if (o.parentElement.classList.contains("contract-metrics-selected")) {
          let g = a.contractMaps.metrics_maps, C = g[o.id];
          if (o.parentElement.classList.remove("contract-metrics-selected"), a.metricsChoose.remove(o.id), a.showPoint -= C.point, C && C.base) {
            let q = function(B) {
              a.metricsTable.querySelectorAll(".contract-metrics").forEach((L) => {
                L.id === B.base && (L.parentElement.classList.remove("contract-metrics-locked"), a.showPoint -= g[L.id].point, g[L.id].base && q(g[L.id]));
              });
            };
            q(C);
          }
        } else {
          let C = a.contractMaps.metrics_maps[o.id];
          if (!C) return;
          o.parentElement.classList.add("contract-metrics-selected"), a.metricsChoose.push(o.id), a.showPoint += C.point, C.base && a.metricsTable.querySelectorAll(".contract-metrics").forEach((q) => {
            q.id === C.base && (q.parentElement.classList.remove("contract-metrics-selected"), q.parentElement.classList.add("contract-metrics-locked"), a.metricsChoose.remove(q.id));
          });
        }
    });
    const p = d.create.div(".contract-general", i, {
      width: "75%",
      height: "40%",
      left: "23%",
      bottom: "4%",
      display: "flex",
      flexWrap: "wrap"
    }), z = d.create.div(".contract-pointTotalContainer", p, {
      width: "100%",
      height: "20%",
      left: 0,
      bottom: 0
    }), E = d.create.div(".contract-StartGame", z, {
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
      background: "linear-gradient(to right, rgba(255,255,255,0), rgba(0,0,0,0.5), rgba(255,255,255,0))"
    });
    E.classList.add("center-text"), E.innerHTML = "开始试练", E.addEventListener("mouseover", (k) => {
      k.target.classList.add("contract-metrics-canSelected");
    }), E.addEventListener("mouseout", (k) => {
      k.target.classList.remove("contract-metrics-canSelected");
    }), E.addEventListener("click", (k) => {
      f.contractStartGame = !0, a.contractStartGame();
    });
    const x = d.create.div(".contract-ShowPointTotal", z, {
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
      alignItems: "center"
    });
    x.innerHTML = a.showPoint, a.showPointElement = x;
    const S = d.create.div(".contract-metricsInfoContainer", p, {
      width: "99%",
      height: "75%",
      margin: "0.5%",
      left: 0,
      top: 0,
      overflow: "auto"
    });
    a.metricsInfoContainer = S;
  },
  updateMetricsInfo() {
    let t = a.metricsInfoContainer, r = this.expandMetrics(), e = a.contractMaps.metrics_maps;
    t.replaceChildren();
    function i(n, s) {
      if (t.querySelectorAll(".metricsInfo_" + s).length < 1) {
        const c = document.createElement("div");
        c.style.display = "flex", c.style.alignItems = "center", c.style.gap = "8px", c.style.margin = "4px 0", c.style.position = "relative", c.className = "metricsInfo_" + s;
        const l = document.createElement("img");
        l.src = n.src, l.style.width = "24px", l.style.height = "24px", l.alt = "info-icon";
        const u = document.createElement("span");
        u.textContent = "『" + n.name + "』" + n.intro, c.appendChild(l), c.appendChild(u), t.appendChild(c);
      }
    }
    for (let n in e)
      r.includes(n) && i(e[n], n);
  },
  /**
   * 创建3行N列表格
   */
  createTable(t) {
    const r = document.createElement("table");
    Object.assign(r.style, {
      height: "80%",
      borderCollapse: "collapse",
      tableLayout: "fixed",
      boxSizing: "border-box"
    }), r.style.width = "100%";
    const e = document.createElement("tbody"), i = document.createElement("tr"), n = document.createElement("td");
    i.appendChild(n), e.appendChild(i), r.appendChild(e), n.offsetHeight, e.removeChild(i), t.slice(0, 3).forEach((c, l) => {
      const u = document.createElement("tr");
      u.style.height = 100 / 3 + "%", c.forEach((m) => {
        const h = document.createElement("td");
        Object.assign(h.style, {
          position: "relative",
          padding: "0",
          // 清除默认padding
          boxSizing: "border-box",
          border: "1px solid #ddd",
          verticalAlign: "middle",
          overflow: "hidden"
        });
        const b = document.createElement("div");
        Object.assign(b.style, {
          position: "absolute",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "8px",
          boxSizing: "border-box"
        });
        const _ = () => {
          const y = u.offsetHeight, T = getComputedStyle(h), p = parseFloat(T.paddingLeft) + parseFloat(T.paddingRight);
          h.style.width = y - p + "px", b.style.width = "calc(100% - " + p + "px)", b.style.height = y - p + "px";
        };
        if (typeof m == "string") {
          const y = document.createElement("div");
          Object.assign(y.style, {
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            width: "100%",
            textAlign: "center",
            fontSize: "small"
          }), y.textContent = m, b.appendChild(y);
        } else if (m?.src) {
          const y = new Image();
          y.src = m.src, y.alt = m.alt || "", y.id = m.id || "", y.classList.add("contract-metrics"), m.listen !== !1 && (y.addEventListener("mouseover", (T) => {
            let p = T.target, z = p.parentElement;
            a.canChooseMetrics(p) ? z.classList.add("contract-metrics-canSelected") : z.classList.add("contract-metrics-canNotSelected");
          }), y.addEventListener("mouseout", (T) => {
            let z = T.target.parentElement;
            z.classList.remove("contract-metrics-canSelected"), z.classList.remove("contract-metrics-canNotSelected");
          })), Object.assign(y.style, {
            width: "80%",
            height: "80%",
            objectFit: m.fit || "cover",
            display: "block"
          }), b.appendChild(y);
        }
        h.appendChild(b), u.appendChild(h), setTimeout(_, 0), new ResizeObserver(_).observe(u);
      }), e.appendChild(u);
    }), r.appendChild(e);
    const s = () => {
      Array.from(e.rows).forEach((l) => {
        Array.from(l.cells).forEach((m) => {
          const h = parseFloat(getComputedStyle(m).paddingLeft) + parseFloat(getComputedStyle(m).paddingRight);
          m.style.width = l.offsetHeight - h + "px";
        });
      });
    };
    return setTimeout(s, 50), new ResizeObserver(s).observe(r), r;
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
  createRadarChart(t) {
    const {
      container: r = document.body,
      data: e = { labels: [], values: [] },
      colors: i = {
        grid: "#e0e0e0",
        fill: "rgba(25, 118, 210, 0.3)",
        stroke: "#1976d2",
        label: "#424242",
        totalColor: "#ff0000"
      },
      fontSize: n = 14,
      levels: s = 5,
      maxValue: c = 1
    } = p(t), { canvas: l, ctx: u } = z(r);
    let m, h, b;
    const _ = x(r, l, u, (o, g) => {
      m = o / 2, h = g / 2, b = Math.min(m, h) * 0.6;
    }), y = S(
      u,
      e,
      i,
      n,
      s,
      c,
      () => ({ centerX: m, centerY: h, maxRadius: b })
    ), T = k(r, _, y);
    return _.update(), y.draw(), {
      updateData: (o) => {
        const g = o.map((C) => Math.min(C, c));
        y.animateTo(g);
      },
      resize: () => _.update(),
      destroy: () => {
        y.cancelAnimation(), T.disconnect(), l.remove(), y.cleanup();
      }
    };
    function p(o) {
      const { maxValue: C = 1 } = o || {};
      return {
        ...o,
        colors: {
          totalColor: "#ff0000",
          ...o.colors
        },
        maxValue: C,
        data: {
          labels: o.data?.labels || [],
          values: o.data?.values?.map((q) => Math.min(q, C)) || []
        }
      };
    }
    function z(o) {
      E(o);
      const g = document.createElement("canvas");
      return Object.assign(g.style, {
        display: "block",
        width: "100%",
        height: "100%"
      }), o.appendChild(g), {
        canvas: g,
        ctx: g.getContext("2d")
      };
    }
    function E(o) {
      const g = o.style;
      g.position === "static" && (g.position = "relative"), g.overflow = "hidden", g.boxSizing = "border-box", (o.clientWidth === 0 || o.clientHeight === 0) && console.warn("容器元素需要设置明确的非零尺寸");
    }
    function x(o, g, C, q) {
      let B = window.devicePixelRatio || 1;
      return {
        update: () => {
          const L = o.clientWidth, H = o.clientHeight;
          L <= 0 || H <= 0 || (B = window.devicePixelRatio || 1, g.width = Math.floor(L * B), g.height = Math.floor(H * B), g.style.width = L + "px", g.style.height = H + "px", C.resetTransform(), C.scale(B, B), q(L, H));
        }
      };
    }
    function S(o, g, C, q, B, L, H) {
      const D = g.labels.map((M, A) => Math.PI * 2 * A / g.labels.length - Math.PI / 2);
      let V = [], Q = 0, $ = 0, W = null, U = new Float32Array(g.values.length), X = new Float32Array(g.values.map((M) => Math.min(M, L)));
      const ie = 600, ne = 8, se = () => {
        V = [];
        const { centerX: M, centerY: A, maxRadius: j } = H();
        for (let I = 1; I <= B; I++) {
          const R = new Path2D(), P = j * I / B;
          D.forEach((N) => {
            const F = M + P * Math.cos(N), J = A + P * Math.sin(N);
            R.lineTo(F, J);
          }), R.closePath(), V.push(R);
        }
      };
      return {
        draw(M = 1) {
          performance.mark("drawStart"), M = Math.min(1, Math.max(0, M));
          const [A, j] = [o.canvas.width / (window.devicePixelRatio || 1), o.canvas.height / (window.devicePixelRatio || 1)];
          o.clearRect(0, 0, A, j), (A !== Q || j !== $) && (se(), Q = A, $ = j), le(), oe(M), ce(), M === 1 && U.set(X), this.drawTotalScore(M), performance.mark("drawEnd");
        },
        drawTotalScore(M) {
          o.save();
          const { centerX: A, centerY: j } = H();
          let I = 0;
          for (let R = 0; R < U.length; R++) {
            const P = U[R], N = X[R];
            I += P + (N - P) * M;
          }
          o.fillStyle = C.totalColor, o.font = "bold " + q * 1.5 + "px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", o.fillText(I.toFixed(1).replace(/\.0$/, ""), A, j), o.restore();
        },
        animateTo(M) {
          X = new Float32Array(M.map((I) => Math.min(I, L)));
          const A = Date.now(), j = (I) => {
            const R = Date.now() - A, P = Math.min(R / ie, 1), N = 1 - Math.pow(1 - P, 3), F = performance.now();
            this.draw(N);
            const J = performance.now() - F;
            P < 1 && J < ne ? W = requestAnimationFrame(j) : U.set(X);
          };
          cancelAnimationFrame(W), W = requestAnimationFrame(j);
        },
        cancelAnimation() {
          cancelAnimationFrame(W), U.set(X), this.draw(1);
        },
        cleanup() {
          V = null, D.length = 0;
        }
      };
      function oe(M = 1) {
        o.save();
        const { centerX: A, centerY: j, maxRadius: I } = H(), R = new Float32Array(g.values.length * 2);
        for (let P = 0; P < g.values.length; P++) {
          const N = U[P], F = X[P], J = (N + (F - N) * M) / L * I;
          R[P * 2] = A + J * Math.cos(D[P]), R[P * 2 + 1] = j + J * Math.sin(D[P]);
        }
        o.beginPath(), o.moveTo(R[0], R[1]);
        for (let P = 1; P < g.values.length; P++)
          o.lineTo(R[P * 2], R[P * 2 + 1]);
        o.closePath(), o.fillStyle = C.fill, o.strokeStyle = C.stroke, o.lineWidth = 2, o.lineJoin = "round", o.globalCompositeOperation = "source-over", o.fill(), o.stroke(), o.restore();
      }
      function le() {
        o.save(), o.strokeStyle = C.grid, o.lineWidth = 1, V.forEach((M) => {
          o.stroke(M);
        }), o.restore();
      }
      function ce() {
        o.save();
        const { centerX: M, centerY: A, maxRadius: j } = H();
        o.fillStyle = C.label, o.font = q + "px system-ui, sans-serif", o.textAlign = "center", o.textBaseline = "middle", g.labels.forEach((I, R) => {
          const P = j + q * 1.5, N = M + P * Math.cos(D[R]), F = A + P * Math.sin(D[R]);
          o.fillText(I, N, F);
        }), o.restore();
      }
    }
    function k(o, g, C) {
      let q, B = 0, L = 0;
      const H = 2, D = new ResizeObserver((V) => {
        const [Q] = V, { width: $, height: W } = Q.contentRect;
        (Math.abs($ - B) > H || Math.abs(W - L) > H) && (cancelAnimationFrame(q), q = requestAnimationFrame(() => {
          g.update(), C.draw();
        }), B = $, L = W);
      });
      return D.observe(o), D;
    }
  },
  /**
   * 监听符合CSS选择器的DOM元素添加（支持ID和类）
   * @param {string|string[]} selectors - 选择器描述（支持ID和类，如"#id.class1"或数组["#id", "class1"]）
   * @param {Function} callback - 匹配元素时的回调
   * @param {Object} [options] - 配置选项
   * @returns {MutationObserver} 观察器实例
   */
  observeSelectorAddition(t, r, { root: e = document.documentElement, observerConfig: i } = {}) {
    const n = Array.isArray(t) ? t.filter((h) => typeof h == "string" && h.trim()).map((h) => h.trim()) : typeof t == "string" && t.trim() ? [t.trim()] : [];
    if (n.length === 0) throw new Error("至少需要提供一个有效选择器");
    const s = n.map((h) => {
      let b = null;
      const _ = [];
      for (const y of h.split(/(?=[#.])/)) {
        const T = y.trim();
        if (T)
          if (T.startsWith("#")) {
            if (b) throw new Error("单个选择器条目不能包含多个ID");
            b = T.slice(1).trim();
          } else if (T.startsWith(".")) {
            const p = T.slice(1).trim();
            p && _.push(p);
          } else
            _.push(T);
      }
      if (!b && _.length === 0) throw new Error(`无效选择器: ${h}`);
      return { id: b, classes: _ };
    }), c = s.map((h) => [h.id && "#" + CSS.escape(h.id), ...h.classes.map((b) => "." + CSS.escape(b))].filter(Boolean).join("")).join(","), l = /* @__PURE__ */ new WeakSet(), u = (h) => s.some((b) => (!b.id || h.id === b.id) && b.classes.every((_) => h.classList.contains(_))), m = new MutationObserver((h) => {
      const b = (_) => {
        _.nodeType === Node.ELEMENT_NODE && !l.has(_) && u(_) && (l.add(_), r(_));
      };
      h.forEach(({ addedNodes: _ }) => {
        _.forEach((y) => {
          b(y), y.querySelectorAll && y.querySelectorAll(c).forEach(b);
        });
      });
    });
    return m.observe(e, {
      childList: !0,
      subtree: !0,
      ...i
    }), m;
  },
  /*
   * 更改背景音乐
   */
  changeContractMusic(t) {
    d.backgroundMusic.src = te.compileAbsolutePath("extension/WhichWay/mode/contract/music/" + t + ".mp3");
    var r = function() {
      a.changeContractMusic(t);
    };
    d.backgroundMusic.addEventListener("ended", r, {
      once: !0
    });
  }
}, ae = {
  /**
   * 死亡结算后：检查胜负，并让源石风暴跟上座次变化。
   */
  dieAfter(t) {
    a.checkResult();
    const r = a.typhoon;
    r.update(), r.currentPlayer === this && r.next();
  },
  /**
   * 该角色是否处于【活性源石风暴】影响范围内。
   */
  influencedTyphoon() {
    return a.typhoon ? a.typhoon.influence.includes(this) : !1;
  },
  /**
   * 是否与目标同阵营（缺省以玩家自身为参照）。
   */
  isSide(t = a.me) {
    return t.side === this.side;
  }
};
function O(t, r) {
  if (t.name === "phaseLoop" || !r) return !1;
  if (r.isDead() && !t.forceDie)
    a.broadcastAll(function() {
      for (; f.dieClose.length; )
        f.dieClose.shift().close();
    }), t._oncancel?.();
  else if (r.isOut() && !t.includeOut)
    t.name == "phase" && r == f.roundStart && !t.skill && (f.roundSkipped = !0);
  else if (!r.removed) return !1;
  return t.finish(), !0;
}
const fe = {
  /**
   * 回合流程（旧版 步骤 0 ~ 步骤 13 逐步改写为单个 Async Content）。
   *
   * 与本体 phase 的差异（1:1 保留旧版逻辑）：
   * - 回合开始前先触发 phaseBefore，再递增 game.phaseNumber；
   * - 每轮开始时额外生成 typhoonMove 事件推进【活性源石风暴】；
   * - 回合开始后额外结算源石风暴造成的体力流失。
   */
  phase: async function(t, r, e) {
    if (await t.trigger("phaseBefore"), !O(t, e)) {
      a.phaseNumber++, t.phaseList || (t.phaseList = ["phaseZhunbei", "phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard", "phaseJieshu"]), typeof t.num != "number" && (t.num = 0);
      var i = !1, n, s;
      if (v.onround.every((S) => S(t, e))) {
        if (i = f.roundSkipped, f.isRoundFilter)
          i = f.isRoundFilter(t, e);
        else if (f.seatNumSettled) {
          var c = e.getSeatNum();
          c != 0 && ((w.itemtype(f.lastPhasedPlayer) != "player" || c < f.lastPhasedPlayer.getSeatNum()) && (i = !0), f.lastPhasedPlayer = e);
        } else e == f.roundStart && (i = !0);
        if (i) {
          delete f.roundSkipped, a.roundNumber++, t._roundStart = !0, a.updateRoundNumber();
          for (var l = 0; l < a.players.length; l++)
            a.players[l].isOut() && a.players[l].outCount > 0 && (a.players[l].outCount--, a.players[l].outCount == 0 && !a.players[l].outSkills && a.players[l].in());
          n = t.trigger("roundStart");
          var u = a.createEvent("typhoonMove");
          u.nextTarget = a.typhoon.nextTarget || a.typhoon.getPath()[0], u.setContent(async function(S) {
            S.trigger("typhoonMoveBegin"), a.typhoon.moveTo(S.nextTarget);
          }), s = u;
        }
      }
      f.globalHistory.push({
        cardMove: [],
        custom: [],
        useCard: [],
        changeHp: [],
        everything: []
      });
      for (var m = a.players.slice(0).concat(a.dead), l = 0; l < m.length; l++) {
        var h = m[l];
        h.actionHistory.push({
          useCard: [],
          respond: [],
          skipped: [],
          lose: [],
          gain: [],
          sourceDamage: [],
          damage: [],
          custom: [],
          useSkill: []
        }), h.stat.push({ card: {}, skill: {}, triggerSkill: {} }), i && (h.getHistory().isRound = !0, h.getStat().isRound = !0);
      }
      if (i && (a.getGlobalHistory().isRound = !0), n && await n, s && await s, !O(t, e) && (await t.trigger("phaseBeforeStart"), !O(t, e) && (await t.trigger("phaseBeforeEnd"), !O(t, e)))) {
        if (e.influencedTyphoon()) {
          var b = a.createEvent("typhoonDamage");
          if (b.player = e, b.num = 1, b.setContent(async function(S, k, o) {
            await S.trigger("typhoonDamageBegin"), await o.loseHp(S.num).set("damagePrompt", '<span class="bluetext">' + w.translation(o) + '</span>因<span class="bluetext">活性源石风暴</span>而流失了' + w.cnNumber(S.num) + "点体力");
          }), await b, O(t, e)) return;
        }
        if (e.isTurnedOver() && !t._noTurnOver) {
          e.turnOver(), e.phaseSkipped = !0;
          for (var _ = a.players.slice(0).concat(a.dead), y = 0; y < _.length; y++) {
            var T = _[y];
            T.getHistory().isSkipped = !0, T.getStat().isSkipped = !0;
          }
          t.cancel();
          return;
        } else
          e.phaseSkipped = !1, e.getHistory().isMe = !0, e.getStat().isMe = !0;
        for (; d.dialogs.length; )
          d.dialogs[0].close();
        if (e.phaseNumber++, a.broadcastAll(
          function(S, k, o) {
            v.config.glow_phase && S.classList.add("glow_phase"), S.phaseNumber = k, f.currentPhase = S, o && v.config.show_phase_prompt && S.popup("回合开始", null, !1);
          },
          e,
          e.phaseNumber,
          !e.noPhaseDelay
        ), f.currentPhase = e, f.discarded = [], a.syncState(), a.addVideo("phaseChange", e), a.phaseNumber == 1 && v.configOL.observe && (v.configOL.observeReady = !0, a.send("server", "config", v.configOL)), a.log(), a.log(e, "的回合开始"), e._noVibrate = !0, w.config("identity_mode") != "zhong" && w.config("identity_mode") != "purple" && !f.connectMode) {
          var p;
          switch (w.config("auto_identity")) {
            case "one":
              p = 1;
              break;
            case "two":
              p = 2;
              break;
            case "three":
              p = 3;
              break;
            case "always":
              p = -1;
              break;
            default:
              p = 0;
              break;
          }
          p && !f.identityShown && a.phaseNumber > a.players.length * p && a.showIdentity && (f.video || e.popup("显示身份"), f.identityShown = !0, a.showIdentity(!1));
        }
        if (e.ai.tempIgnore = [], d.land && d.land.player == e && (a.addVideo("destroyLand"), d.land.destroy()), !O(t, e) && (await t.trigger("phaseBeginStart"), !O(t, e) && (await t.trigger("phaseBegin"), !O(t, e)))) {
          for (; ; ) {
            if (t.num < t.phaseList.length) {
              if (e.isIn() && (await t.trigger("phaseChange"), O(t, e)))
                return;
              if (e.isIn() && t.num < t.phaseList.length) {
                var z = t.phaseList[t.num].split("|"), E = z[0].split("-"), x = !1;
                E[0].startsWith("skip") ? (t.currentPhase = "phase" + E[0].slice(4), x = !0) : t.currentPhase = E[0];
                var u = e[t.currentPhase]();
                if (u.phaseIndex = t.num, z.length > 1 && (u._extraPhaseReason = z[1]), x && (u.isSkipped = !0, E.length > 1 && (u._skipPhaseReason = E[1]), a.log(e, "跳过了", t.currentPhase)), (t.currentPhase == "phaseDraw" || t.currentPhase == "phaseDiscard") && (e.noPhaseDelay || (e == a.me ? await a.delay() : await a.delayx())), await u, O(t, e)) return;
              }
              if (t.currentPhase == "phaseUse" && (a.broadcastAll(function() {
                d.tempnowuxie && (d.tempnowuxie.close(), delete d.tempnowuxie);
              }), delete e._noSkill), t.num++, O(t, e)) return;
            }
            if (!(t.num < t.phaseList.length)) {
              if (!t._phaseEndTriggered && (t._phaseEndTriggered = !0, await t.trigger("phaseEnd"), O(t, e)))
                return;
              break;
            }
          }
          await t.trigger("phaseAfter"), !O(t, e) && a.broadcastAll(function(S) {
            S.classList.remove("glow_phase"), delete f.currentPhase;
          }, e);
        }
      }
    }
  },
  /**
   * 失去体力（旧版 步骤 0 ~ 步骤 1 改写为单个 Async Content）。
   */
  loseHp: async function(t, r, e) {
    if (t.num <= 0) {
      t._triggered = null, t.finish();
      return;
    }
    v.config.background_audio && a.playAudio("effect", "loseHp"), a.broadcast(function() {
      v.config.background_audio && a.playAudio("effect", "loseHp");
    });
    let i = t.damagePrompt ? t.damagePrompt : "失去了" + w.cnNumber(t.num) + "点体力";
    a.log(i), e.changeHp(-t.num), !O(t, e) && e.hp <= 0 && !t.nodying && (a.delayx(), t._dyinged = !0, e.dying(t));
  }
}, ge = function() {
  if (a.loadContractCss(), !G.config("contractSave")) {
    let t = {
      score: 0
    };
    G.saveConfig("contractSave", t);
  }
  Object.defineProperty(a, "showPoint", {
    get() {
      return this._showPoint;
    },
    set(t) {
      return this._showPoint = t, a.showPointElement.innerHTML = t, a.updateMetricsInfo(), a.radarChart && a.radarChart.updateData(a.getPointType()), !0;
    }
  }), G.config("contractHelpShowed") || (a.getHelpDoc(), G.saveConfig("contractHelpShowed", !0)), v.mode.contract && (v.mode.contract.config = me), Object.defineProperties(v.element.Player.prototype, Object.getOwnPropertyDescriptors(ae));
}, pe = async function(t) {
  a.pause(), a.createStartUI(), a.hideSystemOption(), a.changeContractMusic("Purification"), await a.pause(), a.prepareArena(8);
  let r = v.cardPile;
  v.card.list = r.standard.concat(r.extra), v.seekCharacterReplace = function(l) {
    for (var u in v.characterReplace) {
      var m = v.characterReplace[u];
      if (m.includes(l)) {
        var h = m.filter((b) => v.character[b]);
        break;
      }
    }
    return h || void 0;
  };
  let e = a.metricsBuff.skills;
  for (let l in e)
    if (v.skill[l] = e[l], Object.keys(a.metricsBuff.list).includes(l)) {
      if (e[l].level = a.metricsBuff.list[l], e[l].subSkill)
        for (let u in e[l].subSkill) {
          let m = l + "_" + u;
          e[l].subSkill[u].level = a.metricsBuff.list[l], e[l].group && (e[l].group == m || Array.isArray(e[l].group) && e[l].group.includes(m)) && (v.skill[m] = e[l].subSkill[u], delete e[l].subSkill[u], a.addGlobalSkill(m));
        }
      a.addGlobalSkill(l);
    }
  const i = a.over;
  a.over = function(...l) {
    if (l != "平局")
      return i.apply(this, l);
  };
  for (var n = 0; n < a.players.length; n++)
    a.players[n].getId(), a.players[n].setSeatNum(n + 1);
  await a.chooseCharacter();
  var s = f.firstAct;
  await a.gameDraw(s, function(l) {
    return 4;
  }), a.generateTyphoon(a.filterPlayer((l) => l.getSeatNum() == 1)[0]), await f.event.trigger("gameStart"), await a.generateBeacon(), a.players.forEach((l) => l.update()), await a.triggerEnter();
  let c = a.swapSeat;
  a.swapSeat = function() {
    c.apply(this, arguments), a.typhoon.update();
  }, await a.phaseLoop(f.firstAct);
}, me = {
  helpDoc: {
    name: "<button>游玩帮助</button>",
    clear: !0,
    frequent: !0,
    onclick() {
      a.getHelpDoc();
    }
  }
}, we = {
  init: ge,
  start: pe,
  game: he,
  character: ee.character,
  translate: {
    contract_xiying: "吸引信标",
    contract_xiying_info: "锁定技，<br>①【活性源石风暴】会向你移动并且到达你的位置后不会再移动。<br>②此牌离开你的装备区复制此牌并置入下家的装备区内（目标必须合法，若不合法则改为置入下家的下家直到找到一个合法的目标或者遍历所有角色），然后销毁之。",
    ...ee.translate
  },
  skill: {
    _autoswapContract: {
      firstDo: !0,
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
          "chooseToGiveBegin"
        ]
      },
      forced: !0,
      charlotte: !0,
      priority: 100,
      forceDie: !0,
      popup: !1,
      filter: function(t, r) {
        return t.autochoose && t.autochoose() || v.filter.wuxieSwap(t) || f.auto || r.isUnderControl(!0) ? !1 : r.isSide(a.me);
      },
      async content(t, r, e) {
        a.swapPlayerAuto(e);
      }
    },
    _seeHandCard: {
      charlotte: !0,
      ai: {
        viewHandcard: !0,
        skillTagFilter(t, r, e) {
          if (t === e || !t.isSide(e)) return !1;
        }
      }
    },
    // 重整 初始1轮后复活
    _contract_revive: {
      charlotte: !0,
      forced: !0,
      silent: !0,
      forceDie: !0,
      trigger: {
        player: "dieAfter",
        global: "roundStart"
      },
      filter(t, r) {
        return t.name === "phase" ? Object.keys(a.restCharacters).length > 0 : r.isSide(a.me);
      },
      async content(t, r, e) {
        if (r.name === "phase")
          for (const i of a.dead.slice())
            i.isSide(a.me) && Object.keys(a.restCharacters).includes(i.name) && (a.restCharacters[i.name]--, e.addTip("contract_revive_time", "剩余:" + a.restCharacters[i.name] + "轮"), a.restCharacters[i.name] == 0 && (delete a.restCharacters[i.name], i.revive(i.maxHp), i.draw(3), i.storage.contract_revive++, i.removeTip("contract_revive_time"), i.removeTip("contract_revive")));
        else
          e.storage.contract_revive || (e.storage.contract_revive = a.restRound || 1), a.restCharacters[e.name] = e.storage.contract_revive, e.addTip("contract_revive", "休整中..."), e.addTip("contract_revive_time", "剩余:" + e.storage.contract_revive + "轮");
      }
    },
    _contract_beaconCheck: {
      trigger: {
        global: "roundStart"
      },
      firstDo: !0,
      charlotte: !0,
      silent: !0,
      forced: !0,
      filter(t, r) {
        return !t.beaconCheckTriggered && !a.findPlayer((e) => e.countCards("e", "contract_xiying") > 0);
      },
      async content(t, r, e) {
        r.beaconCheckTriggered = !0, a.generateBeacon();
      }
    },
    ...ee.skill
  },
  card: {
    contract_xiying: {
      image: "ext:WhichWay/mode/contract/image/contract_xiying.png",
      audio: !0,
      fullskin: !0,
      type: "equip",
      subtype: "equip5",
      cardcolor: "club",
      // 不要开启 clearLose：现引擎的 lose 结算（content.ts 的 lose 步骤）本身就会为装备创建
      // lose_${name} 事件执行 onLose；再开 clearLose 会让 removeEquipTrigger 额外建一次同名事件，
      // 同一次失去装备会执行两遍 onLose（引擎 typings 也记录了这个重复执行问题），即复制两张信标。
      async onLose(t, r, e) {
        const i = t.cards ?? t.card?.cards ?? [];
        for (let n of i)
          if (n.name === "contract_xiying") {
            let s = function(c) {
              let l = a.createCard("contract_xiying", "heart", 13);
              c.isDisabled(5) ? c !== t.player ? s(c.next) : c.isDisabled(5) || c.equip(l) : c.equip(l);
            };
            s(t.player.next), n.fix(), n.remove(), n.destroyed = !0, a.log(n, "被销毁了"), a.typhoon.update();
          }
      },
      loseDelay: !1,
      ai: {
        value: function(t, r) {
          return -10;
        },
        equipValue: function(t, r) {
          return -10;
        },
        basic: {
          equipValue: -1,
          order: (t, r) => {
            const e = w.equipValue(t, r) / 20;
            return r && r.hasSkillTag("reverseEquip") ? 8.5 - e : 8 + e;
          },
          useful: 2,
          value: (t, r, e, i) => -1
        },
        result: {
          target: (t, r, e) => w.equipResult(t, r, e)
        }
      },
      enable: !0,
      selectTarget: -1,
      filterTarget: (t, r, e) => r == e && e.canEquip(t, !0),
      modTarget: !0,
      allowMultiple: !1,
      async content(t, r, e) {
        const { card: i, target: n } = t;
        i?.cards.some((s) => w.position(s, !0) !== "o") || await n.equip(i);
      },
      toself: !0
    }
  },
  element: {
    content: fe,
    player: ae,
    card: {},
    event: {}
  },
  get: {
    rawAttitude: function(t, r) {
      return t.side == r.side ? 10 : -10;
    }
  },
  help: {}
};
export {
  we as default
};

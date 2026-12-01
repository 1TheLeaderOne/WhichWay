import { whichWayUtil as S } from "./utill.js";
import { _status as p, lib as f, get as u, game as b, ui as _ } from "noname";
const j = window.whichWaySave.customFucSave.skill;
class w {
  /**
   * 使一些卡牌在使用吉占时隐藏花色和数字
   * @param { Card } card
   * @param { Player } player
   *
   * @returns { Card }
   */
  invisableJiZhan(a, n) {
    let t = S.config("enable", "十周年UI") ? a.querySelector(".suit-num") : a.querySelector(".info");
    return t ? t.classList.add("fuckJiZhan") : a.classList.add("fuckJiZhan"), j.eventStackIsProxy || (j.eventStackIsProxy = !0, p.eventManager.eventStack = new Proxy(p.eventManager.eventStack, {
      set(e, o, c, i) {
        let l = e[e.length - 1];
        if (!l)
          return Reflect.set(e, o, c, i);
        let r = l.getParent("oljizhan"), g = `${n.playerid}_oljizhan`;
        return Object.keys(r).length > 0 && !j.hiddenCardInJiZhan.includes(g) ? (j.hiddenCard.add(g), S.setCSSVariable("--SJZX-fuckJiZhan", 0)) : Object.keys(r).length === 0 && j.hiddenCardInJiZhan.includes(g) && (j.hiddenCard.remove(g), S.setCSSVariable("--SJZX-fuckJiZhan", 1)), Reflect.set(e, o, c, i);
      }
    })), a;
  }
  /**
   * 获取技能音频文件的路径
   *
   * 该函数用于构建指定技能的音频文件路径。如果技能不存在，则会输出警告并返回 undefined。
   * 音频路径基于技能的 logAudio 或 audio 属性生成，并可选择性地附加数字后缀。
   *
   * @param {string} skill - 技能名称，用于查找对应的音频资源
   * @param {number|number[]} [num] - 可选的音频文件编号，用于指定具体哪一个音频文件（如 skill1.mp3, skill2.mp3）
   *                                  如果传入数组，则会返回多个音频路径
   * @returns {string|string[]|undefined} 返回音频文件路径:
   *                                      - 如果没有提供 num 参数，返回基础路径字符串
   *                                      - 如果提供了 num 参数，返回对应音频文件路径的数组
   *                                      - 如果技能不存在则返回 undefined
   *
   */
  getSkillAudioPath(a, n) {
    if (!f.skill[a]) {
      console.warn(`技能${a}不存在`);
      return;
    }
    !Array.isArray(n) && n !== void 0 && (n = [n]);
    let t = f.skill[a].logAudio ? f.skill[a].logAudio() : f.skill[a].audio;
    return t = t.replace(t.slice(-2), ""), n ? n.map((e) => t + `/${a}${e}.mp3`) : t;
  }
  /**
   * 定义 setter 和 getter
   * @param {object} target - 目标对象。
   *
   * @param {object} target - 目标对象。
   * @param {string | string[]} prop - 属性名或属性名数组。
   * @param {(() => any) | (() => any)[]=} get - getter 函数或函数数组。
   * @param {((value: any) => void) | ((value: any) => void)[]=} set - setter 函数或函数数组。
   */
  defineAccessor(a, n, t, e) {
    const o = typeof t == "function" || Array.isArray(t) && t.some((i) => typeof i == "function"), c = typeof e == "function" || Array.isArray(e) && e.some((i) => typeof i == "function");
    if (!o && !c)
      throw new Error("get 和 set 至少有一个是 function!");
    if (Array.isArray(n))
      for (let i = 0; i < n.length; i++) {
        let l = t?.[i] || t?.[0] || t, r = e?.[i] || e?.[0] || e;
        this.defineAccessor(a, n[i], l, r);
      }
    Object.defineProperty(a, n, {
      get: typeof t == "function" ? t : void 0,
      set: typeof e == "function" ? e : void 0,
      enumerable: !0,
      configurable: !0
    });
  }
}
const T = new w(), F = {
  /**
   * 创建一个标准的Result对象
   */
  createResult(s = {}) {
    return Object.assign({
      cards: [],
      targets: [],
      buttons: [],
      links: [],
      control: "",
      index: -1,
      confirm: "",
      skill: "",
      card: null,
      cost_data: null,
      bool: !1
    }, s);
  }
}, C = ["junling1", "junling2", "junling3", "junling4", "junling5", "junling6"], m = "junlingmrfz4_eff", v = "junlingmrfz5_eff", x = {
  junling: "军令",
  junling1: "军令一",
  junling1_bg: "令",
  junling1_info: "若被执行，执行者对发起者指定的一名角色造成1点伤害。",
  junling2: "军令二",
  junling2_bg: "令",
  junling2_info: "若被执行，执行者摸一张牌，然后依次交给发起者两张牌。",
  junling3: "军令三",
  junling3_bg: "令",
  junling3_info: "若被执行，执行者失去1点体力。",
  junling4: "军令四",
  junling4_bg: "令",
  junling4_info: "若被执行，直到回合结束，执行者不能使用或打出手牌且非锁定技全部失效。",
  junling5: "军令五",
  junling5_bg: "令",
  junling5_info: "若被执行，执行者将武将牌叠置，且不能回复体力直到回合结束。",
  junling6: "军令六",
  junling6_bg: "令",
  junling6_info: "若被执行，执行者选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌。",
  [m]: "军令四",
  [v]: "军令五"
};
for (const s of Object.keys(x))
  f.translate[s] || (f.translate[s] = x[s]);
for (const s of C)
  f.card[s] || (f.card[s] = { type: "junling", vanish: !0 });
f.skill[m] || (f.skill[m] = {
  mod: {
    cardEnabled2(s) {
      if (u.position(s) === "h") return !1;
    }
  },
  mark: !0,
  marktext: "令",
  intro: {
    content: "不能使用或打出手牌"
  }
});
f.skill[v] || (f.skill[v] = {
  trigger: { player: "recoverBefore" },
  priority: 44,
  forced: !0,
  silent: !0,
  popup: !1,
  async content(s, a) {
    a.cancel();
  },
  mark: !0,
  marktext: "令",
  intro: {
    content: "不能回复体力"
  }
});
function y(s, a, n, t = [], e) {
  const o = u.attitude(e, s), c = u.attitude(e, n);
  let i = 0, l = 0;
  switch (a) {
    case "junling1": {
      if (!t.length && b.countPlayer((r) => u.damageEffect(e, r, e) > 0)) {
        i = 2;
        break;
      }
      i = t.length && u.damageEffect(t[0], n, s) >= 0 ? 2 : -2, l = t.length && u.damageEffect(t[0], s, n) >= 0 ? 2 : -2;
      break;
    }
    case "junling2":
      n.countCards("he") ? (i = 1, l = 0) : (i = 2, l = -1);
      break;
    case "junling3":
      n.hp === 1 && !n.hasSkillTag("save", !0) ? l = -5 : n === e ? l = n.hasSkillTag("maihp", !0) ? 3 : -2 : l = n.hasSkillTag("maihp", !1) ? 3 : -2;
      break;
    case "junling4":
      i = 0, l = -2;
      break;
    case "junling5": {
      n.isTurnedOver() ? l = n === e && p.currentPhase === n && n.hasSkill("jushou") ? -3 : 3 : n === e ? l = n.hasSkillTag("noturn", !0) ? 0 : -3 : l = n.hasSkillTag("noturn", !1) ? 0 : -3;
      break;
    }
    case "junling6":
      n.countCards("h") > 1 && (l += 1 - n.countCards("h")), n.countCards("e") > 1 && (l += 1 - n.countCards("e"));
      break;
  }
  return Math.sign(o) * i + Math.sign(c) * l;
}
const J = async (s, a, n) => {
  const t = s, e = t.num ?? 2, o = t.target, c = (t.junlingNames ?? [...C]).slice().randomGets(e).sort();
  let i = t.prompt;
  !i && o && (i = `选择一张军令，令${u.translation(o)}${o === n ? "（你）" : ""}选择是否执行`);
  const l = [i ?? "选择一张军令", [[...c.map((d) => ["军令", "", d])], "vcard"]];
  for (const d of c)
    l.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${u.translation(d)}：${u.translation(d + "_info")}</div>`);
  const g = (await n.chooseButton({ createDialog: l, forced: !0 }).set("ai", (d) => y(n, d.link[2], o ?? n, [], n)).forResult()).links?.[0]?.[2];
  if (!g) return;
  const k = { junling: g, unchosenJunling: c.filter((d) => d !== g), targets: [] };
  if (g === "junling1") {
    const d = await n.chooseTarget({
      prompt: "选择一名角色，做为若该军令被执行，受到伤害的角色",
      forced: !0
    }).set("ai", (h) => u.damageEffect(h, o, n)).forResult();
    d.targets?.length && (k.targets = d.targets);
  }
  t.result = k;
}, A = async (s, a, n) => {
  const t = s, e = t.source, o = t.junling, c = t.targets ?? [], i = [];
  t.prompt && i.push(t.prompt);
  const l = e === n ? "（你）" : "", r = c.length ? `（被指定的角色为${u.translation(c)}）` : "";
  i.push(`${u.translation(e)}${l}选择的军令${r}为`), i.push([[o], "vcard"]), i.push(`<div class="popup text" style="width:calc(100% - 10px);display:inline-block;text-align:left">${u.translation(o)}：${u.translation(o + "_info")}</div>`);
  let g = t.controls;
  if (t.choiceList) {
    g = [];
    for (let h = 0; h < t.choiceList.length; h++)
      i.push('<div class="popup text" style="width:calc(100% - 10px);display:inline-block">选项' + u.cnNumber(h + 1, !0) + "：" + t.choiceList[h] + "</div>"), g.push("选项" + u.cnNumber(h + 1, !0));
  } else g || (g = ["执行该军令", "不执行该军令"]);
  const k = t.ai ?? (() => y(e, o, n, c, n) > 0 ? 0 : 1), d = await n.chooseControl({ controls: g }).set("dialog", i).set("ai", k).forResult();
  t.result = { index: d.index, control: d.control };
}, $ = async (s, a, n) => {
  const t = s, e = t.source, o = t.targets ?? [];
  switch (t.junling) {
    case "junling1":
      o[0]?.isAlive() && await o[0].damage({ source: n });
      break;
    case "junling2": {
      if (await n.draw(), e === n) break;
      for (let c = 0; c < 2 && n.countCards("he") > 0; c++) {
        const i = await n.chooseCard({ prompt: `交给${u.translation(e)}第${u.cnNumber(c + 1)}张牌（共两张）`, position: "he", forced: !0, ai: (l) => 6 - u.value(l) }).forResult();
        i.cards?.length && await n.give(i.cards, e);
      }
      break;
    }
    case "junling3":
      await n.loseHp();
      break;
    case "junling4":
      n.addTempSkill(m), n.addTempSkill("fengyin");
      break;
    case "junling5":
      await n.turnOver(), n.addTempSkill(v);
      break;
    case "junling6": {
      const c = [];
      if (n.countCards("h") && c.push("h"), n.countCards("e") && c.push("e"), !c.length) break;
      const i = await n.chooseCard({
        prompt: "选择一张手牌和一张装备区内牌（若有），然后弃置其余的牌",
        position: c.join(""),
        selectCard: c.length,
        filterCard: (r) => _.selected.cards.length ? u.position(r) !== u.position(_.selected.cards[0]) : !0,
        forced: !0,
        complexCard: !0,
        ai: (r) => u.value(r)
      }).forResult();
      if (!i.bool || !i.cards?.length) break;
      const l = n.getCards("he");
      for (const r of i.cards) l.remove(r);
      await n.discard({ cards: l });
      break;
    }
  }
}, N = {
  names: [...C],
  /** 随机抽取 num 张军令（默认 2，与国战一致） */
  random(s = 2) {
    return [...C].randomGets(s).sort();
  },
  /** 发起军令：让 player 从随机军令里选一张，令 target 执行 */
  chooseJunlingFor(s, a, n = {}) {
    const t = b.createEvent("junlingChooseFor");
    return t.player = s, Object.assign(t, n), a && (t.target = a), t.setContent(J), t;
  },
  /** 执行者选择是否执行军令 */
  chooseJunlingControl(s, a, n, t = [], e = {}) {
    const o = b.createEvent("junlingChooseControl");
    return o.player = s, o.source = a, o.junling = n, t.length && (o.targets = t.slice()), Object.assign(o, e), o.setContent(A), o;
  },
  /** 执行军令的结算 */
  carryOutJunling(s, a, n, t = []) {
    const e = b.createEvent("junlingCarryOut");
    return e.player = s, e.source = a, e.junling = n, t.length && (e.targets = t.slice()), e.setContent($), e;
  },
  effect: y
};
export {
  F as g,
  N as j,
  T as s
};

import { computed as W, onMounted as J, nextTick as O, onBeforeUnmount as K, watch as X, openBlock as v, createElementBlock as b, createElementVNode as _, toDisplayString as N, unref as D, Fragment as M, renderList as tt, createCommentVNode as et, createApp as ot } from "vue";
import { whichWayFile as st } from "./file.js";
import { onContent as nt, onSetDev as rt } from "./hooks.js";
import { ui as ct } from "noname";
import { w as T } from "./arknight-arkidMigration-shared.js";
import { _ as it } from "./_plugin-vue_export-helper.js";
const at = {
  /**
   * 公告正文（Markdown）。空字符串表示这一版没有文字内容，只显示 `player` / `cards`。
   * @type {string}
   */
  md: `
### 更新概要
- **新增干员**: 触痕、罗兰、初旬、精逻格斯、莫菲丝
- **新增成就**: 薇薇安娜【十四行诗】
- **新增皮肤**: 阿米娅「溶溶月」、逻各斯「栖玄羽」等 6 款，另新增 3 款动态皮肤
- **技能 / 武将调整**: 灰喉

- **新增**: 新增\`boundCards\`函数,用于统一牌的绑定接口,同时适配录像和联机
- **新增**: 新增一键更新数据与立绘资源脚本入口
- **新增**: 新增\`get.currentPhase()\`、\`get.cardNumber()\`接口
- **新增**: 武将立绘的混合背景改由角色属性 \`mixedBackground\` 控制（默认 false；明日方舟官方角色未显式声明时自动启用）
- **新增**: 武将卡立绘支持位置与大小调整（按 F 键进入调整模式），静皮与动皮参数分开保存并兼容旧版数据迁移

- **恢复**: \`泰拉大典\`恢复为常驻模式，\`危机合约#1\`和 \`矢量突破\` 模式均从该处进入并已完成\`AsyncContent\`化
- **恢复**: \`光荣之路\` 系统（成就）被重新添加

- **调整**: 「特蕾西娅与瑰丽理想」模式移出 dev 分支（保留在 \`dev-GloriousIdeal\` 分支）
- **调整**: 灰喉【回流】获得伤害类牌后本阶段失效
- **修复**: 关闭「兼容模式」后，危机合约 / 矢量突破选牌、选目标报错
- **修复**: 精术髓【织法】濒死时无法使用
- **修复**: 普瑞赛斯【千面】响应时的牌名转换错误
- **修复**: 恢复特蕾西娅&特雷西斯被误删的技能【沉疴】
- **修复**: 望【取势】图标路径错误并设为锁定触发
- **修复**: 棘刺【棘护】的事件参数取值错误
- **修复**: 派生技能缺少配音与台词
- **修复**: 成就页与解锁弹窗排版错乱
- **修复**: 动态皮肤加载时矩阵不可逆报错
- **修复**: 界面缩放时衍生技能 / 衍生卡牌浮窗偏移
- **修复**: 共享技能跨语言时其他干员台词缺失
- **修复**: 霍尔海雅【羽梦】手牌数分支反转、弃牌范围与不计次数回退的问题。
- **修复**: 霍尔海雅【诳语】无法回退触发次数和【羽神】未真正销毁牌堆顶牌的问题，并使【羽神】获得整个武将包全部子包的技能。
- **修复**: 重岳【我无】修改前后距离限制反转，以及修改前错误统计其他回合用牌的问题。
- **修复**: 维什戴尔【余息】魂牌仅被移出而未销毁和【好礼】未校验魂牌标签的问题。
- **修复**: 森蚺【擅械】装备牌不能支付、付费后可取消白弃，以及【铁意】目标被强制、清场范围不全和未等待结算的问题。
- **修复**: 乌啾【街斗】弃牌范围不一致、目标或自己死亡后仍继续结算的问题。
- **修复**: 风笛【破城】取消被当作发动、军统取消被误重置和提示未生效的问题。
- **修复**: 圣约送葬人【圣裁】缺少次数限制、【铳弹】满血空手不触发的问题。
- **修复**: 因陀罗【虎拳】缺少禁用、加数字未造成伤害和【碎甲】层数跨回合被提前清除的问题。
- **修复**: 梅尔【爆破】目标上限错误、红判定伤害与翻面不符，以及【水獭】提示引用不存在技能名的问题。
- **修复**: 安洁莉娜【掌重】错误清理封缄牌、放置牌未校验支付能力、取消仍占次数的问题。
- **修复**: 瑰盐【诡药】效果未延迟至目标下回合及红黑牌结算顺序的问题。
- **修复**: 霜华【踏垫】错误对自己触发、阿米娅【亲和】读取错误弃牌列表、流明【微光】被已有判定牌误触发的问题。
- **修复**: 归溟幽灵鲨【斗争】未等待结算、强制出杀及失去体力后未检查存活的问题，并修正【拥我】日志技能名。
- **修复**: 米格鲁【坚盾】手牌门槛过严、摸牌重复，以及【恒心】错误获取其他角色牌的问题。
- **修复**: 风丸【纸艺】纸偶未正确销毁和【化影】未判定负体力的问题。
- **修复**: 斥罪【执典】可用次数被共享计数污染、选牌后获得全部牌的问题。
- **修复**: 克丽斯腾【星游】攻击范围方向错误、【星途】未重铸者仍获益及没有实际重铸也发奖励的问题。
- **修复**: 双月【诡影】响应来源与无懈判定错误、从错误牌区取牌的问题。
- **修复**: 蕾缪安【飞椅】【追缉】取消选择仍生效和【明政】无可用牌时不能发动的问题。
- **修复**: 酒神【欣殒】异步摸牌与在线存储不同步、回复对象错误及临时监听未清理的问题。
- **修复**: 琴柳【军旗】治愈之旗摸牌与回复错误、军旗回收后无旗及【不退】两张牌门槛错误的问题。
- **修复**: 寻澜【洞悉】AI 传参、花色重复判断及未等待重铸的问题。
- **修复**: 爱布拉娜【刈诈】拼点手牌门槛、平局误计输赢及红色分支未校验可弃牌数的问题。
- **修复**: 远牙【援盟】多目标仍触发、未实际出牌也发奖励，以及焰尾【红松】用错响应者的问题。
- **修复**: 泰拉丁真【学爆】无技能者被跳过、折桠【寒生】付款门槛不一致的问题。
- **修复**: 年【铜印】未等待弃牌、选项与提示错误和【铁御】会指定自己的问题。
- **修复**: 伊芙利特【毁神】封技未在当前回合结束到期、特克诺【塑偶】木偶归属判断错误的问题。
- **修复**: 刻俄柏【剥壳】可在自己出牌阶段外触发、闪灵【力场】只能弃手牌且未说明上限的问题。
- **修复**: 海霓【静潮】未限制异色牌、【测绘】遗留处理区牌，以及桥夹克里夫【统械】错误扣使用次数、【雷霆】未确认目标就扣弹且未等待结算的问题。
- **修复**: 海蒂【暗信】错误获得自己的牌和属性清除失败、推进之王【跃锤】可重复发动并错误指定自己的问题。
- **修复**: 引星棘刺【心相】超额摸牌或读取空结果、伊内丝【影织】加成时机错误及【影哨】标记叠加、未等待濒死结算的问题。
- **修复**: 颉【录史】第四种结果不可达、【览史】忽略距离，以及深靛【迷踪】错误替换装备牌和无懈筛选错误的问题。
- **修复**: 裂响【血矿】上限硬编码为 4、【不休】漏掉打出后清理并误禁响应打出、凯尔希【重构】未等待弃牌且按错误数量摸牌的问题。
- **修复**: 缪尔赛思【净水】多出每回合次数限制、明椒【游移】AI 传参错误和复奏【募团】未确认自动递归的问题。
- **修复**: 云迹【弥坚】受伤摸牌提示比实际少一张的问题。
- **修复**: 海漩父事件匹配错误及弃牌范围过宽、重燃无法对连环伤害触发的问题。
- **修复**: 燎原、奇针、死烟、辉光等技能未等待结算、目标校验或标记清理不完整的问题。
- **修复**: 悖诺选牌结果未正确读取、极工防具槽校验错误、弃牌参数嵌套及缺少强制发动的问题。
- **修复**: 寻潮取错目标、仁慈与暖香触发时机错误、百味未尊重禁用标记的问题。
- **修复**: 才艺临时改写牌实体、铸志重复发放锻铁或回收错误对象的问题。
- **修复**: 毋畏未绑定实际目标、取消后仍记录，余响取错按钮数据并错误判断伤害来源的问题。
- **修复**: 录武统计错误来源牌、雪变空选仍改动、鹰视不检查距离的问题。
- **修复**: 倏浪未忽略使用次数、鲸猎未在成功后计数及错误追踪伤害来源、余烬缺少强制发动且觉醒后子技能失效的问题。
- **修复**: 偏锋计数与提示多算 1、居合漏掉标记、血战治疗上限与体力设置不一致的问题。
- **修复**: 修使交换后的摸牌对象判断、残势错误统计非伤害牌、恶魇明置牌下界错误的问题。
- **修复**: 战备齐射未逐次检查目标、毒气弹等弃牌区域错误、精确打击等技能漏写等待的问题。
- **修复**: 异刃和摄魂次数与目标校验错误、幻有标记不清理、问心统计范围错误、巧器取消与显示计数错误、非攻击牌选择与等待结算的问题。
- **修复**: 部分技能将使用限制写成禁用、导致效果不生效或误禁响应的问题。
- **修复**: 从弃牌堆随机取牌、从牌堆底取牌后仍引用旧牌表，以及使用错误牌列表作为获得牌结果的问题。
- **修复**: 若干选择目标、弃牌、摸牌、造成伤害、回复体力等异步事件漏写等待导致结算顺序错误的问题。
- **修复**: 部分技能触发频道或玩家来源配置错误，导致伤害后不触发或在错误时机触发的问题。
- **修复**: 部分技能错误检查目标合法性、次数限制、支付范围、标记清理、临时技能到期、AI 判断和提示文案的问题。
- **修复**: 临光【黯然】护甲变化符号错误、忍冬【隐狐】switch 贯穿、精术髓【织法】响应结果结构不完整的问题。
- **修复**: 焰影苇草【共熄】主技能与濒死子技能次数不共享、三角初华【伪全】未排除虚拟牌且未扣减次数、白金【蓄击】动态文案不完整的问题。
- **修复**: 蒂比【喷绘】异步配色数据未同步、玛露希尔【才女】锦囊转化限制、锡人【宿锡】描述漏写无距离且不计次数的问题。
- **修复**: 钼铅【览石】复制技能闭包跨端串用、风絮【游医】提示错误，以及若干技能 AI、技能别名占用和临时技能到期的问题。
- **修复**: 琳琅诗怀雅【免灾】展示牌未归还、赤刃明霄陈【天喟】普通杀重复、提丰【裂穹】无法吃到本张杀增益的问题。
- **修复**: 百炼嘉维尔【断流】支付范围与选择数量、【丛魂】未强制发动，荒芜拉普兰德【时狼】读取不存在阶段历史的问题。
- **修复**: 怒潮凛冬【负潮】未逐横置角色分配、艾雅法拉【乱火】目标超限和【勤研】到期标记错误的问题。
- **修复**: 黍【垦野】误移动其他牌、望的黍效果子技能 id 不匹配及绩效果固定摸五、夕【绘卷】清理和【点睛】类型判断错误的问题。
- **修复**: 星极【辉剑】未检查天依状态、【病鸣】未等待弃牌与错误回复、爱丽丝【梦乡】同回合重复触发的问题。
- **修复**: 歌蕾蒂娅【驱猎】对界面节点取牌类型、寻相错误获得类型牌、灰喉【飞羽】在弃牌阶段结束后才触发的问题。
- **修复**: 结城理塔纳托斯与俄尔普斯重入初始化丢失状态、埃癸斯【开来】未定义提示引用及取消逻辑错误的问题。
- **修复**: 温蒂【氮炮】未选满牌、ASH【五速】与【白给】出牌阶段计数及弃牌未等待的问题，温蒂【匠炮】剩余边界保留待实机验证。
- **修复**: 帕拉斯【英祝】零下标被吞与【英奋】错误排除自己、波卜【倾听】未保护交换牌和【倾谈】空手可发动的问题。
- **修复**: 特蕾西娅与特雷西斯【沉疴】每轮重复生效、【将倾】弃牌区域、【大同】加成持有者及【崩解】文案，特蕾西娅【裁剪】异步顺序的问题。
- **优化**: 武将卡立绘进入视口后再加载；矢量突破自由选将对话框复用
- **优化**: 强化武将卡界面 poptip 提示样式
- **优化**: 武将名前缀支持颜色渲染与过长名字自动缩放，隐藏前缀设置变更时同步刷新
- **优化**: 更新干员数据与立绘资源，并补齐皮肤立绘位置配置
- **优化**: 删除镜匠描述中冗余描述

`,
  /**
   * 干员按钮组（干员 id），分「新增」与「调整」两组渲染，按钮可双击查看信息卡
   * @type {{ add: string[], adjust: string[] }}
   */
  player: {
    /** 本版新增的干员 */
    add: ["char_510_amedic", "char_4240_roland", "char_4241_renatu", "clan_logosmrfz", "char_4152_morphs"],
    /** 本版调整过技能 / 数据的干员 */
    adjust: ["char_367_swllow"]
  },
  /**
   * 卡牌按钮组（牌名 / 牌 id），同样分「新增」与「调整」
   * @type {{ add: string[], adjust: string[] }}
   */
  cards: {
    /** 本版新增的卡牌 */
    add: [],
    /** 本版调整过的卡牌 */
    adjust: []
  }
}, lt = {
  player: "player",
  players: "player",
  character: "player",
  card: "card",
  cards: "card",
  vcard: "card"
}, dt = {
  add: "add",
  new: "add",
  新增: "add",
  adjust: "adjust",
  change: "adjust",
  modify: "adjust",
  调整: "adjust"
}, k = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/, V = /^\s*(#{1,6})\s+(.*)$/, H = /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, j = /^\s*>\s?/, I = /^\s*```/, A = /^\s*:::\s*([^\s:]+)(?:\s+([^\s:]+))?\s*$/, R = /^\s*:::\s*$/, pt = /^\s*\|?[\s:|-]*-{3,}[\s:|-]*\|?\s*$/;
function B(l, e, s) {
  const t = e === "player" ? l?.player : l?.cards;
  if (Array.isArray(t)) return s === "add" ? t.slice() : [];
  const o = t?.[s];
  return Array.isArray(o) ? o.slice() : [];
}
function $(l) {
  const e = [];
  let s = String(l ?? "").replace(/`([^`\n]+)`/g, (t, o) => `\0${e.push(o) - 1}\0`);
  return s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_\n]+)__/g, "<strong>$1</strong>").replace(/~~([^~\n]+)~~/g, "<del>$1</del>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>").replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (t, o, i) => `<a class="md-a" href="${/^\s*(?:javascript|data|vbscript):/i.test(i) ? "#" : i}" target="_blank" rel="noreferrer noopener">${o}</a>`), s.replace(/\u0000(\d+)\u0000/g, (t, o) => `<code class="md-code">${e[Number(o)]}</code>`);
}
function ht(l) {
  const e = [];
  let s = "";
  for (const t of l) {
    const o = Math.max(0, Math.floor(t.indent / 2));
    for (; e.length && e[e.length - 1].level > o; ) {
      const i = e.pop();
      s += i.ordered ? "</ol>" : "</ul>";
    }
    if (!e.length || e[e.length - 1].level < o)
      e.push({ ordered: t.ordered, level: o }), s += t.ordered ? '<ol class="md-ol">' : '<ul class="md-ul">';
    else if (e[e.length - 1].ordered !== t.ordered) {
      const i = e.pop();
      s += i.ordered ? "</ol>" : "</ul>", e.push({ ordered: t.ordered, level: o }), s += t.ordered ? '<ol class="md-ol">' : '<ul class="md-ul">';
    }
    s += `<li>${$(t.text)}</li>`;
  }
  for (; e.length; ) {
    const t = e.pop();
    s += t.ordered ? "</ol>" : "</ul>";
  }
  return s;
}
function F(l) {
  const e = String(l ?? "").replace(/\r\n?/g, `
`).split(`
`), s = [];
  let t = 0;
  for (; t < e.length; ) {
    const o = e[t];
    if (!o.trim()) {
      t++;
      continue;
    }
    if (A.test(o) || R.test(o)) {
      s.push(`<p class="md-p">${$(o.trim())}</p>`), t++;
      continue;
    }
    if (I.test(o)) {
      const n = [];
      for (t++; t < e.length && !I.test(e[t]); )
        n.push(e[t++]);
      t++, s.push(`<pre class="md-pre"><code>${n.join(`
`)}</code></pre>`);
      continue;
    }
    if (H.test(o)) {
      s.push('<hr class="md-hr">'), t++;
      continue;
    }
    const i = o.match(V);
    if (i) {
      const n = i[1].length;
      s.push(`<h${n} class="md-h md-h${n}">${$(i[2].trim())}</h${n}>`), t++;
      continue;
    }
    if (j.test(o)) {
      const n = [];
      for (; t < e.length && j.test(e[t]); )
        n.push(e[t++].replace(j, ""));
      s.push(`<blockquote class="md-quote">${F(n.join(`
`))}</blockquote>`);
      continue;
    }
    if (o.includes("|") && t + 1 < e.length && pt.test(e[t + 1])) {
      const n = (m) => m.trim().replace(/^\||\|$/g, "").split("|").map((w) => $(w.trim())), r = n(o);
      t += 2;
      const p = [];
      for (; t < e.length && e[t].includes("|") && e[t].trim(); )
        p.push(n(e[t++]));
      const u = r.map((m) => `<th>${m}</th>`).join(""), y = p.map((m) => `<tr>${m.map((w) => `<td>${w}</td>`).join("")}</tr>`).join("");
      s.push(`<table class="md-table"><thead><tr>${u}</tr></thead><tbody>${y}</tbody></table>`);
      continue;
    }
    if (o.match(k)) {
      const n = [];
      for (; t < e.length; ) {
        const r = e[t].match(k);
        if (r) {
          n.push({
            indent: r[1].replace(/\t/g, "  ").length,
            ordered: /\d/.test(r[2]),
            text: r[3]
          }), t++;
          continue;
        }
        if (n.length && e[t].trim() && /^\s{2,}\S/.test(e[t])) {
          n[n.length - 1].text += ` ${e[t].trim()}`, t++;
          continue;
        }
        break;
      }
      s.push(ht(n));
      continue;
    }
    const h = [];
    for (; t < e.length; ) {
      const n = e[t];
      if (!n.trim() || I.test(n) || H.test(n) || V.test(n) || j.test(n) || k.test(n) || A.test(n) || R.test(n))
        break;
      h.push(n.trim()), t++;
    }
    h.length && s.push(`<p class="md-p">${$(h.join(`
`)).replace(/\n/g, "<br>")}</p>`);
  }
  return s.join(`
`);
}
function q(l, e = {}) {
  let s = l;
  typeof s != "string" && (s = Array.isArray(e?.intro) ? e.intro.map((r) => `- ${r}`).join(`

`) : "");
  const t = s.replace(/\r\n?/g, `
`).split(`
`), o = [];
  let i = [];
  const d = () => {
    i.some((r) => r.trim()) && o.push({ type: "html", html: F(i.join(`
`)) }), i = [];
  }, h = ["player", "card"], n = ["add", "adjust"];
  for (let r = 0; r < t.length; r++) {
    const p = t[r].match(A), u = p ? lt[p[1].toLowerCase()] : void 0, y = u && p[2] ? dt[p[2].toLowerCase()] : u ? "add" : void 0;
    if (!u || !y) {
      i.push(t[r]);
      continue;
    }
    const m = [];
    for (r++; r < t.length && !R.test(t[r]); )
      t[r].trim() && m.push(t[r].trim()), r++;
    d();
    const w = B(e, u, y);
    o.push({ type: u, group: y, items: m.length ? m : w });
  }
  d();
  for (const r of h)
    for (const p of n) {
      if (o.some((y) => y.type === r && y.group === p)) continue;
      const u = B(e, r, p);
      u.length && o.push({ type: r, group: p, items: u });
    }
  return o;
}
function ut(l = {}) {
  return q(l?.md, l).some((s) => s.type === "html" ? !!s.html.trim() : s.items.length > 0);
}
const mt = { class: "update-notice" }, ft = { class: "notice-header" }, gt = { class: "notice-content" }, yt = { class: "update-section" }, _t = ["innerHTML"], wt = {
  key: 1,
  class: "update-section"
}, vt = {
  key: 2,
  class: "update-section"
}, bt = {
  key: 0,
  class: "empty-state"
}, Et = {
  __name: "updateNotice",
  props: {
    info: {
      type: Object,
      required: !0,
      default: () => ({ md: "", intro: [], player: [], cards: [] })
    },
    onClose: {
      type: Function,
      default: () => {
      }
    }
  },
  emits: ["close"],
  setup(l, { emit: e }) {
    let s = T.ext, t = T.noname.over;
    const o = l, i = e, d = W(() => q(o.info?.md, o.info)), h = W(() => ut(o.info)), n = (c) => {
      const f = c.type === "player", a = c.group !== "adjust";
      return f ? a ? "👥 新增干员" : "🔧 调整干员" : a ? "🃏 新增卡片" : "🔧 调整卡牌";
    }, r = /* @__PURE__ */ new Map(), p = (c, f) => {
      c ? r.set(f, c) : r.delete(f);
    }, u = {
      player: { width: 80, height: 100 },
      card: { width: 100, height: 140 }
    }, y = () => ct?.create?.buttonPresets ?? window?.ui?.create?.buttonPresets, m = (c, f) => {
      !c || !c.style || f.forEach((a) => {
        const g = a.indexOf(":");
        g < 0 || c.style.setProperty(a.slice(0, g), a.slice(g + 1), "important");
      });
    }, w = (c) => {
      const f = c.closest?.(".update-section") ?? c.parentElement;
      m(f, [
        "display:block",
        "height:auto",
        "min-height:0",
        "max-height:none",
        "contain:none",
        "overflow:visible",
        "position:relative"
      ]), m(c, [
        "position:static",
        "float:none",
        "inset:auto",
        "clear:none",
        "width:100%",
        "height:auto",
        "max-height:none",
        "contain:none",
        "overflow:visible"
      ]);
    }, S = () => {
      r.forEach((c, f) => {
        const a = d.value[f];
        if (!c || !a || a.type === "html") return;
        for (; c.firstChild; ) c.removeChild(c.firstChild);
        w(c);
        const g = a.type === "player", E = y(), U = g ? E?.character : E?.vcard;
        if (typeof U != "function") {
          console.warn(`[UpdateNotice] 按钮 API 不可用，跳过渲染：${a.type}`);
          return;
        }
        const { width: z, height: Q } = u[g ? "player" : "card"];
        a.items.forEach((P) => {
          try {
            const C = U(P);
            if (C?.nodeType !== 1) return;
            const L = document.createElement("div");
            L.className = "button-cell", L.style.cssText = `position:relative;flex:none;width:${z}px;height:${Q}px;`;
            for (const [Y, Z] of Object.entries({
              position: "relative",
              left: "auto",
              top: "auto",
              right: "auto",
              bottom: "auto",
              margin: "0",
              width: "100%",
              height: "100%"
            }))
              C.style.setProperty(Y, Z, "important");
            L.appendChild(C), c.appendChild(L);
          } catch (C) {
            console.error(`渲染${g ? "干员" : "卡片"}按钮失败 (${P}):`, C);
          }
        });
      });
    }, G = () => {
      i("close"), typeof o.onClose == "function" && o.onClose();
    };
    return J(() => {
      O(S);
    }), K(() => {
      r.forEach((c) => {
        for (; c.firstChild; ) c.removeChild(c.firstChild);
      }), r.clear();
    }), X(
      () => o.info,
      () => {
        O(S);
      },
      { deep: !0 }
    ), (c, f) => (v(), b("div", mt, [
      _("div", ft, [
        _("h2", null, "驶舰之向 v" + N(D(s)) + " 更新公告", 1),
        _("button", {
          onClick: G,
          class: "close-btn"
        }, "×")
      ]),
      _("div", gt, [
        _("div", yt, "最低适配版本: " + N(D(t)), 1),
        (v(!0), b(M, null, tt(d.value, (a, g) => (v(), b(M, { key: g }, [
          a.type === "html" ? (v(), b("section", {
            key: 0,
            class: "update-section md-body",
            innerHTML: a.html
          }, null, 8, _t)) : a.type === "player" ? (v(), b("section", wt, [
            _("h3", null, N(n(a)), 1),
            _("div", {
              ref_for: !0,
              ref: (E) => p(E, g),
              class: "character-grid"
            }, null, 512)
          ])) : (v(), b("section", vt, [
            _("h3", null, N(n(a)), 1),
            _("div", {
              ref_for: !0,
              ref: (E) => p(E, g),
              class: "card-grid"
            }, null, 512)
          ]))
        ], 64))), 128)),
        h.value ? et("", !0) : (v(), b("div", bt, "暂无更新内容"))
      ])
    ]));
  }
}, Ct = /* @__PURE__ */ it(Et, [["__scopeId", "data-v-41c274e9"]]);
class $t {
  async init() {
    this.updateLog = await st.readFile("src:updateLog/updateContent.txt"), nt({
      name: "WhichWayUpdateLog_showUpdateNotice",
      fn: () => {
        T.extVersionChanged && this.showUpdateNotice();
      }
    });
  }
  currentLog = at;
  /**
   * @type {string}
   */
  updateLog;
  /**
   * 创建更新提示的 DOM 对象
   * @param {Object} [info] - 更新信息数据
   * @param {Function} [onClose] - 关闭回调函数
   * @returns {HTMLElement} 渲染好的 DOM 元素
   */
  createUpdateNotice(e = this.currentLog, s = () => {
  }) {
    const t = document.createElement("div");
    t.className = "update-notice-wrapper";
    let o = !1, i;
    const d = () => {
      if (!o) {
        o = !0;
        try {
          i?.unmount();
        } catch {
        }
        t.parentNode && t.parentNode.removeChild(t), typeof s == "function" && s();
      }
    };
    i = ot(Ct, {
      info: e,
      onClose: d
    }), i.mount(t);
    const h = t.firstElementChild;
    return h.__wwCloseNotice = d, h;
  }
  /**
   * 快速显示更新提示（自动添加到 body）
   * @param {Object} [info] - 更新信息数据
   * @param {Function} [onClose] - 关闭回调
   * @returns {Object} { dom, close } - DOM 元素和关闭方法
   */
  showUpdateNotice(e = this.currentLog, s = () => {
  }) {
    const t = document.createElement("div");
    t.classList.add("whichWayUpdateNoticeOverlay"), t.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
			transition: opacity 0.3s;
		`;
    let o = !1;
    const i = () => {
      o || (o = !0, t.style.opacity = "0", setTimeout(() => {
        t.parentNode && t.parentNode.removeChild(t);
      }, 300));
    }, d = this.createUpdateNotice(e, () => {
      i(), typeof s == "function" && s();
    });
    t.appendChild(d), document.body.appendChild(t);
    const h = () => {
      const n = d.__wwCloseNotice;
      typeof n == "function" ? n() : i();
    };
    return t.addEventListener("click", (n) => {
      n.target === t && h();
    }), { dom: d, close: h, overlay: t };
  }
}
const x = new $t();
await x.init();
rt({
  name: "WhichWayUpdateLog_setDev",
  fn: () => {
    window.whichWayUpdateLog = x;
  }
});
window.whichWay.register("updateLog", x);
const Tt = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  whichWayUpdateLog: x
}, Symbol.toStringTag, { value: "Module" }));
export {
  Tt as i,
  $ as r,
  q as s,
  x as w
};

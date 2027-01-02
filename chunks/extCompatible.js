import { onConfig as g, onContent as S, onArenaReady as u, onSetDev as w } from "./hooks.js";
import { whichWayFile as t } from "./file.js";
import { whichWayToast as I } from "./toast.js";
import { whichWayUtil as a } from "./utill.js";
import { get as U, lib as f } from "noname";
import { s as d } from "./skin-PortraitLayers-shared.js";
class P {
  prefixPath = "extension/十周年UI/";
  /**
   * 启用的十周年UI的动皮效果
   * @type {[string]}
   */
  enableDecadeUISpineEffect = a.config("enableDecadeUISpineEffect") || ["effect_youxikaishi", "effect_shoujidonghua", "../../../十周年UI/assets/animation/globaltexiao/shanghaishuzi/SZN_shuzi", "effect_jisha1", "effect_xianding", "../../../十周年UI/assets/animation/globaltexiao/huifushuzi/shuzi2"];
  copys = [
    [t.compilePath("img:decadeUI/group/name_sjzx_group.png"), `${this.prefixPath}image/styles/decade/`],
    [t.compilePath("img:decadeUI/images/name2_sjzx_group.png"), `${this.prefixPath}image/styles/shousha/`]
  ];
  async init() {
    g({
      priority: 600,
      name: "WhichWay_decadeUI_addConfig",
      obj: {
        name: "banDecadeUIAnimation",
        options: {
          name: "十周年动画效果",
          intro: "可以关闭十周年UI的动画效果，在一定程度上避免动画纹理缺失导致的白屏",
          init: "enable",
          item: {
            enable: "启用",
            partly: "部分启用",
            disable: "关闭"
          },
          onclick: (i) => {
            a.config("enable", "十周年UI") ? y.setDecadeUIAnimation(i) : I.showToast("您已关闭了十周年UI，请勿使用此功能！");
          }
        }
      }
    }), a.config("enable", "十周年UI") && (this.noTipsCopyFile !== !0 && await this.copy(), a.config("banDecadeUIAnimation") !== "enable" && this.setDecadeUIAnimation(a.config("banDecadeUIAnimation"), !0));
  }
  async copy() {
    window.confirm("【驶舰之向】:是否将素材导入至十周年UI？") === !0 && (this.noTipsCopyFile = !0, S({
      name: "WhichWay_decadeUI_copyFile",
      fn: async () => {
        for (const n of this.copys)
          await t.copyFile(n[0], n[1]);
      }
    }));
  }
  /**
   * 控制是否显示十周年UI的部分动画
   *
   *
   * @param {"enable" | "disable" | "partly"} item - 是否显示十年UI动画画布
   *   - true: 显示所有动画
   *   - partly : 显示部分动画
   *   - false: 隐藏部分动画
   * @param {boolean} [arenReady=false] - 是否在游戏准备就绪后执行隐藏操作
   *   - true: 游戏准备就绪后执行
   *   - false: 立即执行隐藏操作
   * @returns {boolean | undefined} 返回传入的bool参数值，十周年UI未开启时为undefined
   */
  setDecadeUIAnimation(i, n = !1) {
    return i === "enable" ? (decadeUI.AnimationPlayer.prototype.copyPlaySpine && (decadeUI.AnimationPlayer.prototype.playSpine = decadeUI.AnimationPlayer.prototype.copyPlaySpine, delete decadeUI.AnimationPlayer.prototype.copyPlaySpine), decadeUI.AnimationPlayerPool.prototype.copyPlaySpineTo && (decadeUI.AnimationPlayerPool.prototype.playSpineTo = decadeUI.AnimationPlayerPool.prototype.copyPlaySpineTo, delete decadeUI.AnimationPlayerPool.prototype.copyPlaySpineTo)) : n ? u({
      name: "WhichWay_decadeUI_setDecadeUIAnimation",
      fn: () => {
        this.setDecadeUIAnimation(i, !1);
      }
    }) : r(), a.saveConfig("banDecadeUIAnimation", i), i;
    function r() {
      if (!decadeUI.AnimationPlayer.prototype.copyPlaySpine) {
        const c = decadeUI.AnimationPlayer.prototype.playSpine;
        decadeUI.AnimationPlayer.prototype.copyPlaySpine = c, decadeUI.AnimationPlayer.prototype.playSpine = function(s, o) {
          const l = c.call(this, s, o);
          if (a.isDeveloperMode() && !y.enableDecadeUISpineEffect.includes(l?.name) && console.log(l?.name), window.decadeUI && window.decadeUI.animation && a.config("banDecadeUIAnimation") === "partly" && !y.enableDecadeUISpineEffect.includes(l?.name))
            window.decadeUI.animation.stopSpineAll(), window.decadeUI.animation.gl && window.decadeUI.animation.render(performance.now());
          else if (a.config("banDecadeUIAnimation") === "disable") {
            const h = document.querySelector(".animation-player");
            h && (h.style.display = "none");
          }
          return l;
        };
      }
      if (!decadeUI.AnimationPlayerPool.prototype.copyPlaySpineTo) {
        const c = decadeUI.AnimationPlayerPool.prototype.playSpineTo;
        decadeUI.AnimationPlayerPool.prototype.copyPlaySpineTo = c, decadeUI.AnimationPlayerPool.prototype.playSpineTo = function(s, o, l) {
          if (a.config("banDecadeUIAnimation") !== "disable")
            return c.call(this, s, o, l);
        };
      }
    }
  }
  get noTipsCopyFile() {
    return a.config("noTipsCopyFile");
  }
  set noTipsCopyFile(i) {
    a.saveConfig("noTipsCopyFile", i);
  }
  get banDecadeUIAnimation() {
    return a.config("banDecadeUIAnimation");
  }
  set banDecadeUIAnimation(i) {
    a.saveConfig("banDecadeUIAnimation", i);
  }
}
const y = new P();
await y.init();
const b = "extension/WhichWay/image/illustration/skin/", m = {
  isExt: !0,
  filterCharacter: function(e) {
    return window.whichWaySave.hasChar(e);
  },
  characterNameTranslate: function(e) {
    return U.translation(e);
  },
  prefix: "extension/WhichWay/image/illustration/character/",
  skin: {
    standard: b
  },
  /**
   * 额外皮肤（动皮对应的静皮）。名字必须是**动皮名**：千幻用
   * `i.skinId.substring(0, 最后一个点)` 与动皮名比（`qhly_getSkinModels`），名字对上了才不会
   * 再补一张 `皮肤名.jpg`（那张必然 404，于是同一张皮肤出现两张卡片）。
   * @param {string} name 干员id
   * @returns {{ name: string, skinName: string }[]}
   */
  getAdditionalSkins: function(e) {
    return window.whichWaySave.hasChar(e) ? d.getDynamicSkinEntries().filter((i) => i.name === e) : [];
  },
  /**
   * **千幻真正会调用的路径解析钩子**（`qhly_getSkinFile` / `setBackground` / `setBackgroundImage`
   * 三处都先问它）。返回本扩展解析出的**磁盘上真实存在**的文件路径，千幻拿到就直接贴图，
   * 绕开它自己的「`skin.standard + 干员id + "/" + 皮肤名`」拼接。
   *
   * 为什么必须有它：千幻的静皮文件名不一定是皮肤名（`夏卉` ↔ `夏卉 FA075.png`、`时遗` ↔ `时遗14.png`），
   * 它自己拼路径必然 404；而且扩展的静皮是 png，它默认补的却是 `.jpg`。
   *
   * ⚠️ 返回值必须是**不带 `lib.assetURL`** 的相对路径：千幻拿到后还会自己拼
   * （`content.js:11131` 的 `img.src = lib.assetURL + file`，以及 `setBackgroundImage` 内部
   * 也走 `polyfill.ts` 的 `url("${lib.assetURL}${img}")`）。带了前缀就是双重前缀、必然 404
   * —— 这正是「千幻读不到皮肤」的第二个根因。
   * 本扩展自己的绘制侧（`whichWaySkin.skinPathOf` / `avatarBackground`）另走 `toCssUrl` 补前缀，
   * 两边互不影响。
   * @param {string} name 干员id
   * @param {string} skin 皮肤名或文件名（可能带扩展名）
   * @returns {string | undefined} 解析不到时返回 undefined，让千幻走它自己的默认规则
   */
  replaceAvatarDestination: function(e, i) {
    if (typeof e != "string" || e.length === 0 || !window.whichWaySave.hasChar(e) || typeof i != "string" || i.length === 0) return;
    const n = t.removeExt(i);
    if (n === "经典形象" || n === t.removeExt(t.getCharacterPortraitFile(e)))
      return `extension/WhichWay/image/illustration/character/${t.getCharacterPortraitFile(e)}`;
    const r = d.getStaticSkinFileName(e, n);
    if (r)
      return `extension/WhichWay/image/illustration/skin/${e}/${r}`;
  },
  /**
   * 千幻列皮肤时用它过滤（`qhly_getSkinList` 的 `handleHide`）。用来挡掉
   * **本身没有静皮、只有动作数据**的动皮条目（`时遗2`、`远行前的野餐`、`重装芯片`…），
   * 否则千幻会给它们各补一张 `皮肤名.jpg`，变成一堆点开是空图的卡片。
   * @param {string} name 干员id
   * @param {string} skin 皮肤文件名
   * @returns {boolean} true 表示隐藏
   */
  hideSkin: function(e, i) {
    if (typeof e != "string" || !window.whichWaySave.hasChar(e) || typeof i != "string" || i.length === 0) return !1;
    const n = t.removeExt(i);
    if (n === "经典形象" || d.getStaticSkinFileName(e, n)) return !1;
    const r = window.whichWaySave?.dycSave?.assets?.[e];
    return !!(r && n in r && !d.isStandaloneDynamicSkin(e, n));
  },
  /**
   * 卡片显示名：认不出来的返回 undefined，让千幻按它自己的默认规则取名。
   * @param {string} name 干员id
   * @param {string} skinName 皮肤名
   * @returns {{ translation: string, info: string } | undefined}
   */
  skininfo: function(e, i) {
    if (typeof i != "string" || i.length === 0) return;
    const n = t.removeExt(i);
    if (n === "经典形象" || n === t.removeExt(t.getCharacterPortraitFile(e)))
      return { translation: "经典形象", info: "" };
    if (!d.getStaticSkinFileName(e, n) && d.isStandaloneDynamicSkin(e, n))
      return { translation: n, info: "" };
  },
  // 本扩展没有为千幻准备台词 / 立绘 / 原画补充信息，交给千幻的默认实现
  characterTaici: function() {
    return null;
  },
  characterLihui: function() {
    return null;
  },
  /** 千幻卡片「原画」页的补充信息（`qhly_getOriginSkinInfo` 会问它），本扩展没有额外内容 */
  originSkinInfo: function() {
    return "";
  }
};
f.qhlypkg || (f.qhlypkg = []);
f.qhlypkg.push(m);
const A = m, k = "piqie";
function x() {
  const e = f.config?.extensions;
  return !Array.isArray(e) || !e.includes("千幻聆音") ? !1 : f.config.extension_千幻聆音_enable !== !1;
}
function W() {
  return a.config("WhichWayDynamicSkinSwitch") === k ? !0 : x();
}
function C() {
  const e = window.whichWaySave?.dycSave?.assets;
  if (!e || typeof e != "object" || Object.keys(e).length === 0 || typeof decadeUI > "u" || !decadeUI) return !1;
  const i = structuredClone(e);
  for (const r in i) {
    const c = i[r];
    for (const s in c) {
      const o = c[s];
      Array.isArray(o.action) && (o.action = o.action[0]), (typeof o.skinName != "string" || o.skinName.length === 0) && (o.skinName = s);
    }
  }
  decadeUI.dynamicSkin || (decadeUI.dynamicSkin = {}), Object.assign(decadeUI.dynamicSkin, i);
  const n = window._status ?? f.status;
  return n && n.qhly_skinListCache && (n.qhly_skinListCache = {}), typeof skinSwitch < "u" && skinSwitch && (skinSwitch.saveSkinParams || (skinSwitch.saveSkinParams = {}), Object.assign(skinSwitch.saveSkinParams, i)), !0;
}
const D = function() {
  W() && C();
};
class v {
  async init() {
    this.qianhuan = A, this.decade = y, this.skinSwitch = D, u({
      name: "whichWayExtCompatible_skinSwitch",
      fn: () => {
        this.skinSwitch();
      }
    });
  }
  /**
   * 千幻相关配置
   * @type {any}
   */
  qianhuan;
  decade;
  skinSwitch;
}
const p = new v();
await p.init();
w({
  name: "whichWayExtCompatible_setDev",
  fn() {
    window.whichWayExtCompatible = p;
  }
});
window.whichWay.register("extCompatible", p);
export {
  p as whichWayExtCompatible
};

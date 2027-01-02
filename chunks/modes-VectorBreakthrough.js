import { _status as d, ui as f, lib as m, game as a, get as c } from "noname";
import { whichWayToast as M } from "./toast.js";
import { whichWayUtil as w } from "./utill.js";
import { whichWayFile as V } from "./file.js";
class O {
  /**
   * 获取帮助文档（txt），以浮层形式显示。
   *
   * @param name 模式名称（帮助文件名，如 `vbt` → `help/vbt.txt`）
   */
  getHelpDoc(e) {
    if (d.RosettaHelp) return !1;
    d.RosettaHelp = !0;
    const i = new XMLHttpRequest();
    i.addEventListener("load", function() {
      const r = f.create.div(f.window, ".updateContentRosetta");
      f.create.div(r, ".updateContentCloseRosetta", () => {
        delete d.RosettaHelp, r.remove();
      }), f.create.div(r, {
        width: "100%",
        height: "100%",
        innerHTML: '<pre style="color:rgb(255, 174, 185); font-size:25px; line-height:20px; text-shadow: 0 0 2px black;white-space: pre-wrap;">' + this.responseText + "</pre>"
      });
    }), i.addEventListener("error", (r) => {
      delete d.RosettaHelp, console.error("获取玩法帮助失败", r), M.showToast("获取玩法帮助失败");
    }), i.open("GET", m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/help/" + e + ".txt"), i.send();
  }
  /**
   * 设置菜单样式：把菜单 / 系统栏 / 弹窗层提到启动页之上。
   *
   * @param noSystem 为 true 时不提升系统栏
   */
  setMenuStyle(e) {
    e || f.system.classList.add("RosettaZIndex"), f.menuContainer.classList.add("RosettaZIndex"), document.querySelector(".popup-container")?.classList.add("RosettaZIndex");
  }
  /**
   * 是否加载了驶舰之向。
   *
   * 旧版读取旧扩展名下的 enable 配置；现版本代码本身就在本扩展内运行，
   * 恒为 true（保留该方法是为了让旧调用点的语义不变）。
   *
   * @returns 恒为 true
   */
  enabledSJZX() {
    return !0;
  }
  /**
   * 从 CSS `url(...)` 中抽取图片名（不含扩展名）。
   *
   * @param urlString 图片 url
   * @returns 图片名；解析失败返回 null
   */
  extractFilename(e) {
    const i = e.match(/url\(["']?(.*?)["']?\)/);
    if (!i) return null;
    const n = i[1].match(/\/([^\/]+)\.jpg/);
    return n ? n[1] : null;
  }
  /**
   * 适配十周年UI：修正动画 canvas 丢失后的重建逻辑。
   */
  adaptationDecadeUI() {
    const e = window.decadeUI;
    typeof e > "u" || (e.animate.check = function() {
      return f.arena ? (this.updates == null && (this.updates = []), (this.canvas == null || !document.getElementById("decadeUI-canvas-arena")) && (this.canvas = f.arena.appendChild(document.createElement("canvas")), this.canvas.id = "decadeUI-canvas-arena"), !0) : !1;
    });
  }
}
const W = new O();
function Y(t, e = 200) {
  const i = document.createElement("canvas");
  i.className = "vbtSnowCanvas", Object.assign(i.style, {
    position: "absolute",
    left: "0",
    top: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "21"
  }), t.appendChild(i);
  const r = i.getContext("2d");
  if (!r) return;
  const n = Math.max(0, Math.floor(e)), s = Array.from({ length: n }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2,
    speed: 5e-4 + Math.random() * 15e-4,
    drift: (Math.random() - 0.5) * 5e-4
  }));
  let o = 0, l = 0;
  const u = () => {
    o = i.clientWidth, l = i.clientHeight, i.width = o, i.height = l;
  };
  u(), window.addEventListener("resize", u);
  const h = () => {
    if (!i.isConnected) {
      window.removeEventListener("resize", u);
      return;
    }
    (!o || !l) && u(), r.clearRect(0, 0, o, l), r.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (const p of s)
      p.y += p.speed, p.x += p.drift, p.y > 1 && (p.y = -0.02), p.x > 1 && (p.x = 0), p.x < 0 && (p.x = 1), r.beginPath(), r.arc(p.x * o, p.y * l, p.r, 0, Math.PI * 2), r.fill();
    requestAnimationFrame(h);
  };
  requestAnimationFrame(h);
}
const U = /* @__PURE__ */ new WeakMap();
let $ = null;
class b {
  /**
   * 获取启动页根节点（`.BG-Rosetta`）。
   *
   * @returns 启动页根节点；启动页未创建时为 null
   */
  static getUI() {
    return document.querySelector(".BG-Rosetta");
  }
  /**
   * 创建启动页左上角的「返回 / 主页」系统按钮。
   *
   * @param target 按钮要添加到的目标元素
   */
  static createSystem(e) {
    const i = f.create.div(".RosettaSystem", e), r = f.create.div(".button-Rosetta", i);
    r.classList.add("imgBack");
    const n = f.create.div(".button-Rosetta", i);
    n.classList.add("imgHome"), r.onclick = () => {
      a.reload();
    }, n.onclick = () => {
      f.menuContainer.classList.contains("RosettaZIndex") || (f.menuContainer.classList.add("RosettaZIndex"), f.menuContainer.style.zIndex = "21", document.querySelector(".popup-container")?.classList.add("RosettaZIndex")), f.click.configMenu();
    };
  }
  /**
   * 限制图片大小：撑满父容器并保持裁剪。
   *
   * @param target 要限制的图片元素
   * @returns 目标元素的 classList
   */
  static limitImg(e) {
    return e.classList.add("limitImageRosetta"), e.classList;
  }
  /**
   * 创建一个交互式复选框按钮。
   *
   * @param className 容器的选择器或元素本身，按钮将被添加到这个容器中
   * @param onClickCallback 勾选状态变化时的回调
   * @param preFuc 在添加监听器之前执行的函数；返回 false 时只插入复选框、不绑定回调
   * @param style 可选，自定义复选框样式
   * @returns 创建的复选框元素
   */
  static createInteractiveButton(e, i, r, n) {
    const s = e instanceof HTMLElement ? e : document.querySelector(e);
    if (!s)
      return console.error("指定的容器未找到"), null;
    const o = document.createElement("input");
    return o.type = "checkbox", Object.assign(o.style, {
      width: "25px",
      height: "25px",
      cursor: "pointer",
      ...n
    }), r && r(o) === !1 ? (s.appendChild(o), o) : (o.addEventListener("change", () => {
      typeof i == "function" && i(o.checked);
    }), s.appendChild(o), o);
  }
  /**
   * 创建一个通用容器。
   *
   * @param extraClass 容器将添加的额外类名
   * @param target 容器将被添加到的目标元素
   * @returns 创建的容器元素
   */
  static createGeneralContainer(e, i) {
    const r = f.create.div(".generalContainerRosetta", i), n = Array.isArray(e) ? e : [e];
    for (const s of n)
      r.classList.add(s);
    return r;
  }
  /**
   * 为指定元素添加鼠标悬停效果，默认效果是让背景变绿。
   *
   * @param className 要添加悬停效果的元素的选择器或元素本身
   * @param enter 鼠标进入时的回调
   * @param leave 鼠标离开时的回调
   */
  static addHover(e, i, r) {
    const n = e instanceof HTMLElement ? e : document.querySelector(e);
    if (!n) {
      console.error("指定的元素未找到");
      return;
    }
    !i && r && console.warn("警告：缺少 enter 回调函数，可能存在bug"), i && !r && console.warn("警告：缺少 leave 回调函数，可能存在bug"), i || (i = () => {
      n.style.backgroundColor = "green";
    }), r || (r = () => {
      n.style.backgroundColor = "";
    }), n.addEventListener("mouseenter", (s) => {
      i(s, n);
    }), n.addEventListener("mouseleave", (s) => {
      r(s, n);
    });
  }
  /**
   * 创建一个按钮。
   *
   * @param str 按钮上显示的文本（允许 HTML）
   * @param onclick 点击按钮时触发的回调
   * @param hoverFilter 什么时候改变背景颜色，不填则不改变
   * @param target 可选，按钮的父元素
   * @returns 创建的按钮元素
   */
  static createButton(e, i, r, n) {
    const s = f.create.div(".buttonRosetta"), o = f.create.div(".text", s);
    return o.innerHTML = e, s.onclick = i, r && b.addHover(s, () => {
      r() && s.classList.add("hoverRosetta");
    }, () => {
      s.classList.remove("hoverRosetta");
    }), n && n.appendChild(s), s;
  }
  /**
   * 延迟加载武将小卡牌的立绘背景图。
   *
   * 为什么需要：矢量突破的「自由选将」会把整个 `lib.character`（本机 2600+ 名）一次性
   * 画成小卡牌，引擎在建卡时就把 `background-image` 写进内联样式 —— 2600 张立绘会在
   * 同一帧里全部发起请求并解码（本机实测 >300MB），表现为「卡牌一张张慢慢出来、界面卡住」。
   * 这里把内联背景图先摘下来存进 WeakMap，交给 IntersectionObserver 只加载进入视口
   * （含 rootMargin 预取区）的卡牌，滚到哪加载到哪。
   *
   * @param root 要处理的容器（会找出其中所有 `.character` 卡牌）
   * @param rootMargin 预取范围，默认提前 400px
   */
  static deferCharacterImages(e, i = "400px") {
    if (!e) return;
    const r = Array.from(e.querySelectorAll(".character"));
    if (!r.length) return;
    let n = $;
    n || (n = new IntersectionObserver(
      (s) => {
        for (const o of s) {
          if (!o.isIntersecting) continue;
          const l = o.target, u = U.get(l);
          u && (l.style.backgroundImage = u, U.delete(l)), n?.unobserve(l);
        }
      },
      { rootMargin: i }
    ), $ = n);
    for (const s of r) {
      const o = s.style.backgroundImage;
      !o || U.has(s) || (U.set(s, o), s.style.backgroundImage = "", n.observe(s));
    }
  }
  /**
   * 更新十周年 UI 的回合数/手牌数节点。
   *
   * 旧版用 `lib.config.extension_十周年UI_enable` 判断十周年UI是否开启；
   * 现版本统一走 `whichWayUtil.config("enable", "十周年UI")`。
   *
   * @description 暂时还没发现这样刷新有什么bug（划掉）
   */
  static updateDecadeUI() {
    if (!w.config("enable", "十周年UI")) return;
    const e = f;
    e.skillControl && !f.arena.contains(e.skillControl) && f.arena.appendChild(e.skillControl), e.handcardNumber && !f.arena.contains(e.handcardNumber) && f.arena.appendChild(e.handcardNumber), a.updateRoundNumber();
  }
}
const X = {
  landengzhanshu: {
    name: "兰登战术",
    chars: ["char_332_archet", "char_300_phenxi", "char_219_meteo"],
    effect: {
      intro: ["使用【杀】的次数+1", "敌方所有角色获得“武圣”"],
      async content(t, e, i, r) {
        for (let n of r)
          n.addSkill("wusheng"), n.addSkill("usableShaRosetta");
      }
    }
  },
  zhigaoqiangdu: {
    name: "至高强度",
    chars: ["char_427_vigil", "char_1502_crosly", "char_4011_lessng"],
    effect: {
      intro: ["使用【杀】的次数+1", "敌方所有角色获得“武圣”"],
      async content(t, e, i, r) {
        for (let n of r)
          n.addSkill("wusheng"), n.addSkill("usableShaRosetta");
      }
    }
  },
  yumenshitu: {
    name: "玉门师徒",
    chars: ["char_2024_chyue", "char_4082_qiubai"],
    effect: {
      intro: ["使用【杀】的次数+1", "敌方所有角色获得“卫境”"],
      async content(t, e, i, r) {
        for (let n of r)
          n.addSkill("weijing"), n.addSkill("usableShaRosetta");
      }
    }
  },
  zuobangyoubi: {
    name: "左膀右臂",
    chars: ["char_206_gnosis", "char_4116_blkkgt"],
    effect: {
      intro: ["使用【杀】的次数+1", "初始手牌+2", "敌方获得技能兴邦"],
      async content(t, e, i, r) {
        for (let n of r)
          n.addSkill("new_xinbangmrfz"), await n.draw(2), n.addSkill("usableShaRosetta");
      }
    }
  },
  dengshanzhe: {
    name: "登山者",
    chars: ["char_1016_agoat2", "char_180_amgoat"],
    effect: {
      intro: ["初始体力+2", "使用【杀】的次数+1", "初始手牌+4"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(2), await n.recover(2), await n.draw(4), n.addSkill("usableShaRosetta");
      }
    }
  },
  weishidaier: {
    name: "唯时代尔",
    chars: ["char_1035_wisdel", "char_4133_logos"],
    effect: {
      intro: ["初始体力+1", "使用【杀】的次数+1", "拥有“智迟”"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(), await n.recover(), n.addSkill(["zhichi", "usableShaRosetta"]);
      }
    }
  },
  jiajucheng: {
    name: "家具城",
    chars: ["char_2012_typhon", "char_4117_ray"],
    effect: {
      intro: ["敌方所有角色获得“ol谮构”", "初始体力+1", "使用【杀】的次数+1"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(), await n.recover(), n.addSkill(["zengou", "usableShaRosetta"]);
      }
    }
  },
  caifengchahuahui: {
    name: "裁缝茶话会",
    chars: ["char_252_bibeak", "char_4155_talr", "teleixiyamrfz"],
    effect: {
      intro: ["敌方所有角色获得“飞影”"],
      async content(t, e, i, r) {
        for (let n of r)
          n.addSkill("feiying");
      }
    }
  },
  yingliuzhizhu: {
    name: "影流之主",
    chars: ["char_002_amiya", "char_1037_amiya3", "char_1001_amiya2"],
    effect: {
      intro: ["初始体力+1", "敌方所有角色获得“界仁德”"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(), await n.recover(), n.addSkill("rerende");
      }
    }
  },
  fengbaotujidui: {
    name: "风暴突击队",
    chars: ["char_222_bpipe", "char_4039_horn"],
    effect: {
      intro: ["拥有技能“果决”", "初始手牌+2"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.draw(2), n.addSkill("guojueRosetta");
      }
    }
  },
  butui: {
    name: "不退",
    chars: ["teleixisimrfz"],
    effect: {
      intro: ["拥有技能“果决”、“贤望”", "初始手牌+3"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.draw(3), n.addSkill(["guojueRosetta", "xianwang"]);
      }
    }
  },
  laiousixiaodui: {
    name: "莱欧斯小队",
    chars: ["char_4142_laios", "char_4141_marcil", "char_4143_sensi", "char_4144_chilc"],
    effect: {
      intro: "敌方随机一名角色获得‘同协’",
      async content(t, e, i, r) {
        r.randomGet().addSkill("tongxie");
      }
    }
  },
  taoqibao: {
    name: "母子出游",
    chars: ["char_4026_vulpis", "char_358_lisa"],
    effect: {
      intro: ["初始体力+1", "敌方所有角色获得“无双”"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(), await n.recover(), n.addSkill("wushuang");
      }
    }
  },
  chuancheng: {
    name: "传承",
    chars: ["teleixiyamrfz", "char_1037_amiya3"],
    effect: {
      intro: "初始体力+1",
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(), await n.recover();
      }
    }
  },
  shenpantingzhihuo: {
    name: "审判庭之火",
    chars: ["char_4009_irene"],
    effect: {
      intro: ["体力上限+3", "拥有技能“果决”"],
      async content(t, e, i, r) {
        for (let n of r)
          await n.gainMaxHp(3), await n.recover(3), n.addSkill("guojueRosetta");
      }
    }
  }
}, T = {
  /*
  * 困难模式按钮
   */
  difButton: void 0,
  /*
  * 内容拓展按钮
   */
  dlcButton: void 0,
  /*
  * 自由选将
   */
  freeSelect: !1,
  /*
  * 已选武将数量
   */
  selectedChar: {
    div: void 0,
    num: 0
  },
  /*
  *关卡数据
   */
  dataHurdles: {
    normalBuff: {
      0: {
        intro: ["每名武将体力上限-1", "通关后友方游戏开始时摸3张牌"],
        content: async (t, e, i, r) => {
          for (let n of r)
            await n.loseMaxHp();
        }
      },
      1: {
        intro: ["每名武将体力上限-1", "每名武将均拥有标英姿", "随机一名角色拥有界龙胆"],
        content: async (t, e, i, r) => {
          r.randomGet().addSkill("ollongdan");
          for (let n of r)
            n.addSkill("yingzi"), await n.loseMaxHp();
        }
      },
      2: {
        intro: ["每名武将均拥有飞扬、跋扈", "通关后友方初始体力+1"],
        content: async (t, e, i, r) => {
          for (let n of r)
            n.addSkill(["feiyang", "bahu"]);
        }
      },
      3: {
        intro: "每名武将均拥有卫境、飞扬、跋扈",
        content: async function(t, e, i, r) {
          for (let n of r)
            n.addSkill(["feiyang", "bahu", "weijing"]);
        }
      },
      4: {
        intro: ["每名武将均拥有飞扬、跋扈", "随机一名角色拥有同协"],
        content: async function(t, e, i, r) {
          r.randomGet().addSkill("tongxie");
          for (let n of r)
            n.addSkill(["feiyang", "bahu"]);
        }
      },
      5: {
        intro: [
          "每名武将均拥有标制衡、飞扬、跋扈",
          "每名武将初始体力+2",
          "其中一名武将获得 ol忍戒 和 ol极略",
          "每名武将游戏开始时弃置两张手牌"
        ],
        content: async function(t, e, i, r) {
          let n = !1;
          for (let s of r.randomSort())
            n || (s.addSkill(["renjie", "jilue"]), n = !0), s.addSkill(["feiyang", "bahu", "zhiheng"]), await s.gainMaxHp(2), await s.recover(2), await s.chooseToDiscard(!0, 2);
        }
      },
      6: {
        intro: [
          "击败虚实之握·迷迭香！",
          "拥有卫境和标制衡、飞扬、跋扈"
        ],
        content: async function(t, e, i, r) {
          for (let n of r.randomSort())
            n.addSkill(["feiyang", "bahu", "zhiheng", "weijing"]);
        }
      }
    },
    names: ["亘古幻影", "蒸蒸日上", "黄金时代", "诸神黄昏", "关山难越", "行且克艰", "思绪之隙"],
    dlcData: X
  },
  /*
  * 关卡奖励
   */
  gainBuff: {
    startDiscard: {
      intro: "敌方开场时弃置两张手牌",
      async content(t, e, i) {
        let r = a.vbtUT.getEnemies();
        for (let n of r)
          console.log(n), await n.discard(n.getCards("h").randomGets(2));
      }
    },
    loseMaxHp: {
      intro: "敌方体力上限-1",
      async content(t, e, i) {
        let r = a.vbtUT.getEnemies();
        for (let n of r)
          await n.loseMaxHp();
      }
    },
    drawDecreased: {
      intro: "敌方额定摸牌数-1",
      async content(t, e, i) {
        let r = a.vbtUT.getEnemies();
        for (let n of r)
          n.addSkill("drawDecreased_buff");
      }
    },
    usedShaDecreased: {
      intro: "敌方使用杀的次数-1",
      async content(t, e, i) {
        let r = a.vbtUT.getEnemies();
        for (let n of r)
          n.addSkill("usedShaDecreased_buff");
      }
    },
    discardBydamage: {
      intro: "敌方造成伤害后须弃置一张手牌",
      async content(t, e, i) {
        let r = a.vbtUT.getEnemies();
        for (let n of r)
          n.addSkill("discardBydamage_buff");
      }
    },
    gainMaxHp: {
      intro: "友方初始体力+1",
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          await n.gainMaxHp(), await n.recover();
      }
    },
    gainMaxHpPassed: {
      intro: "友方初始体力+1",
      choose: !1,
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          await n.gainMaxHp(), await n.recover();
      }
    },
    drawIncreased: {
      intro: "友方额定摸牌数+1",
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          n.addSkill("drawIncreased_buff");
      }
    },
    drawInStart: {
      intro: "游戏开始时，所有友方角色摸3张牌",
      choose: !1,
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          await n.draw(3);
      }
    },
    gainSklllGroup1: {
      intro: "友方获得界英姿",
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          n.addSkill("reyingzi");
      }
    },
    gainSklllGroup2: {
      intro: "友方获得标谦逊",
      async content(t, e, i) {
        let r = a.vbtUT.getFriends();
        for (let n of r)
          n.addSkill("qianxun");
      }
    },
    chooseLoseSkill: {
      intro: "游戏开始时，你令敌方一名武将失去武将牌上的一个技能",
      async content(t, e, i) {
        let n = (await i.chooseTarget(!0, function(l, u, h) {
          return h != u && h.identity === "fan";
        }).forResult().then((l) => l.targets))[0];
        if (!n) return;
        let s = n.getOriginalSkills();
        const o = await i.chooseControl(s).set("prompt", `令${c.translation(n)}失去一个技能`).forResult().then((l) => l.control);
        n.removeSkill(o);
      }
    },
    chooseGainSkill1: {
      intro: "游戏开始时，你令友方一名武将获得【卫境】",
      async content(t, e, i) {
        let n = (await i.chooseTarget(!0, function(s, o, l) {
          return l.identity !== "fan";
        }).forResult().then((s) => s.targets))[0];
        n && n.addSkill("weijing");
      }
    }
  }
}, y = {
  getEnemies() {
    return a.players.filter((t) => t.identity === "fan");
  },
  getFriends() {
    return a.players.filter((t) => t.identity !== "fan");
  },
  getDataHurdles(t) {
    const e = [
      [[...Object.keys(m.characterPack.standard)], 3],
      [
        [
          ...m.characterSort.shenhua.shenhua_lin,
          ...m.characterSort.shenhua.shenhua_feng,
          ...m.characterSort.shenhua.shenhua_huo,
          ...m.characterSort.shenhua.shenhua_shan
        ],
        3
      ],
      [[...Object.keys(m.characterPack.sp)], 2],
      [
        [
          ...m.characterSort.extra.extra_feng,
          ...m.characterSort.extra.extra_lin,
          ...m.characterSort.extra.extra_huo,
          ...m.characterSort.extra.extra_shan
        ],
        2
      ],
      [
        [
          ...m.characterSort.newjiang.yijiang_2022,
          ...m.characterSort.newjiang.yijiang_2023,
          ...m.characterSort.newjiang.yijiang_2024
        ],
        3
      ],
      [
        ["boss_zhaoyun", "wu_zhugeliang", "wu_luxun", "wu_guanyu", "yue_caiwenji", "yue_xiaoqiao", "yue_daqiao", "dc_zhouxuān", "star_caoren", "chenshi", "dc_huangwudie", "dc_tengfanglan", "dc_simashi"],
        3
      ],
      [
        ["midiexiangRosetta", "midiexiangRosetta", "midiexiangRosetta", "midiexiangRosetta", "spmidiexiangRosetta"],
        1
      ]
    ], i = a.dataVbt.dataHurdles.normalBuff, r = a.dataVbt.dataHurdles.dlcData;
    return t ? r || null : [e, i];
  },
  getDataGainBuff(t) {
    const e = a.dataVbt.gainBuff;
    let i = {};
    for (let r in e)
      e[r].choose !== !1 && (i[r] = e[r]);
    return {
      name: Object.keys(e),
      effect: t ? e : i
    };
  },
  /*
   * @description: 初始化游戏
   */
  initGames(t) {
    var e = a.createEvent("VBTinit");
    e.showConfig = !0, e.charSetting = t, e.setContent(async function(i) {
      m.init.onfree(), a.zhu && delete a.zhu, a.clearArena(), console.log(0);
      const r = i.charSetting;
      r ? a.prepareArena(r.nums) : a.prepareArena(2);
      for (let g = 0; g < a.players.length; g++)
        a.players[g].getId();
      let n;
      a.saveConfig("continue_name"), n = [].concat(
        Array.from({ length: i.charSetting.enemy.length }, () => "fan"),
        Array.from({ length: i.charSetting.friend.length - 1 }, () => "zhong")
      ), i.list = [], n.randomSort();
      const s = n.slice();
      for (let g = 0; g < a.players.length; g++) {
        if (a.me === a.players[g]) {
          a.me.identity = "zhu", a.me.setIdentity("zhu");
          continue;
        }
        const v = s.shift();
        a.players[g].identity = v, a.players[g].setIdentity(v), a.players[g].identityShown = !0;
      }
      a.zhu ? (a.me.setIdentity(), a.me.node.identity.classList.remove("guessing")) : a.zhu = a.me, console.log(1), a.showIdentity(!0);
      const o = {};
      for (const g in m.playerOL)
        o[g] = m.playerOL[g].identity;
      a.broadcast(function(g) {
        for (const v in g)
          m.playerOL[v].identity = g[v], m.playerOL[v].setIdentity(), m.playerOL[v].ai.shown = 1;
      }, o), a.syncState(), await i.trigger("gameStart"), console.log(2);
      const l = c.players(m.sort.position), u = [];
      for (let g = 0; g < l.length; g++)
        u.push({
          name: l[g].name1,
          name2: l[g].name2,
          identity: l[g].identity,
          nickname: l[g].node.nameol.innerHTML
        });
      d.videoInited = !0, a.addVideo("init", null, u), i.beginner = a.zhu, console.log(3);
      const { friend: h, enemy: p } = i.charSetting;
      for (let g = 0; g < a.players.length; g++)
        a.players[g].identity === "fan" ? a.players[g].init(p.shift()) : (a.players[g].identity === "zhong" || a.players[g].identity === "zhu") && (a.players[g].init(h.shift()), a.players[g] !== a.me && (a.players[g]._trueMe = a.me));
      a.me.addSkill("updateDecadeUI_Rosetta"), console.log(4), await a.gameDraw(i.beginner, () => 4), console.log(5), await i.trigger("characterAppeared"), console.log(6), a.phaseLoop(i.beginner), a.addGlobalSkill("autoswap_vbt"), console.log(7);
    });
  },
  /*
  * 初始化存档
   */
  initSave() {
    const t = {
      match: {
        win: 0,
        lose: 0,
        total: 0
      },
      minChars: [],
      maxChars: [],
      isStart: !1,
      characters: {
        used: [],
        remain: [],
        all: []
      },
      hurdles: {
        num: 0,
        list: []
      },
      buff: [],
      hiring: [],
      isRound: !1
    };
    return w.saveConfig("vbtSave", t), t;
  },
  /**
   * 获取存档。
   *
   * @param {String} [key] - 存档的键，可以是 'match', 'minChars', 'maxChars', 'isStart', 'characters', 'layer', 'buff' 中的一个。
   * @returns {Object} - 返回对应的存档对象，如果 key 为空，则返回整个存档对象。
   */
  getSave(t) {
    w.config("vbtSave") || this.initSave();
    const e = w.config("vbtSave");
    return t ? e[t] : e;
  },
  /*
  * 删除存档
   */
  deleteSave() {
    w.saveConfig("vbtSave", void 0), a.reload();
  },
  /*
     * 更新存档
      */
  updateSave() {
    w.saveConfig("vbtSave", w.config("vbtSave"));
  },
  getCharacterList(t = 30) {
    let e = [];
    const i = w.config("vbtDLC") || !1;
    for (const r in m.character)
      m.character[r].isMinskin || m.character[r].isBoss || m.character[r].isHiddenBoss || m.character[r].isAiForbidden || (m.config.forbidboss || []).includes(r) || m.filter.characterDisabled(r) || i && !(window.whichWaySave?.allCharacters ?? []).includes(r) || e.push(r);
    return e.randomSort(), e = e.slice(0, t), e;
  },
  startGame() {
    let t = document.querySelector(".modeInfoContainer"), e = document.querySelector(".chooseCharactersContainer");
    if (!e) {
      const r = document.querySelector(".container");
      e = f.create.div(".chooseCharactersContainer", r);
    }
    t?.replaceChildren(), e.replaceChildren(), y.createHurdles(), B.createShowContainer();
    let i = y.getSave();
    i.hiring.addArray(i.characters.all), y.updateSave();
  },
  getHurdles() {
    let t = y.getSave();
    if (w.config("vbtDLC")) {
      let e = t.hurdles.num || 0, i = [], r = (a.dataVbt.dataHurdles.names || []).slice(), n = [];
      const s = t.hurdles.dlc, o = y.getDataHurdles(!0);
      let l = y.getDataHurdles();
      if (!i.length && t.hurdles.dlc) {
        for (let u = 0; u < s.length; u++) {
          let h = o[s[u]];
          h && (r[u] = h.name, i.push(h.chars), n.push(h.effect));
        }
        i.push([l[0][6][0].randomGet()]);
      }
      return s && n.push(l[1][6]), {
        num: e,
        list: i,
        buff: n,
        names: r
      };
    } else
      return {
        num: t.hurdles.num,
        list: t.hurdles.list,
        buff: y.getDataHurdles(w.config("vbtDLC") || !1)[1]
      };
  },
  getGainBuff(t) {
    let e = y.getSave(), i = y.getDataGainBuff(t), r = {};
    for (let n in i.effect)
      e.buff.includes(n) && (r[n] = i.effect[n]);
    return {
      name: e.buff,
      buff: r
    };
  },
  getNewBuff(t = 1) {
    let e = y.getSave(), i = y.getDataGainBuff(), r = [];
    for (let n of i.name)
      e.buff.includes(n) || r.push(n);
    return r.randomGets(t);
  },
  createHurdles() {
    let t = [];
    if (y.getHurdles().list.length) return y.getHurdles();
    if (w.config("vbtDLC")) {
      let e = y.getDataHurdles(!0), i = Object.keys(e).randomGets(6), r = y.getSave();
      r.hurdles.dlc = i;
    } else {
      let e = y.getDataHurdles()[0];
      for (let r of e)
        t.push([...r[0].randomGets(r[1])]);
      let i = y.getSave();
      i.hurdles.list = t;
    }
    return y.updateSave(), y.getHurdles();
  },
  startRound(t) {
    d.over = !1;
    let e = y.getSave();
    e.isRound = !0, e.hurdles.num++, y.updateSave();
    const i = b.getUI();
    i && (i.style.display = "none"), a.resume2(), a.vbtUT.initGames(t), setTimeout(() => {
      d.event.start(), console.log("startRound");
    }, 100);
  },
  endRound() {
    const t = b.getUI();
    t && (t.style.display = ""), delete d.vbtNum;
    let e = y.getSave();
    e.isRound = !1, d.gainedBuff_Rosetta && delete d.gainedBuff_Rosetta, y.updateSave(), B.createShowContainer();
  },
  endSave() {
    let t = y.getSave();
    t.isStart = !1, t.isRound = !1, t.characters = {
      used: [],
      remain: [],
      all: []
    }, t.hurdles = {
      num: 0,
      list: []
    }, t.buff = [], y.updateSave();
  }
}, B = {
  createStart() {
    y.updateSave();
    const t = y.getSave();
    let e = f.create.div(".BG-Rosetta");
    document.body.appendChild(e), Y(e, 200);
    let i = f.create.div(".container", e);
    t.isStart || this.createChooseCharactersContainer(i), b.createSystem(i);
    let r = f.create.div(".modeInfoContainer", i);
    f.create.div(".vbtLogo", r);
    let n = f.create.div(".vbtAchieveContainer", r), s = f.create.div(".infoBox", n), o = f.create.div(".PRTSBox", s), l = f.create.div(".img", o), u = document.createElement("img");
    u.src = m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/prts.png", u.classList.add("limitImageRosetta"), l.appendChild(u);
    let h = f.create.div(".text", o);
    h.innerHTML = "PRTS已上线";
    let { match: p, minChars: g, maxChars: v, hiring: k } = t, S = [
      "当您击败至少一次迷迭香后，即可开启“过载训练”模式，开启此模式后，您将无法使用“自由选将”和“换将”，同时，所有敌方的攻击欲望将会大幅度提升，当然，这也使得敌方互相增援的难度提高了。",
      "根据干员人数的不同，我方也会获得不同的增益",
      "您加载了扩展【驶舰之向】，已解锁拓展内容！",
      `您在PRTS中与迷迭香小队训练${p.total}次，其中击败了迷迭香小队${p.win}次，被迷迭香小队击败了${p.lose}次`,
      v.length ? `您最少使用了${g.length}名干员(${g.map((x) => c.translation(x)).join("、")})完成本次训练，最多使用了${v.length}名干员(${v.map((x) => c.translation(x)).join("、")})完成本次训练` : void 0,
      k.length ? `您带领了${k.length}名干员参加了本次训练` : "您没有带领干员参加过本次训练"
    ];
    for (let x of S) {
      if (!x) continue;
      const L = document.createElement("p");
      L.innerHTML = x, L.style.fontFamily = "yuanli", s.appendChild(L);
    }
    let C = b.createGeneralContainer("dlcContainer", r), z = f.create.div(".img", C), _ = document.createElement("img");
    _.src = m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/ldd.png", b.limitImg(_), z.appendChild(_);
    let I = f.create.div(".textBox", C);
    I.innerHTML = "内容拓展";
    let H = b.createInteractiveButton(C, (x) => {
      x ? w.saveConfig("vbtDLC", !0) : w.saveConfig("vbtDLC", !1);
      const L = document.querySelector(".chooseCharactersContainer");
      L?.replaceChildren(), L && B.createChooseCharactersContainer(L);
    }, (x) => {
      x.checked = w.config("vbtDLC") || !1;
    }, {
      right: "5%",
      top: "20%",
      position: "absolute"
    });
    T.dlcButton = H, t.isStart && (_.src = m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/locked.png", H && (H.style.display = "none"), I.style.color = "red");
    let E = b.createGeneralContainer("difficultyContainer", r), F = f.create.div(".img", E), D = document.createElement("img");
    D.src = m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/difficulty.png", b.limitImg(D), F.appendChild(D);
    let Z = f.create.div(".textBox", E);
    Z.innerHTML = t.match.win < 1 ? "请至少击败一次迷迭香！" : "过载训练";
    let R = b.createInteractiveButton(E, (x) => {
      x ? w.saveConfig("vbtDif", !0) : w.saveConfig("vbtDif", !1);
    }, (x) => {
      x.checked = t.match.win < 1 ? !1 : w.config("vbtDif") || !1;
    }, {
      right: "5%",
      top: "20%",
      position: "absolute"
    });
    T.difButton = R, (t.match.win < 1 || t.isStart) && (R && (R.style.display = "none"), Z.style.color = "red", D.src = m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/image/logo/locked.png");
    let A = b.createGeneralContainer("startBox", r);
    A.innerHTML = t.isStart ? "继续模拟" : "开始模拟", A.onclick = (x) => {
      let L = y.getSave();
      if (L.characters.all.length == 0) {
        M.showToast("请先选择干员！");
        return;
      }
      L.match.total++, L.isStart = !0, y.updateSave();
      let N = document.querySelector(".chooseCharactersContainer");
      N ? N.classList.remove("chooseCharactersContainer-display") : f.create.div(".chooseCharactersContainer", i), y.startGame();
    }, b.addHover(A);
  },
  createChooseCharactersContainer(t) {
    let e = document.querySelector(".chooseCharactersContainer") ? document.querySelector(".chooseCharactersContainer") : f.create.div(".chooseCharactersContainer", t);
    e.classList.add("chooseCharactersContainer-display");
    let i = f.create.div(".charContainer", e), r = f.create.div(".textBox", i);
    r.innerHTML = "请选择参战干员(0/15)", T.selectedChar.div = r, f.create.div(".chars", i), B.addChars(y.getCharacterList());
    let n = f.create.div(".buttons", i), s = b.createButton("确认", () => {
      if (a.dataVbt.freeSelect && w.config("vbtDif") && w.config("vbtDif") === !0) {
        M.showToast("过载训练模式下禁止使用“自由选将”！");
        return;
      }
      let u = document.querySelectorAll(".highlightBorderRosetta");
      if (u.length !== 15) return;
      let h = [];
      u.forEach((v) => {
        h.push(v.id);
      });
      let p = y.getSave();
      p.characters.all = [], p.characters.all.push(...h), y.updateSave(), a.dataVbt.difButton && (a.dataVbt.difButton.style.display = "none"), a.dataVbt.dlcButton && (a.dataVbt.dlcButton.style.display = "none"), document.querySelector(".container").removeChild(e);
    }, () => document.querySelectorAll(".highlightBorderRosetta").length === 15);
    n.appendChild(s), b.createButton("随机选将", () => {
      if (a.dataVbt.freeSelect !== !0) {
        let u = y.getSave(), h = y.getCharacterList(15);
        u.characters.all = [], u.characters.all.push(...h), y.updateSave(), a.dataVbt.difButton && (a.dataVbt.difButton.style.display = "none"), a.dataVbt.dlcButton && (a.dataVbt.dlcButton.style.display = "none"), document.querySelector(".container").removeChild(e);
      }
    }, () => a.dataVbt.freeSelect !== !0, n);
    let o = b.createButton("换将", () => {
      let u = y.getSave();
      w.config("vbtDif") && w.config("vbtDif") === !0 && u.match.win > 0 ? M.showToast("换将已被禁止！") : a.dataVbt.freeSelect !== !0 && (B.addChars(y.getCharacterList()), a.dataVbt.selectedChar.div.innerHTML = "请选择参战干员(0/15)", a.dataVbt.selectedChar.num = 0);
    }, () => {
      let u = y.getSave();
      return w.config("vbtDif") && w.config("vbtDif") === !0 && u.match.win > 0 ? !1 : a.dataVbt.freeSelect !== !0;
    });
    n.appendChild(o);
    let l = b.createButton("自由选将", (u) => {
      let h = y.getSave();
      if (w.config("vbtDif") && w.config("vbtDif") === !0 && h.match.win > 0)
        M.showToast("自由选将已被禁止！");
      else {
        let p = B.freeChoose();
        u.currentTarget.classList[p ? "add" : "remove"]("chosenRosetta"), a.dataVbt.freeSelect = !0, a.dataVbt.selectedChar.div.innerHTML = "请选择参战干员(0/15)", a.dataVbt.selectedChar.num = 0;
      }
    }, () => {
      let u = y.getSave();
      return !(w.config("vbtDif") && w.config("vbtDif") === !0 && u.match.win > 0);
    });
    return n.appendChild(l), e;
  },
  freeChoose() {
    let t = document.querySelector(".chars"), e = t.children;
    if (d.RosettaVbt)
      return t.replaceChildren(), B.addChars(d.RosettaVbt), delete d.RosettaVbt, !1;
    {
      d.RosettaVbt = [], Array.from(e).forEach((r) => {
        d.RosettaVbt.push(r.id);
      });
      let i = T.freeChooseDialog;
      if (i)
        i.querySelectorAll(".highlightBorderRosetta").forEach((r) => r.classList.remove("highlightBorderRosetta"));
      else {
        i = f.create.characterDialog(), i.classList.add("RosettaCharactersDialogStyle"), T.freeChooseDialog = i, b.deferCharacterImages(i, "600px");
        let r = i.querySelector(".buttons");
        Array.from(r.children).forEach((n) => {
          n.onclick = (s) => {
            let o = s.currentTarget;
            o.id = o.link, !(document.querySelectorAll(".highlightBorderRosetta").length > 14 && !o.classList.contains("highlightBorderRosetta")) && (o.classList.contains("highlightBorderRosetta") ? (o.classList.remove("highlightBorderRosetta"), a.dataVbt.selectedChar.num--) : (o.classList.add("highlightBorderRosetta"), a.dataVbt.selectedChar.num++), a.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(${a.dataVbt.selectedChar.num}/15)`);
          };
        });
      }
      return t.replaceChildren(i), !0;
    }
  },
  addChars(t, e) {
    e || (e = document.querySelector(".chars")), e.replaceChildren();
    for (let i of t) {
      let r = f.create.buttonPresets.character(i, "player");
      r.id = i, e.appendChild(r), r.onclick = (n) => {
        let s = n.currentTarget;
        document.querySelectorAll(".highlightBorderRosetta").length > 14 && !s.classList.contains("highlightBorderRosetta") || (s.classList.contains("highlightBorderRosetta") ? (s.classList.remove("highlightBorderRosetta"), a.dataVbt.selectedChar.num--) : (s.classList.add("highlightBorderRosetta"), a.dataVbt.selectedChar.num++), a.dataVbt.selectedChar.div.innerHTML = `请选择参战干员(${a.dataVbt.selectedChar.num}/15)`);
      };
    }
    b.deferCharacterImages(e);
  },
  createShowContainer() {
    let { all: t, remain: e, used: i } = y.getSave().characters, r = document.querySelector(".chooseCharactersContainer");
    r && r.replaceChildren();
    let n = b.createGeneralContainer("usedContainer", r), s = f.create.div(".titleBox", n);
    s.innerHTML = "已使用干员";
    let o = f.create.div(".chars", n), l = b.createGeneralContainer("remainContainer", r), u = f.create.div(".titleBox", l);
    u.innerHTML = "请选择下一关上场的干员";
    let h = f.create.div(".chars", l);
    for (let C of t) {
      let z = f.create.buttonPresets.character(C, "player");
      if (i.includes(C)) {
        o.appendChild(z);
        continue;
      } else h.appendChild(z);
      z.onclick = (_) => {
        let I = _.currentTarget;
        document.querySelectorAll(".highlightBorderRosetta").length > 2 && !I.classList.contains("highlightBorderRosetta") || (I.classList.contains("highlightBorderRosetta") ? I.classList.remove("highlightBorderRosetta") : I.classList.add("highlightBorderRosetta"));
      };
    }
    b.deferCharacterImages(n), b.deferCharacterImages(l);
    let p = f.create.div(".buttons", l);
    b.createButton("开始作战", () => {
      let C = document.querySelectorAll(".highlightBorderRosetta");
      if (C.length === 0) {
        M.showToast("请先选择下一关上场的干员！");
        return;
      }
      if (C.length > 3) {
        M.showToast("最多只能选择 3 名干员上场！");
        return;
      }
      let z = [];
      C.forEach((H) => {
        z.push(H.link);
      });
      let _ = y.getSave();
      _.characters.remain.removeArray(z), _.characters.used.addArray(z), y.updateSave();
      let I = {
        nums: z.length + y.getHurdles().list[d.vbtNum].length,
        friend: z,
        enemy: y.getHurdles().list[d.vbtNum].slice()
      };
      y.startRound(I);
    }, () => {
      let C = document.querySelectorAll(".highlightBorderRosetta");
      return C.length !== 0 && C.length < 4;
    }, p);
    let g = document.querySelector(".modeInfoContainer");
    g && g.replaceChildren();
    let v = b.createGeneralContainer("showHurdleContainer", g), k = f.create.div(".titleBox", v);
    k.innerHTML = "战场侦查", B.createEmeryInfo(v);
    let S = f.create.div(".buttons", v);
    b.createButton("上一关", () => {
      d.vbtNum > 0 && (d.vbtNum--, B.createEmeryInfo(v));
    }, () => d.vbtNum > 0, S), b.createButton("返回当前关卡", () => {
      d.vbtNum !== y.getHurdles().num && (d.vbtNum = y.getHurdles().num, B.createEmeryInfo(v));
    }, () => d.vbtNum !== y.getHurdles().num, S), b.createButton("下一关", () => {
      d.vbtNum < y.getDataHurdles()[0].length - 1 && (d.vbtNum++, B.createEmeryInfo(v));
    }, () => d.vbtNum < y.getDataHurdles()[0].length - 1, S), setTimeout(() => {
      B.createEmeryInfo(v), console.log("createEmeryInfo");
    }, 20);
  },
  createEmeryInfo(t) {
    let e = document.querySelector(".charsContainer");
    e ? (e.replaceChildren(), t.appendChild(e)) : e = f.create.div(".charsContainer", t || void 0);
    let i = f.create.div(".titleBox", e);
    const r = y.getHurdles();
    let { list: n, num: s } = r;
    d.vbtNum || (d.vbtNum = s);
    let o = r.names?.[d.vbtNum] ?? T.dataHurdles.names[d.vbtNum];
    i.innerHTML = o || `第${d.vbtNum + 1}关`;
    let l = f.create.div(".chars", e);
    for (let C of n[d.vbtNum]) {
      let z = f.create.buttonPresets.character(C, "player");
      l.appendChild(z);
    }
    b.deferCharacterImages(l);
    let u = f.create.div(".titleBox", e);
    u.innerHTML = "敌军额外物资";
    let h = f.create.div(".infoBox", e), p = y.getHurdles().buff, g = p[d.vbtNum] ? p[d.vbtNum].intro : "侦查无人机没有发现额外物资";
    Array.isArray(g) || (g = [g]);
    for (let C of g) {
      let z = document.createElement("p");
      z.innerHTML = "·" + C, h.appendChild(z);
    }
    let v = f.create.div(".titleBox", e);
    v.innerHTML = "我军物资";
    let k = f.create.div(".infoBox", e), S = y.getGainBuff(!0).buff;
    for (let C in S) {
      let z = document.createElement("p");
      z.innerHTML = "·" + S[C].intro, k.appendChild(z);
    }
    return e;
  }
}, G = {
  midiexiangRosetta: ["female", "shen", 8, ["lichangRosetta", "tousheRosetta", "liushiRosetta", "zuduanRosetta", "benghuiRosetta"], ["forbidai"]],
  spmidiexiangRosetta: ["female", "shen", 8, ["splichangRosetta", "tousheRosetta", "liushiRosetta", "zuduanRosetta", "benghuiRosetta"], ["forbidai"]]
};
for (const t in G) {
  const e = V.characterPortraitExt[t] ? V.getCharacterPortraitPath(t) : `${V.extDir}mode/VectorBreakthrough/image/character/${t}.jpg`;
  G[t][4].push(`img:${e}`);
}
const q = G, P = {
  //虚实之握 迷迭香
  splichangRosetta: {
    audio: "lichangRosetta",
    forced: !0,
    trigger: {
      player: ["loseAfter", "changeHp", "gainMaxHpAfter", "loseMaxHpAfter"],
      global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"]
    },
    filter: function(t, e) {
      return t.getl && !t.getl(e) ? !1 : e.countCards("h") < 4;
    },
    async content(t, e, i) {
      await i.drawTo(4);
    }
  },
  lichangRosetta: {
    audio: 2,
    forced: !0,
    trigger: {
      global: "roundStart",
      target: "useCardToTargeted"
    },
    filter(t, e) {
      return t.name === "useCardToTargeted" ? t.card && t.card.name === "sha" && !t.card.nature && e.getCards("h").length > 0 : e.getCards("e").length > 0;
    },
    async content(t, e, i) {
      e.name === "useCardToTargeted" ? e.getParent().excluded.add(i) : i.changeHujia();
    }
  },
  tousheRosetta: {
    audio: 2,
    usable: 1,
    enable: "phaseUse",
    filter: function(t, e) {
      return e.getCards("h").length > 0;
    },
    filterTarget: function(t, e, i) {
      return i != e;
    },
    filterCard: !0,
    discard: !1,
    lose: !1,
    delay: 0,
    check(t) {
      let e = c.value(t);
      return c.color(t) == "black" && (e += 2), a.hasPlayer((i) => c.attitude2(i) < 0) && (e += 0.5), 6 - e;
    },
    async content(t, e, i) {
      let r = t.cards, n = t.target;
      await i.give(r, n);
      let s = n.getCards("h", (o) => c.color(o) != c.color(r[0]));
      n.discard(s);
    },
    ai: {
      order: 13,
      result: {
        target(t, e) {
          return -c.attitude(t, e) * e.countCards("h") * 0.1;
        },
        player: 1
      }
    }
  },
  liushiRosetta: {
    audio: 2,
    forced: !0,
    trigger: {
      player: "damageEnd"
    },
    filter(t, e) {
      return a.filterPlayer((i) => i != e && i.identity !== "fan").length > 0;
    },
    async content(t, e, i) {
      let r = a.filterPlayer((n) => n != i && n.identity !== "fan");
      for (let n of r)
        n.damage(), i.line(n);
    }
  },
  zuduanRosetta: {
    audio: 2,
    forced: !0,
    trigger: {
      player: "dying"
    },
    filter(t, e) {
      return a.filterPlayer((i) => i != e && i.identity !== "fan").length > 0 && !e.storage.zuduanRosetta;
    },
    async content(t, e, i) {
      i.storage.zuduanRosetta = !0, i.recoverTo(4);
      let r = a.filterPlayer((n) => n != i && n.identity !== "fan");
      for (let n of r)
        n.damage(2), i.line(n);
    }
  },
  benghuiRosetta: {
    audio: 2,
    direct: !0,
    trigger: { player: "changeHp" },
    async content(t, e, i) {
      let r = a.filterPlayer((n) => n != i && n.identity !== "fan");
      if (!(r.length < 1))
        if (i.hp < 2) {
          if (r.every((n) => n.hasSkill("fengyin"))) return;
          i.logSkill("benghuiRosetta");
          for (let n of r.filter((s) => !s.hasSkill("fengyin")))
            n.addSkill("fengyin"), i.line(n);
        } else {
          if (r.every((n) => !n.hasSkill("fengyin"))) return;
          i.logSkill("benghuiRosetta");
          for (let n of r)
            n.removeSkill("fengyin");
        }
    }
  },
  // 其他技能
  guojueRosetta: {
    audio: !1,
    trigger: {
      player: "phaseDrawBegin2"
    },
    forced: !0,
    filter: (t) => !t.numFixed,
    async content(t, e, i) {
      e.num += 2;
    },
    mod: {
      maxHandcard: (t, e) => e + 2,
      cardUsable(t, e, i) {
        if (t.name == "sha") return i + 1;
      }
    }
  },
  usableShaRosetta: {
    audio: !1,
    forced: !0,
    charlotte: !0,
    mod: {
      cardUsable(t, e, i) {
        if (t.name == "sha") return i + 1;
      }
    }
  }
};
for (const t in P) {
  const e = P[t];
  e.audio && typeof e.audio != "string" && (e.audio = `ext:WhichWay/mode/VectorBreakthrough/audio:${e.audio}`);
}
const J = P, K = {
  //包名翻译
  Rosetta: "罗塞塔",
  //角色翻译
  midiexiangRosetta: "迷迭香",
  spmidiexiangRosetta: "虚实之握",
  //技能
  lichangRosetta: "力场",
  lichangRosetta_info: "锁定技，若你有手牌，非属性杀对你无效；若你装备区有牌，每轮开始时你获得一点护甲。",
  splichangRosetta: "力场",
  splichangRosetta_info: "锁定技，当你手牌数少于4时，你将手牌补至4张。",
  tousheRosetta: "投射",
  tousheRosetta_info: "出牌阶段限一次，你可以交给一名其他角色一张手牌，然后其弃置其手牌中所有与此牌颜色不同的牌。",
  liushiRosetta: "流失",
  liushiRosetta_info: "锁定技，当你受到伤害后，你对所有敌方角色造成一点伤害。",
  zuduanRosetta: "阻断",
  zuduanRosetta_info: "锁定技，当你首次进入濒死状态时，你将体力恢复至4，然后对所有敌方角色造成2点伤害。",
  benghuiRosetta: "崩毁",
  benghuiRosetta_info: "锁定技，当你体力值小于2时，你令所有敌方角色非锁定技失效。",
  guojueRosetta: "果决",
  guojueRosetta_info: "锁定技，你的手牌上限、额定摸牌数和使用【杀】的次数+2。"
}, re = {
  //旧版是 3 段 Step Content（CSS 注入 / 建启动页 / 暂停游戏），三者都是同步调用、
  //没有需要等待的子事件，因此合并为单个 Async Content。
  async start() {
    const t = ["common", "font", "vbt"];
    for (const i of t)
      m.init.css(m.assetURL + "extension/WhichWay/mode/VectorBreakthrough/css", i);
    for (const i in a.characterVBT)
      m.character[i] = c.convertedCharacter(a.characterVBT[i]);
    const e = a.vbtUT.getSave();
    e.isRound === !0 && (a.vbtUT.endSave(), e.match.lose++), e.isStart === !1 && ((e.characters.all.length > 0 || e.hurdles.num < 1) && (e.characters = {
      used: [],
      remain: [],
      all: []
    }), e.hurdles.num < 1 && (e.hurdles = {
      num: 0,
      list: []
    })), a.vbtUT.updateSave(), a.vbtUI.createStart(), d.paused2 === !1 && a.pause2();
  },
  element: {
    player: {
      insightInto: function(t) {
        var e = a.createEvent("stratagemInsight");
        return e.player = this, e.target = t, e.setContent("stratagemInsight"), e;
      },
      addExpose: function(t) {
        if (!(!a.zhu || !a.zhu.isZhu || !a.zhu.identityShown))
          return typeof this.ai.shown == "number" && !this.identityShown && this.ai.shown < 1 && (this.ai.shown += t, this.ai.shown > 0.95 && (this.ai.shown = 0.95)), this;
      },
      $dieAfter: function() {
        if (!d.video) {
          if (!this.node.dieidentity) {
            var t;
            this.special_identity ? t = c.translation(this.special_identity) : t = c.translation(this.identity + "2");
            var e = f.create.div(".damage.dieidentity", t, this);
            t == "野心家" && (e.style.fontSize = "40px"), f.refresh(e), e.style.opacity = 1, this.node.dieidentity = e;
          }
          var i = this.style.transform;
          i ? i.indexOf("rotateY") != -1 ? this.node.dieidentity.style.transform = "rotateY(180deg)" : i.indexOf("rotateX") != -1 ? this.node.dieidentity.style.transform = "rotateX(180deg)" : this.node.dieidentity.style.transform = "" : this.node.dieidentity.style.transform = "";
        }
      },
      dieAfter2: function(t) {
        this.identity == "fan" && t ? (t.draw(3), t.recover()) : (this.identity == "zhong" || this.identity == "zhu") && t && t.draw(2);
      },
      dieAfter: function(t) {
        if (this.identityShown || a.broadcastAll(
          function(s, o, l) {
            s.setIdentity(s.identity), s.identityShown = !0, s.node.identity.classList.remove("guessing"), o ? (s.node.identity.firstChild.innerHTML = c.translation(o + "_bg"), a.log(s, "的身份是", "#g" + c.translation(o))) : a.log(s, "的身份是", "#g" + c.translation(l + "2"));
          },
          this,
          this.special_identity,
          this.identity
        ), this.special_identity && a.broadcastAll(
          function(s, o) {
            s.removeSkill(o);
          },
          a.zhu,
          this.special_identity
        ), a.checkResult(), d.mode == "purple") {
          var e = [], i = [];
          a.countPlayer(function(s) {
            var o = s.identity.slice(1);
            o != "Zhu" && (s.identity.indexOf("r") == 0 ? e.push(s) : i.push(s));
          }), e.length <= 1 && i.length <= 1 && a.broadcastAll(a.showIdentity);
          return;
        }
        if (a.zhu && a.zhu.isZhu && (c.population("zhong") + c.population("nei") == 0 || c.population("zhong") + c.population("fan") == 0) && c.population("commoner") == 0 && a.broadcastAll(function() {
          a.showIdentity && a.showIdentity(), a.zhu && a.zhu.isAlive() && c.population("nei") == 1 && c.config("nei_fullscreenpop") && a.me.$fullscreenpop('<span style="font-family:xinwei"><span data-nature="fire">主公</span><span data-nature="soil"> vs </span><span data-nature="thunder">内奸</span></span>', null, null, !1);
        }), a.zhu && a.zhu.storage.enhance_zhu && c.population("fan") < 3 && (a.zhu.removeSkill(a.zhu.storage.enhance_zhu), delete a.zhu.storage.enhance_zhu), this == a.zhong && (a.broadcastAll(function(s) {
          a.zhu = s, a.zhu.identityShown = !0, a.zhu.ai.shown = 1, a.zhu.setIdentity(), a.zhu.isZhu = !0;
          var o = s.getStockSkills(!0, !0).filter((u) => {
            if (s.hasSkill(u)) return !1;
            var h = c.info(u);
            return h && h.zhuSkill;
          });
          if (o.length && s.addSkills(o), a.zhu.node.identity.classList.remove("guessing"), m.config.animation && !m.config.low_performance && a.zhu.$legend(), delete a.zhong, d.clickingidentity && d.clickingidentity[0] == a.zhu) {
            for (var l = 0; l < d.clickingidentity[1].length; l++)
              d.clickingidentity[1][l].delete(), d.clickingidentity[1][l].style.transform = "";
            delete d.clickingidentity;
          }
        }, a.zhu), a.delay(2), a.zhu.playerfocus(1e3)), !d.over) {
          var r;
          if (c.population("fan") + c.population("nei") == 1) {
            for (var n = 0; n < a.players.length; n++)
              if (a.players[n].identity == "fan" || a.players[n].identity == "nei") {
                r = a.players[n];
                break;
              }
          } else c.population("zhong") + c.population("mingzhong") + c.population("nei") == 0 && (r = a.zhu);
          r && r.showGiveup();
        }
      },
      logAi: function(t, e) {
        if (!(this.ai.shown == 1 || this.isMad())) {
          var i = c.mode() == "identity" && d.mode == "stratagem";
          if (!(i && (!a.zhu || !a.zhu.isZhu || !a.zhu.identityShown))) {
            if (typeof t == "number")
              this.ai.shown += t;
            else {
              var l = 0, u, h, r = c.info(e);
              if (r.ai && r.ai.expose)
                if (d.event.name == "_wuxie" && e.name == "wuxie") {
                  const S = d.event._info_map;
                  S && this != S.target && S.player && S.player.ai.shown && (this.ai.shown += 0.2);
                } else
                  this.ai.shown += r.ai.expose;
              if (t.length > 0)
                for (var n = 0; n < t.length; n++) {
                  h = Math.abs(t[n].ai.shown), h < 0.2 || t[n].identity == "nei" ? u = 0 : h < 0.4 ? u = 0.5 : h < 0.6 ? u = 0.8 : u = 1;
                  var s = c.effect(t[n], e, this);
                  l += s * u, s == 0 && h == 0 && ["zhong", "rZhong", "bZhong"].includes(this.identity) && t[n] != this && (l += 0.1);
                }
              l > 0 ? (l < 1 ? u = 0.5 : u = 1, t.length == 1 && t[0] == this || (t.length == 1 ? this.ai.shown += 0.2 * u : this.ai.shown += 0.1 * u)) : l < 0 && this == a.me && ["nei", "commoner", "rYe", "bYe"].includes(a.me.identity) && (t.length == 1 && t[0] == this || (t.length == 1 ? this.ai.shown -= 0.2 : this.ai.shown -= 0.1));
            }
            if (!i && this != a.me && (this.ai.shown *= 2), this.ai.shown > 0.95 && (this.ai.shown = 0.95), this.ai.shown < -0.5 && (this.ai.shown = -0.5), d.mode != "purple" && !i) {
              var o = !d.connectMode && this != a.me && c.config("auto_mark_identity") && this.ai.identity_mark != "finished";
              if (o && d.clickingidentity && d.clickingidentity[0] == this) {
                for (var n = 0; n < d.clickingidentity[1].length; n++)
                  d.clickingidentity[1][n].delete(), d.clickingidentity[1][n].style.transform = "";
                delete d.clickingidentity;
              }
              Array.isArray(t) || (t = []);
              var l = 0, u, h, p = a.zhu;
              if (d.mode == "zhong" && !a.zhu.isZhu && (p = a.zhong), t.length == 1 && t[0] == this)
                l = 0;
              else if (this.identity != "nei" && this.identity != "commoner")
                this.ai.shown > 0 && (this.identity == "fan" ? l = -1 : l = 1);
              else if (t.length > 0)
                for (var n = 0; n < t.length; n++)
                  h = Math.abs(t[n].ai.shown), h < 0.2 || t[n].identity == "nei" ? u = 0 : h < 0.4 ? u = 0.5 : h < 0.6 ? u = 0.8 : u = 1, l += c.effect(t[n], e, this, p) * u;
              this.identity == "nei" || this.identity == "commoner" ? l > 0 ? this.ai.identity_mark == "fan" ? (o && this.setIdentity(), this.ai.identity_mark = "finished") : (o && this.setIdentity("zhong"), this.ai.identity_mark = "zhong") : l < 0 && c.population("fan") > 0 && (this.ai.identity_mark == "zhong" ? (o && this.setIdentity(), this.ai.identity_mark = "finished") : (o && this.setIdentity("fan"), this.ai.identity_mark = "fan")) : o && (l > 0 && this.identity != "fan" ? (this.setIdentity("zhong"), this.ai.identity_mark = "finished") : l < 0 && this.identity == "fan" && (this.setIdentity("fan"), this.ai.identity_mark = "finished"));
            }
          }
        }
      },
      showIdentity: function() {
        if (this.node.identity.classList.remove("guessing"), this.identityShown = !0, this.ai.shown = 1, this.setIdentity(), this.special_identity && (this.node.identity.firstChild.innerHTML = c.translation(this.special_identity + "_bg")), this.identity == "zhu" ? this.isZhu = !0 : delete this.isZhu, d.clickingidentity) {
          for (var t = 0; t < d.clickingidentity[1].length; t++)
            d.clickingidentity[1][t].delete(), d.clickingidentity[1][t].style.transform = "";
          delete d.clickingidentity;
        }
      }
    },
    //旧版是 Step Content；这三个函数必须保留“每段结束后等待事件队列”的语义（弹窗选择 / 计时器），
    //按 docs/step-to-async-guide.md 迁移为 Array Content（数组内每项都是 async 函数）。
    content: {
      stratagemInsight: [
        async (t, e, i) => {
          const { target: r } = t;
          a.log(i, "洞察了", r, "与其的阵营关系");
        },
        async (t, e, i) => {
          const { target: r } = t, n = i.storage;
          n.zhibi || (n.zhibi = []);
          const s = n.zhibi;
          s.includes(r) || s.push(r);
          const o = t.insightResult = c.insightResult(i, r);
          t.videoId = m.status.videoId++;
          const l = (u, h, p) => {
            const g = u.classList;
            g.contains("flash-animation-iteration-count-infinite") ? u.nonStratagemInsightFlashing = !0 : g.add("flash-animation-iteration-count-infinite");
            const k = c.translation(`${h}2`);
            u.prompt(k, h);
            const S = f.create.dialog(`${c.translation(u)}是${k}<br>`, "forcebutton");
            f.create.spinningIdentityCard(h, S);
            const C = f.create.control("ok", () => {
              S.close(), C.close(), d.imchoosing = !1, d.event._result = {
                bool: !0
              }, a.resume();
            });
            S.videoId = p, a.pause(), a.countChoose();
          };
          a.broadcastAll(
            (u, h, p) => {
              u != a.me && (f.create.dialog(`${c.translation(u)}正在洞察${c.translation(h)}的阵营...<br>`).videoId = p);
            },
            i,
            r,
            t.videoId
          ), t.isMine() ? l(r, o, t.videoId) : t.isOnline() && (i.send(l, r, o, t.videoId), i.wait(), a.pause());
        },
        async (t, e, i) => {
          const { target: r } = t;
          a.broadcastAll("closeDialog", t.videoId), !d.connectMode && c.config("auto_mark_identity") && !r.node.identity.firstChild.innerHTML.length && a.broadcastAll(
            (s, o, l) => {
              s.isUnderControl(!0) && o.setIdentity(l);
            },
            i,
            r,
            t.insightResult
          );
          const n = (s) => {
            if (s.unprompt(), s.nonStratagemInsightFlashing) {
              delete s.nonStratagemInsightFlashing;
              return;
            }
            const o = s.classList;
            o.contains("flash-animation-iteration-count-infinite") && o.remove("flash-animation-iteration-count-infinite");
          };
          t.isMine() ? n(r) : t.isOnline() && i.send(n, r);
        }
      ],
      stratagemCamouflage: [
        async (t) => {
          const e = t.targets = a.players.filter((r) => r.identity == "fan" && !r.ai.stratagemCamouflage).randomGets(Math.max(Math.round(c.population() / 6), 1));
          e.forEach((r) => r.ai.stratagemCamouflage = !0);
          const i = a.me;
          if (t.players.includes(i) && i.identity == "nei") {
            t.videoId = m.status.videoId++;
            const r = c.translation("fan2"), n = f.create.dialog(`${c.translation(e)}是${r}<br>`, "forcebutton");
            f.create.spinningIdentityCard("fan", n), n.videoId = t.videoId, e.forEach((s) => {
              const o = s.classList;
              o.contains("flash-animation-iteration-count-infinite") ? s.nonCamouflageFlashing = !0 : o.add("flash-animation-iteration-count-infinite"), s.prompt(r, "fan");
            }), i.chooseControl("ok").set("dialog", n);
          }
          a.filterPlayer((r) => {
            if (r.identity != "nei") return;
            const n = r.storage;
            n.zhibi || (n.zhibi = []), n.zhibi.addArray(e);
          });
        },
        async (t) => {
          const { targets: e } = t;
          e.forEach((i) => {
            if (a.me.identity == "nei" && c.config("nei_auto_mark_camouflage") && i.setIdentity(), i.unprompt(), i.nonCamouflageFlashing) {
              delete i.nonCamouflageFlashing;
              return;
            }
            const r = i.classList;
            r.contains("flash-animation-iteration-count-infinite") && r.remove("flash-animation-iteration-count-infinite");
          });
        }
      ],
      stratagemCamouflageOL: [
        async (t) => {
          const e = (s, o, l) => {
            const u = a.me;
            if (u.identity == "nei") {
              const h = u.storage;
              h.zhibi || (h.zhibi = []), h.zhibi.addArray(s);
              const p = c.translation("fan2"), g = f.create.dialog(`${c.translation(s)}是${p}<br>`, "forcebutton");
              f.create.spinningIdentityCard("fan", g), g.videoId = o, s.forEach((v) => {
                const k = v.classList;
                k.contains("flash-animation-iteration-count-infinite") ? v.nonCamouflageFlashing = !0 : k.add("flash-animation-iteration-count-infinite"), v.prompt(p, "fan");
              }), u.chooseControl("ok").set("dialog", g);
            } else f.create.dialog("请等待内奸身份确认...").videoId = o;
            l && a.resume();
          }, i = t.targets = a.players.filter((s) => s.identity == "fan" && !s.ai.stratagemCamouflage).randomGets(Math.max(Math.round(c.population() / 6), 1));
          i.forEach((s) => s.ai.stratagemCamouflage = !0), t.videoId = m.status.videoId++;
          let r = 1e4;
          m.configOL && m.configOL.choose_timeout && (r = parseInt(m.configOL.choose_timeout) * 1e3);
          const n = t.aiTargets = [];
          t.players.forEach((s) => {
            if (s.showTimer(r), s.isOnline()) {
              s.send(e, i, t.videoId, !0), s.identity == "nei" && (s.wait(), t.withOL = !0);
              return;
            }
            const o = a.me;
            if (s == o) {
              t.withMe = !0, e(i, t.videoId), o.identity == "nei" ? o.wait() : t._result = {
                bool: !0,
                _noHidingTimer: !0
              };
              return;
            }
            s.identity == "nei" && n.push(s);
          }), n.length && (n.randomSort(), new Promise((s) => setTimeout(s, Math.ceil(3e3 + 5e3 * Math.random()))).then(() => {
            const s = setInterval(() => {
              n.shift(), !n.length && (clearInterval(s), t.withAI && a.resume());
            }, Math.ceil(500 + 500 * Math.random()));
          }));
        },
        async (t, e, i, r) => {
          t.withMe && a.me.unwait(r);
        },
        async (t) => {
          t.withOL && !t.resultOL && a.pause();
        },
        async (t) => {
          t.aiTargets.length && (t.withAI = !0, a.pause());
        },
        async (t) => {
          a.broadcastAll("closeDialog", t.videoId), t.players.forEach((i) => i.hideTimer());
          const e = (i) => i.forEach((r) => {
            if (r.unprompt(), r.nonCamouflageFlashing) {
              delete r.nonCamouflageFlashing;
              return;
            }
            const n = r.classList;
            n.contains("flash-animation-iteration-count-infinite") && n.remove("flash-animation-iteration-count-infinite");
          });
          t.players.forEach((i) => {
            if (i.isOnline()) {
              i.send(e, t.targets);
              return;
            }
            const r = a.me;
            i == r && r.identity == "nei" && e(t.targets);
          });
        }
      ]
    }
  },
  get: {
    rawAttitude: function(t, e) {
      var i = 0, r = 0, n, s;
      if (d.ai.customAttitude)
        for (s = 0; s < d.ai.customAttitude.length; s++)
          n = d.ai.customAttitude[s](t, e), n != null && (i += n, r++);
      if (r)
        return i / r;
      if (d.mode == "purple") {
        var o = c.realAttitude(t, e);
        return t == e || e.identityShown || t.storage.zhibi && t.storage.zhibi.includes(e) || d.yeconfirm && ["rYe", "bYe"].includes(e.identity) && ["rYe", "bYe"].includes(e.identity) ? o * 1.1 : (e.ai.shown + 0.1) * o + (t.identity.slice(0, 1) == e.identity.slice(0, 1) ? 3 : -3) * (1 - e.ai.shown);
      } else if (d.mode == "stratagem") {
        var i = 0, r = 0, n, s;
        if (d.ai.customAttitude)
          for (s = 0; s < d.ai.customAttitude.length; s++)
            n = d.ai.customAttitude[s](t, e), n != null && (i += n, r++);
        if (r)
          return i / r;
        var o = c.realAttitude(t, e), l = t.storage.zhibi, u = t.storage.stratagem_expose, h = !0;
        if (e.ai.shown) return e.ai.shown * (o + (t.identity == e.identity || t.identity == "zhu" && e.identity == "zhong" || t.identity == "zhong" && e.identity == "zhu" || t.identity == "nei" && e.identity == "zhu" && c.situation() <= 1 || e.identity == "nei" && c.situation() <= 0 && ["zhu", "zhong"].includes(t.identity) || c.situation() >= 3 && t.identity == "fan" ? 2.9 : -2.9));
        if (t == e || e.identityShown || (u && u.includes(e) || l && l.includes(e)) && !e.ai.stratagemCamouflage || t.identity == "nei" && e.ai.stratagemCamouflage) return o * 1.1;
        if (e.identity == "nei" && t.identity == "fan" && c.population("zhong") == 0 && l) {
          var p = a.dead.slice();
          for (var g of p)
            if (t.storage.zhibi.includes(g) && g.ai.stratagemCamouflage && t.storage.stratagem_expose && t.storage.stratagem_expose.includes(e))
              return -7;
          if (l.includes(e)) return 3;
        }
        if (e.identity == "fan" && t.identity == "nei" && l.includes(a.zhu) && a.players.filter((R) => R != t && !l.includes(R)).map((R) => R.identity).reduce((R, A) => (R.includes(A) || R.push(A)) && R, []).length == 1)
          return o;
        for (var v of a.dead)
          if (!(v.identity != "fan" || !v.storage.stratagem_revitalization)) {
            for (var g of v.storage.stratagem_expose)
              if (e == g)
                return o;
          }
        if (t.identity == "fan" && e.identity == "fan") {
          if (t.ai.stratagemCamouflage) {
            var k = a.zhu && a.zhu.isZhu && a.zhu.identityShown ? a.zhu : void 0;
            if (k && k.storage.stratagem_expose && k.storage.stratagem_expose.includes(e))
              return 0;
            if (l && l.includes(e)) return -7;
          }
          if (e.ai.stratagemCamouflage) {
            var k = a.zhu && a.zhu.isZhu && a.zhu.identityShown ? a.zhu : void 0;
            if (k && k.storage.stratagem_expose && k.storage.stratagem_expose.includes(e))
              return 0;
            if (l && l.includes(e)) return -7;
          }
        }
        if (t.identity != "nei" && l && l.includes(e) && !e.identityShown && h && e.ai.stratagemCamouflage || t.identity != "nei" && u && u.includes(e) && !e.identityShown) return -5;
        if (l) {
          for (var S of l)
            if (S.storage.stratagem_expose) {
              if (S.ai.stratagemCamouflage) {
                for (var C of S.storage.stratagem_expose)
                  if (l.slice().addArray(u).includes(C)) {
                    if (e == S)
                      return o;
                  } else if (e == C)
                    return Math.abs(o + 10) / 10;
              } else
                for (var C of S.storage.stratagem_expose)
                  if (!l.slice().addArray(u).includes(C) && e == C)
                    return c.rawAttitude(C, e) * Math.sign(o);
            }
        }
        return Math.max(-1, Math.min(-0.1, (-Math.min(5, e.countCards("hes") / 2 + 1) / 5 - Math.max(0, 5 - e.hp) / 4) / 2));
      }
      var z = 0;
      if (e == a.me && (z = 2 - c.difficulty()), t == e || e.identityShown || t.storage.dongcha == e || e.identityShown || t.storage.zhibi && t.storage.zhibi.includes(e))
        return c.realAttitude(t, e) + z * 1.5;
      if (t.identity == "zhong" && e.ai.shown == 0 && t.ai.tempIgnore && !t.ai.tempIgnore.includes(e)) {
        for (var s = 0; s < a.players.length; s++)
          if (a.players[s].ai.shown == 0 && a.players[s].identity == "fan")
            return -0.1 + z * 1.5;
      }
      var _ = e.ai.shown;
      if ((e.identity == "nei" || e.identity == "commoner") && e.ai.shown < 1 && (e.ai.identity_mark == "fan" || e.ai.identity_mark == "zhong"))
        _ = 0.5;
      else if (_ == 0 && e.identity != "fan" && e.identity != "zhu") {
        for (var I = !0, s = 0; s < a.players.length; s++)
          if (a.players[s].identity == "fan" && a.players[s].ai.shown == 0 && a.players[s] != t) {
            I = !1;
            break;
          }
        I && (_ = 0.3);
      }
      return c.realAttitude(t, e) * _ + z * 1.5;
    },
    realAttitude: function(t, e) {
      if (d.mode == "purple")
        return ["rZhu", "rZhong", "bNei"].includes(t.identity) ? e.identity == "rZhu" ? 8 : ["rZhong", "bNei"].includes(e.identity) ? 7 : -7 : ["bZhu", "bZhong", "rNei"].includes(t.identity) ? e.identity == "bZhu" ? 8 : ["bZhong", "rNei"].includes(e.identity) ? 7 : -7 : ["rYe", "bYe"].includes(e.identity) ? 7 : ["rZhu", "bZhu"].includes(e.identity) && a.hasPlayer(function(g) {
          return ["rZhong", "bZhong", "rNei", "bNei"].includes(g.identity);
        }) ? 6.5 : -7;
      if (d.mode == "stratagem") {
        if (!a.zhu)
          return t.identity == "nei" || e.identity == "nei" ? -1 : t.identity == e.identity ? 6 : -6;
        var l = c.situation(), u = t.identity, h = e.identity;
        if (h == "zhu" && !e.isZhu && (h = "zhong", t == e))
          return 10;
        if (t != e && e.identity == "nei" && e.ai.shown < 1 && (e.ai.identity_mark == "fan" || e.ai.identity_mark == "zhong") && (h = e.ai.identity_mark), t.identity != "nei" && t != e && c.population("fan") == 0 && h == "zhong") {
          for (var i = 0; i < a.players.length; i++)
            if (a.players[i].identity == "nei" && a.players[i].ai.identity_mark == "zhong" && a.players[i].ai.shown < 1) {
              h = "nei";
              break;
            }
        }
        switch (u) {
          case "zhu":
            switch (h) {
              case "zhu":
                return 10;
              case "zhong":
                return 6;
              case "nei":
                if (a.players.length == 2) return -10;
                if (e.identity == "zhong") return 0;
                if (c.population("fan") == 0)
                  return e.ai.identity_mark == "zhong" && e.ai.shown < 1 ? 0 : -1;
                if (c.population("fan") == 1 && c.population("nei") == 1 && a.players.length == 3) {
                  for (var r, i = 0; i < a.players.length; i++)
                    if (a.players[i].identity == "fan") {
                      r = a.players[i];
                      break;
                    }
                  return r && e.hp > 1 && e.hp > r.hp && e.countCards("he") > r.countCards("he") ? -3 : 0;
                }
                return l > 1 ? Math.max((l - 8) / 3, -2) : Math.min(3, c.population("fan"));
              case "fan":
                if (c.population("fan") == 1 && c.population("nei") == 1 && a.players.length == 3) {
                  for (var n, i = 0; i < a.players.length; i++)
                    if (a.players[i].identity == "nei") {
                      n = a.players[i];
                      break;
                    }
                  return n && n.hp > 1 && n.hp > e.hp && n.countCards("he") > e.countCards("he") ? 0 : -3;
                }
                return -4;
            }
            break;
          case "zhong":
            switch (h) {
              case "zhu":
                return 10;
              case "zhong":
                return t == e ? 5 : c.population("zhong") > 1 ? 3 : 4;
              case "nei":
                return c.population("fan") == 0 && c.population("zhong") == 1 ? -2 : c.population("zhong") >= 1 ? Math.min(3, -l) : 3;
              case "fan":
                return -8;
            }
            break;
          case "nei":
            if (h == "zhu" && a.players.length == 2) return -10;
            if (t != e && h != "zhu" && a.players.length == 3) return -8;
            var s = c.aiStrategy();
            if (s == 4)
              return t == e ? 10 : 0;
            var o;
            switch (h) {
              case "zhu":
                if (s == 6) return -1;
                if (s == 5 || e.hp <= 0) return 10;
                if (c.population("fan") == 1) {
                  for (var r, i = 0; i < a.players.length; i++)
                    if (a.players[i].identity == "fan") {
                      r = a.players[i];
                      break;
                    }
                  return r && e.hp > 1 && e.hp > r.hp && e.countCards("he") > r.countCards("he") ? -3 : 0;
                } else
                  l > 1 || c.population("fan") == 0 ? o = 0 : o = c.population("fan") + Math.max(0, 3 - a.zhu.hp);
                return s == 2 && o--, s == 3 && o++, o;
              case "zhong":
                return s == 5 ? Math.min(0, -l) : s == 6 ? Math.max(-1, -l) : (c.population("fan") == 0 ? o = -5 : l <= 0 || a.zhu && a.zhu.hp < 2 ? o = 0 : a.zhu && a.zhu.hp == 2 || a.zhu && a.zhu.hp <= 2 && l > 1 ? o = -1 : o = -2, s == 2 && o--, s == 3 && o++, o);
              case "nei":
                return t == e ? 10 : t.ai.friend.includes(e) ? 5 : c.population("fan") + c.population("zhong") > 0 ? 0 : -5;
              case "fan":
                return s == 5 ? Math.max(-1, l) : s == 6 ? Math.min(0, l) : (a.zhu && a.zhu.hp <= 2 && l < 0 || l < -1 ? o = -3 : l < 0 || c.population("zhong") == 0 ? o = -2 : a.zhu && a.zhu.hp >= 4 && l > 0 || l > 1 ? o = 1 : o = 0, s == 2 && o++, s == 3 && o--, o);
            }
            break;
          case "fan":
            switch (h) {
              case "zhu":
                if (c.population("nei") > 0) {
                  if (l == 1) return -6;
                  if (l > 1) return -5;
                }
                return -8;
              case "zhong":
                return a.zhu.hp >= 3 && e.hp == 1 ? -10 : -7;
              case "nei":
                return c.population("fan") == 1 ? 0 : c.population("zhong") == 0 ? -2 : a.zhu && a.zhu.hp <= 2 && a.zhu.identityShown ? -1 : 3;
              case "fan":
                return 5;
            }
        }
      }
      if (!a.zhu)
        return t.identity == "nei" || e.identity == "nei" || t.identity == "commoner" || e.identity == "commoner" ? -1 : t.identity == e.identity ? 6 : -6;
      var l = c.situation(), u = t.identity, h = e.identity;
      if (h == "zhu" && !e.isZhu && (h = "zhong", t == e))
        return 10;
      if (t != e && e.identity == "nei" && e.ai.shown < 1 && (e.ai.identity_mark == "fan" || e.ai.identity_mark == "zhong") && (h = e.ai.identity_mark), t.identity != "nei" && t.identity != "commoner" && t != e && c.population("fan") == 0 && h == "zhong") {
        for (var i = 0; i < a.players.length; i++)
          if (a.players[i].identity == "nei" && a.players[i].ai.identity_mark == "zhong" && a.players[i].ai.shown < 1) {
            h = "nei";
            break;
          } else if (a.players[i].identity == "commoner" && a.players[i].ai.identity_mark == "zhong" && a.players[i].ai.shown < 1) {
            h = "commoner";
            break;
          }
      }
      var p = !1;
      switch (a.zhu.isZhu || (p = !0), u) {
        case "zhu":
          switch (h) {
            case "zhu":
              return 10;
            case "zhong":
            case "mingzhong":
              return 6;
            case "nei":
              if (a.players.length == 2) return -10;
              if (e.identity == "zhong") return 0;
              if (c.population("fan") == 0)
                return e.ai.identity_mark == "zhong" && e.ai.shown < 1 ? 0 : -0.5;
              if (p && e.ai.sizhong && e.ai.shown < 1) return 6;
              if (c.population("fan") == 1 && c.population("nei") == 1 && a.players.length == 3) {
                for (var r, i = 0; i < a.players.length; i++)
                  if (a.players[i].identity == "fan") {
                    r = a.players[i];
                    break;
                  }
                return r && e.hp > 1 && e.hp > r.hp && e.countCards("he") > r.countCards("he") ? -3 : 0;
              }
              return l > 1 ? 0 : Math.min(3, c.population("fan"));
            case "fan":
              if (c.population("fan") == 1 && c.population("nei") == 1 && a.players.length == 3) {
                for (var n, i = 0; i < a.players.length; i++)
                  if (a.players[i].identity == "nei") {
                    n = a.players[i];
                    break;
                  }
                return n && n.hp > 1 && n.hp > e.hp && n.countCards("he") > e.countCards("he") ? 0 : -3;
              }
              return -4;
            case "commoner":
              if (e.identity == "zhong") return 0;
              if (c.population("fan") == 0)
                return e.ai.identity_mark == "zhong" && e.ai.shown < 1 ? 0 : -0.5;
              if (p && e.ai.sizhong && e.ai.shown < 1) return 6;
              if (a.players.length == 3) {
                for (var r, i = 0; i < a.players.length; i++)
                  if (a.players[i].identity == "fan") {
                    r = a.players[i];
                    break;
                  }
                return r && e.hp > 1 && e.hp > r.hp && e.countCards("he") > r.countCards("he") ? -3 : 3;
              }
              return l < 0 && a.zhu && a.zhu.hp <= 2 ? -3.8 : Math.max(-4, 2 - c.population("fan"));
          }
          break;
        case "zhong":
        case "mingzhong":
          switch (h) {
            case "zhu":
              return 10;
            case "zhong":
            case "mingzhong":
              return 4;
            case "nei":
              return c.population("fan") == 0 ? -2 : p && e.ai.sizhong && e.ai.shown < 1 ? 6 : Math.min(3, -l);
            case "fan":
              return -8;
            case "commoner":
              return Math.min(3, Math.max(-3, l - 0.2));
          }
          break;
        case "nei":
          if (h == "zhu" && a.players.length == 2) return -10;
          if (t != e && h != "zhu" && h != "commoner" && a.players.length == 3) return -8;
          var s = c.aiStrategy();
          if (s == 4)
            return t == e ? 10 : 0;
          var o;
          switch (h) {
            case "zhu":
              if (s == 6) return -1;
              if (s == 5 || e.hp <= 0) return 10;
              if (c.population("fan") == 1) {
                for (var r, i = 0; i < a.players.length; i++)
                  if (a.players[i].identity == "fan") {
                    r = a.players[i];
                    break;
                  }
                return r && e.hp > 1 && e.hp > r.hp && e.countCards("he") > r.countCards("he") ? -1.7 : 0;
              } else
                l > 1 || c.population("fan") == 0 ? o = 0 : o = c.population("fan") + Math.max(0, 3 - a.zhu.hp);
              return s == 2 && o--, s == 3 && o++, o;
            case "zhong":
              return s == 5 ? Math.min(0, -l) : s == 6 ? Math.max(-1, -l) : (c.population("fan") == 0 ? o = -5 : l <= 0 || a.zhu && a.zhu.hp < 2 ? o = 0 : a.zhu && a.zhu.hp == 2 || a.zhu && a.zhu.hp <= 2 && l > 1 ? o = -1 : o = -2, p && l < 2 && (o = 4), s == 2 && o--, s == 3 && o++, o);
            case "mingzhong":
              return p && (t.ai.sizhong == null && (t.ai.sizhong = Math.random() < 0.5), t.ai.sizhong) ? 6 : s == 5 ? Math.min(0, -l) : s == 6 ? Math.max(-1, -l) : (c.population("fan") == 0 ? o = -5 : l <= 0 ? o = 0 : o = -3, s == 2 && o--, s == 3 && o++, o);
            case "nei":
              return t == e ? 10 : t.ai.friend.includes(e) ? 5 : c.population("fan") + c.population("zhong") > 0 ? 0 : -5;
            case "fan":
              return s == 5 ? Math.max(-1, l) : s == 6 ? Math.min(0, l) : (a.zhu && a.zhu.hp <= 2 && l < 0 || l < -1 ? o = -3 : l < 0 || c.population("zhong") + c.population("mingzhong") == 0 ? o = -2 : a.zhu && a.zhu.hp >= 4 && l > 0 || l > 1 ? o = 1 : o = 0, s == 2 && o++, s == 3 && o--, o);
            case "commoner":
              return a.players.length <= 4 ? 5 : Math.min(Math.max(-l, -2), 2);
          }
          break;
        case "fan":
          switch (h) {
            case "zhu":
              if (c.population("nei") > 0) {
                if (l == 1) return -6;
                if (l > 1) return -5;
              }
              return -8;
            case "zhong":
              return !p && a.zhu.hp >= 3 && e.hp == 1 ? -10 : -7;
            case "mingzhong":
              return -5;
            case "nei":
              return p && e.ai.sizhong ? -7 : c.population("fan") == 1 ? 0 : c.population("zhong") + c.population("mingzhong") == 0 ? -7 : a.zhu && a.zhu.hp <= 2 ? -1 : Math.min(3, l);
            case "fan":
              return 5;
            case "commoner":
              return 2 * c.population("fan") - 3;
          }
          break;
        case "commoner":
          switch (h) {
            case "zhu":
              return l > 0 ? 2 * Math.min(4, e.hp + e.countCards("h") / 4 - 2) : l >= -3 && a.zhu ? e.hp - 2 + e.countCards("h") / 4 : e.hp + e.countCards("h") / 3 - 4;
            case "zhong":
              return l > 0 ? e.hp >= 2 ? Math.min(3, Math.max(1, e.hp + e.countCards("h") / 4 - 4)) : 0 : -2;
            case "nei":
              return a.players.length == 3 && c.population("nei") == 1 ? Math.min(3.5, e.hp - 1.5 + e.countCards("h") / 3) - (e.hp < (a.zhu ? a.zhu.hp : 0) ? 4 : 0) : a.players.length <= 4 && c.population("nei") == 1 ? Math.min(5, e.hp - 1.5 + e.countCards("h") / 3) : l > 0 ? -3 : 0;
            case "fan":
              return l < 0 ? e.hp + e.countCards("h") / 4 - 1.7 * c.population("fan") + 2 : l == 0 ? 0 : 0.55 * c.population("fan") - 2.1;
            case "commoner":
              return t == e ? 10 : e.hp <= 2 ? -2 : 0;
          }
          break;
      }
    },
    situation: function(t) {
      var e, i, r, n = 0, s = 0, o, l = 0;
      for (e = 0; e < a.players.length; e++) {
        r = a.players[e];
        var u = r.hp;
        r.hasSkill("benghuai") && u > 4 ? u = 4 : u > 6 && (u = 6), i = r.countCards("h") + r.countCards("e") * 1.5 + u * 2, r.identity == "zhu" ? (n += i * 1.2 + 5, s += i * 1.2 + 5, o = i) : r.identity == "zhong" || r.identity == "mingzhong" ? (n += i * 0.8 + 3, s += i * 0.8 + 3) : r.identity == "fan" && (n -= i + 4, s += i + 4, l += i + 4);
      }
      if (t) return n;
      var h = parseInt(10 * Math.abs(n / s));
      return n < 0 && (h = -h), a.zhong || (o < 12 && l > 30 && h--, o < 6 && l > 15 && h--, o < 4 && h--), h;
    },
    insightResult: function(t, e) {
      var i = "friend", r = "enemy";
      return t.identity == "nei" ? e.identity : e.identity == "nei" ? i : t.ai.stratagemCamouflage || e.ai.stratagemCamouflage ? r : t.identity == e.identity || t.identity == "zhu" && e.identity == "zhong" || t.identity == "zhong" && e.identity == "zhu" ? i : r;
    }
  },
  game: {
    characterVBT: q,
    vbtUT: y,
    vbtUI: B,
    vbtUI2: b,
    dataVbt: T,
    checkResult: function() {
      a.me._trueMe || a.me;
      let t = a.vbtUT.getSave();
      c.population("fan") < 1 ? a.createEvent("vbtRoundEnd").setContent(async function() {
        const i = a.vbtUT.getSave();
        let r = !1;
        if (i.hurdles.num > 6) {
          r = !0;
          let n = i.characters.used;
          console.log(i.hurdles), i.match.win++, n.length >= i.maxChars.length && (i.maxChars = n), (n.length <= i.minChars.length || i.minChars.length === 0) && (i.minChars = n), i.isStart = !1, i.characters = {
            used: [],
            remain: [],
            all: []
          }, i.hurdles = {
            num: 0,
            list: []
          }, i.buff = [], i.hiring = [], a.vbtUT.updateSave(), a.over(!0);
        } else i.hurdles.num === 2 ? (i.buff.push("gainMaxHpPassed"), a.vbtUT.updateSave()) : i.hurdles.num === 0 && (i.buff.push("drawInStart"), a.vbtUT.updateSave());
        if (a.clearArena(), a.vbtUT.endRound(), !r) {
          let n = a.vbtUT.getNewBuff();
          i.buff.push(...n), a.vbtUT.updateSave();
        }
        d.paused2 === !1 && a.pause2(), d.over = !0;
      }) : c.population("zhong") + c.population("zhu") < 1 && (a.over(!1), t.isStart = !1, t.match.lose++, a.vbtUT.updateSave());
    },
    showIdentity: function(t) {
      for (var e = 0; e < a.players.length; e++)
        a.players[e].node.identity.classList.remove("guessing"), a.players[e].identityShown = !0, a.players[e].ai.shown = 1, a.players[e].setIdentity(a.players[e].identity), a.players[e].special_identity && (a.players[e].node.identity.firstChild.innerHTML = c.translation(a.players[e].special_identity + "_bg")), a.players[e].identity == "zhu" && (a.players[e].isZhu = !0);
      if (d.clickingidentity) {
        for (var e = 0; e < d.clickingidentity[1].length; e++)
          d.clickingidentity[1][e].delete(), d.clickingidentity[1][e].style.transform = "";
        delete d.clickingidentity;
      }
    }
  },
  //引擎按 characterPack 注册模式武将包（会并入 lib.characterPack）；
  //character 是 importModeConfig 的通用字段，这里与 characterPack 共用同一份数据
  character: q,
  card: {},
  characterPack: {
    vbtBoss: q
  },
  cardPack: {},
  //菜单「其它 → 帮助」条目：内容直接读 mode/VectorBreakthrough/help/vbt.txt
  help: {
    VectorBreakthrough: {
      mount(t) {
        const e = document.createElement("pre");
        e.style.cssText = "white-space: pre-wrap; line-height: 1.6; font-size: 16px;", e.textContent = "正在加载玩法介绍…", t.appendChild(e), fetch(`${m.assetURL}extension/WhichWay/mode/VectorBreakthrough/help/vbt.txt`).then((i) => i.text()).then((i) => {
          e.textContent = i;
        }).catch(() => {
          e.textContent = "玩法介绍加载失败（mode/VectorBreakthrough/help/vbt.txt）";
        });
      }
    }
  },
  /**
   * 模式初始化（引擎在 loadMode 中调用，此时 lib.skill 已合并本模式的技能）。
   *
   * 旧版把 `_gainBuff` 定义成“全局触发”的技能，但没有显式调用 `game.addGlobalSkill`；
   * 现版本只有注册进 `lib.skill.global` 的技能才会参与 global 时机触发，
   * 因此这里补上注册，否则「关卡增益 / 过载训练 / 友方增益」整条链路都不会生效。
   */
  init: function() {
    a.addGlobalSkill("_gainBuff"), m.mode.VectorBreakthrough && (m.mode.VectorBreakthrough.config = Q.config);
  },
  skill: {
    ...J,
    // 上buff
    _gainBuff: {
      firstDo: !0,
      silent: !0,
      charlotte: !0,
      trigger: {
        global: "characterAppeared"
      },
      filter() {
        return !d.gainedBuff_Rosetta;
      },
      async content(t, e, i) {
        d.gainedBuff_Rosetta = !0;
        let r = a.players.filter((u) => u.identity === "fan"), n = a.vbtUT.getHurdles().buff, s = a.vbtUT.getHurdles().num - 1;
        if (n[s] && await n[s].content(t, e, i, r), w.config("vbtDif") === !0)
          for (let u of a.players)
            u.identity === "fan" ? (u.gainMaxHp(2), a.vbtUT.getEnemies() < 3 ? u.draw(4) : u.draw(2), u.recover(2), u.addSkill(["paoxiao", "mashu", "drlt_qianjie"])) : (u.addSkill(["rewansha", "weijing"]), u.gainMaxHp(), u.recover(), u.draw(4));
        let o = a.players.filter((u) => u.identity !== "fan");
        o.length < 2 ? o[0].addSkill(["feiyang", "bahu"]) : o.length < 3 ? o.randomGet().addSkill("olbingyi") : o.randomGet().addSkill("reqicai");
        let l = a.vbtUT.getGainBuff(!0);
        for (let u in l.buff) {
          let h = l.buff[u].content;
          await h(t, e, i);
        }
      }
    },
    // 开局时更新下十周年ui
    updateDecadeUI_Rosetta: {
      firstDo: !0,
      silent: !0,
      charlotte: !0,
      trigger: {
        player: "gameDrawAfter"
      },
      async content(t, e, i) {
        a.vbtUI2.updateDecadeUI();
      }
    },
    // 其他技能
    chooseLoseSkill_buff: {
      silent: !0,
      charlotte: !0,
      trigger: {
        global: "roundStart"
      },
      filter(t, e) {
        return t.name != "phase" || a.phaseNumber == 0;
      },
      async content(t, e, i) {
        let n = (await i.chooseTarget(!0, function(l, u, h) {
          return h != u && h.identity === "fan";
        }).forResult().then((l) => l.targets))[0], s = n.getOriginalSkills();
        const o = await i.chooseControl(s).set("prompt", `令${c.translation(n)}失去一个技能`).forResult().then((l) => l.control);
        n.removeSkill(o);
      }
    },
    drawIncreased_buff: {
      silent: !0,
      charlotte: !0,
      trigger: { player: "phaseDrawBegin2" },
      filter(t, e) {
        return !t.numFixed;
      },
      async content(t, e, i) {
        e.num++;
      }
    },
    drawDecreased_buff: {
      silent: !0,
      charlotte: !0,
      trigger: { player: "phaseDrawBegin2" },
      filter(t, e) {
        return !t.numFixed;
      },
      async content(t, e, i) {
        e.num--;
      }
    },
    usedShaDecreased_buff: {
      silent: !0,
      charlotte: !0,
      mod: {
        cardUsable(t, e, i) {
          if (t.name == "sha") return i - 1;
        }
      }
    },
    discardBydamage_buff: {
      silent: !0,
      charlotte: !0,
      trigger: { source: "damageEnd" },
      filter(t, e) {
        return e.countCards("h") > 0;
      },
      async content(t, e, i) {
        await i.chooseToDiscard(!0).set("ai", (r) => -c.value(r));
      }
    },
    autoswap_vbt: {
      firstDo: !0,
      trigger: {
        player: ["playercontrol", "chooseToUseBegin", "chooseToRespondBegin", "chooseToDiscardBegin", "chooseToCompareBegin", "chooseButtonBegin", "chooseCardBegin", "chooseTargetBegin", "chooseCardTargetBegin", "chooseControlBegin", "chooseBoolBegin", "choosePlayerCardBegin", "discardPlayerCardBegin", "gainPlayerCardBegin", "chooseToMoveBegin", "chooseToPlayBeatmapBegin", "chooseToGiveBegin"]
      },
      forced: !0,
      priority: 100,
      forceDie: !0,
      popup: !1,
      filter: function(t, e) {
        return !(t.autochoose && t.autochoose() || m.filter.wuxieSwap(t) || d.auto || !e.isUnderControl(void 0, e._trueMe));
      },
      async content(t, e, i) {
        a.swapPlayerAuto(i);
      }
    },
    feiyang: {
      trigger: { player: "phaseJudgeBegin" },
      charlotte: !0,
      direct: !0,
      filter: function(t, e) {
        return e.countCards("j") && e.countCards("he") > 1;
      },
      //旧版是 2 段 Step Content：选牌弃置 → 用结果弃置判定区，合并为单个 Async Content
      async content(t, e, i) {
        (await i.chooseToDiscard("he", 2, c.prompt("feiyang"), "弃置两张牌，然后弃置判定区里的所有牌").set("logSkill", "feiyang").set("ai", function(n) {
          return d.event.goon ? 6 - c.value(n) : 0;
        }).set(
          "goon",
          i.hasSkillTag("rejudge") && i.countCards("j") < 2 ? !1 : i.hasCard(function(n) {
            return c.tag(n, "damage") && c.damageEffect(i, i, d.event.player, c.natureList(n)) >= 0 ? !1 : c.effect(
              i,
              {
                name: n.viewAs || n.name,
                cards: [n]
              },
              i,
              i
            ) < 0;
          }, "j")
        ).forResult()).bool && await i.discardPlayerCard(i, "j", !0, i.countCards("j"));
      }
    },
    bahu: {
      trigger: { player: "phaseZhunbeiBegin" },
      charlotte: !0,
      forced: !0,
      async content(t, e, i) {
        await i.draw();
      },
      mod: {
        cardUsable: function(t, e, i) {
          if (t.name == "sha") return i + 1;
        }
      }
    }
  },
  translate: {
    ...K,
    zhu: "主",
    zhu2: "友",
    zhong: "友",
    fan: "敌",
    fan2: "敌",
    cai: "猜",
    zhong2: "友",
    feiyang: "飞扬",
    bahu: "跋扈",
    feiyang_info: "判定阶段开始时，若你的判定区有牌，则你可以弃置两张牌，然后弃置你判定区的所有牌。",
    bahu_info: "锁定技，准备阶段开始时，你摸一张牌。出牌阶段，你可以多使用一张【杀】。",
    vbtBoss: "矢量突破"
  }
}, Q = {
  translate: "矢量突破",
  config: {
    delSave: {
      name: "<button>删除存档</button>",
      clear: !0,
      frequent: !0,
      onclick: function() {
        if (!a.vbtUT) {
          M.showToast("请不要在其他模式执行此选项！");
          return;
        }
        const t = Date.now();
        if (t < j) {
          j = 0, a.vbtUT.deleteSave();
          return;
        }
        j = t + 5e3, M.showToast("确定要删除存档吗？5 秒内再次点击「删除存档」以确认");
      }
    },
    help: {
      name: "<button>玩法介绍</button>",
      clear: !0,
      frequent: !0,
      onclick: function() {
        W.getHelpDoc("vbt");
      }
    }
  }
};
let j = 0;
export {
  re as default,
  Q as vbtConfig,
  re as vbtRosetta
};

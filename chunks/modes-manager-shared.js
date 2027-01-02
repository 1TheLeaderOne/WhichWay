import { whichWayUtil as t } from "./utill.js";
import { W as r } from "./modes-framework-shared.js";
class n {
  /** 模式信息表：id → 元信息（名称 / 描述 / 封面） */
  get modeInfo() {
    const e = {};
    for (const o of r) e[o.id] = o;
    return e;
  }
  /** 模式 id 列表（顺序即展示顺序） */
  getModeList() {
    return r.map((e) => e.id);
  }
  /** 取某个模式的元信息 */
  getModeMeta(e) {
    return this.modeInfo[e];
  }
  /** 上一次选择的模式 */
  get lastMode() {
    const e = t.config("lastMode");
    return typeof e == "string" && e ? e : void 0;
  }
  set lastMode(e) {
    t.saveConfig("lastMode", e);
  }
  /** 当前模式（没有记录时回落到上次） */
  get currentMode() {
    const e = t.config("currentMode");
    return typeof e == "string" && e ? e : this.lastMode;
  }
  set currentMode(e) {
    t.saveConfig("currentMode", e);
  }
}
const i = new n();
export {
  i as m
};

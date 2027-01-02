import { lib as g, game as l } from "noname";
import { onSetDev as p } from "./hooks.js";
import { whichWayToast as x } from "./toast.js";
import { whichWayUtil as w } from "./utill.js";
const y = "经典形象", $ = ["png", "jpg", "jpeg", "webp", "gif", "bmp"];
class P {
  /**
   * 驶舰之向扩展根目录
   */
  extDir = `${g.assetURL}extension/WhichWay/`;
  /**
   * 路径映射
   * @type {Record<string,string>}
   */
  pathShceme = {
    "noname:": "",
    "video:": `${this.extDir}vedio/`,
    "src:": `${this.extDir}src/`,
    "bg:": `${this.extDir}image/background/`,
    "dec:": `${this.extDir}image/decoration/`,
    "json:": `${this.extDir}json/`,
    "audio:": `${this.extDir}audio/`,
    "css:": `${this.extDir}css/`,
    "skin:": `${this.extDir}image/illustration/skin/`,
    "ui:": `${this.extDir}image/ui/`,
    "img:": `${this.extDir}image/`,
    "illu:": `${this.extDir}image/illustration/`,
    "dyc:": `${this.extDir}dynamicSkin/illust/`,
    "dybg:": `${this.extDir}dynamicSkin/background/`,
    "mod:": `${this.extDir}image/modules/`,
    "test:": `${this.extDir}test/`,
    "logo:": `${this.extDir}image/logo/`,
    "skill:": `${this.extDir}image/skill/`
  };
  /**
   * 同 `compilePath`，但结果是可以直接塞进 CSS / `<img src>` 的**绝对地址**（补上 `lib.assetURL`）。
   *
   * 已经带 `lib.assetURL` / 协议 / 根路径的结果会原样返回，不会重复补前缀。
   * @param { string } path
   * @returns { string }
   */
  compileAbsolutePath(e) {
    return e = this.compilePath(e), /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(e) ? e : `${g.assetURL}${e}`;
  }
  /**
   * 把一个「图片路径」变成真正能加载的地址。三种来源三种写法，混用就画不出来：
   * - 本扩展的皮肤配置存的是**完整路径**（`illustration/skin/{id}/{文件}`，已含 `lib.assetURL`）；
   * - 本体武将的 `img` 是**相对路径**（`image/character/…`），要补 `lib.assetURL`；
   * - 其它扩展的武将常常直接写 `img: "xxx.png"`，那是相对它自己的扩展目录的，补上扩展名即可。
   * @param { string } src
   * @returns { string }
   */
  toCssUrl(e) {
    return typeof e != "string" || e.length === 0 ? "" : /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(e) || /^(?:ext|db|mode|img|character):/i.test(e) ? e : /^(?:image|audio|video|extension|font|layout|theme)\//.test(e) ? `${g.assetURL}${e}` : this.compilePath(`ext:WhichWay/${e}`);
  }
  /**
   * 编译路径
   * @param { string } path 路径
   *
   * @returns { string }
   */
  compilePath(e) {
    for (let t in this.pathShceme)
      e.startsWith(t) && (e = e.replace(t, this.pathShceme[t]));
    return e;
  }
  /**
   * 干员立绘（`image/illustration/character/`）实际存在的扩展名索引：干员id → `"png" | "jpg"`。
   *
   * 立绘同时提供 png（立绘分离脚本产出）与 jpg 两种格式，取值规则「有 png 用 png，否则用 jpg」；
   * jpg 视为必定存在，不做 jpg 缺失的兜底。
   * 之所以要启动期扫一次目录建索引：取图点（武将注册、皮肤「经典形象」补条目）都落在同步路径上，
   * 而逐个 checkFile 要为几百个干员发几百次 IPC。
   * @type {Record<string, string>}
   */
  characterPortraitExt = {};
  /**
   * 扫描 `illustration/character` 建立立绘扩展名索引（png 优先）。
   * 当前环境没有 fs 后端时 getFileTree 返回空清单，索引为空 ⇒ 一律按 jpg 取值。
   *
   * @returns {Promise<Record<string, string>>}
   */
  async initCharacterPortraitIndex() {
    const { files: e } = await this.getFileTree("illu:character/", 0), t = {};
    for (const i of e) {
      const n = this.getFileExtension(i.name).toLowerCase();
      if (n !== "png" && n !== "jpg" && n !== "jpeg") continue;
      const r = this.removeExt(i.name);
      t[r] !== "png" && (t[r] = n);
    }
    return this.characterPortraitExt = t, t;
  }
  /**
   * 获取干员立绘文件名（png 优先，无 png 用 jpg）
   * @param { string } name 干员id
   *
   * @returns { string }
   */
  getCharacterPortraitFile(e) {
    return `${e}.${this.characterPortraitExt[e] ?? "jpg"}`;
  }
  /**
   * 获取干员立绘完整路径（png 优先，无 png 用 jpg）
   * @param { string } name 干员id
   *
   * @returns { string }
   */
  getCharacterPortraitPath(e) {
    return this.compilePath(`illu:character/${this.getCharacterPortraitFile(e)}`);
  }
  /**
   * 皮肤目录（`illu:skin/{干员id}/`）里实际存在的文件：干员id → 皮肤名（文件名去扩展名）→ 真实文件名。
   *
   * 静皮目录里同一张皮肤可能有多种写法（`夏卉 FA075.png`、`夏卉.png`、`时遗14.png`…），
   * 而动皮数据用的是**短名**（`夏卉`、`时遗`）。取「动皮短名 → 静皮文件」时必须走这张索引，
   * 不能按「有 png 用 png、否则 jpg」的固定扩展名去猜 —— 猜不到就是一张 404 的空图。
   *
   * 与立绘索引一样在启动期扫一次（皮肤阶段 / 后端的 `rebuildSkinIndex`），因为它同样落在同步取图路径上。
   * @type {Record<string, Record<string, string>>}
   */
  skinFileIndex = {};
  /**
   * 扫描 `illustration/skin` 建立「干员id → 皮肤名 → 文件名」索引。
   *
   * 只认图片扩展名；重复的皮肤名（同目录下有 `.png` 与 `.jpg` 两份）按 `png > jpg > jpeg > 其它` 取一张，
   * 结果与旧实现的「png 优先」一致，所以换了索引的调用方看到的图不会有变化。
   * 当前环境没有 fs 后端时清单为空 ⇒ 索引为空，调用方一律返回 undefined。
   *
   * @param { Record<string, string> | undefined } skinData 皮肤数据（`WhichWaySkin#skinData`）；给了就顺带重建它
   * @returns {Promise<Record<string, Record<string, string>>>}
   */
  async initSkinFileIndex(e) {
    const { folders: t } = await this.getFileTree("skin:", 1), i = {}, n = (r) => r === "png" ? 0 : r === "jpg" ? 1 : r === "jpeg" ? 2 : 3;
    for (const r of t) {
      const o = r.name, a = {}, m = {}, c = r.files.concat(...(r.folders || []).map((s) => s.files));
      for (const s of c) {
        const d = this.getFileExtension(s.name).toLowerCase();
        if (!$.includes(d)) continue;
        const u = this.removeExt(s.name);
        u in a && m[u] <= n(d) || (a[u] = s.name, m[u] = n(d));
      }
      if (i[o] = a, !e) continue;
      const f = e[o]?.skins?.[y], h = {};
      f && (h[y] = f);
      for (const s in a)
        h[s] = {
          name: a[s],
          path: this.compilePath(`skin:${o}/${a[s]}`)
        };
      e[o] = { name: o, skins: h };
    }
    return this.skinFileIndex = i, i;
  }
  /**
   * 皮肤目录里**真实存在**的文件名（带扩展名）
   * @param { string } charId 干员id
   * @param { string } skinName 皮肤名或文件名（带不带扩展名都行）
   * @returns { string | undefined }
   */
  getSkinFileName(e, t) {
    if (typeof e != "string" || typeof t != "string") return;
    const i = this.skinFileIndex[e];
    if (i)
      return i[this.removeExt(t)];
  }
  /**
   * 获取是什么平台
   * @returns {"browser" | "cordova" | "node"}
   */
  detectPlatform() {
    let e = "browser";
    return window !== void 0 && window.cordova ? e = "cordova" : typeof process < "u" && process.versions && process.versions.node && (e = "node"), e;
  }
  /**
   * 复制文件
   * @param {string} source - 源文件完整路径（含文件名）
   * @param {string} target - 目标位置（可以是目录路径或完整文件路径）
   * @returns {Promise<void>}
   */
  async copyFile(e, t) {
    e = this.compilePath(e), t = this.compilePath(t);
    const i = await l.promises.readFile(e);
    let n, r;
    t.endsWith("/") ? (n = t, r = e.slice(e.lastIndexOf("/") + 1)) : (n = t.slice(0, t.lastIndexOf("/") + 1), r = t.slice(t.lastIndexOf("/") + 1)), await l.promises.writeFile(i, n, r);
  }
  /**
   * 下载文件
   * 成功后返回 true，失败返回 false
   * @param {string} url
   * @param {string} dir - 保存目录（不包含文件名）
   * @param {string} [filename]
   * @param {function({ loaded: number, total: number|null, percent: number|null }): void} [onprogress]
   *
   * @returns {Promise<boolean>}
   */
  async download(e, t, i, n) {
    if (typeof l.download != "function")
      return console.warn(`[WhichWayFile] Download function ( game.download ) not available in current environment (${this.detectPlatform()}) .`), !1;
    if (t = this.compilePath(t), !i) {
      const c = e.lastIndexOf("/");
      if (c === -1) throw new Error("Invalid URL");
      i = e.slice(c + 1).split("?")[0];
    }
    const r = t + i, o = this.detectPlatform() === "cordova";
    let a = null;
    if (!o && n)
      try {
        a = await this.getFileSize(e);
      } catch (c) {
        console.warn("Failed to get file size:", c), a = null;
      }
    const m = n ? (c, f) => {
      const h = o ? f : a, s = h ? Math.min(99, Math.floor(c / h * 100)) : null;
      n({ loaded: c, total: h, percent: s });
    } : void 0;
    return new Promise((c) => {
      let f = !1;
      const h = (s) => {
        f || (f = !0, c(s));
      };
      try {
        l.download(
          e,
          r,
          () => h(!0),
          (s) => {
            console.warn(`Failed to download "${e}": ${s?.message ?? s ?? "unknown error"}`), h(!1);
          },
          void 0,
          // dev
          m
        );
      } catch (s) {
        console.warn(`Failed to download "${e}": ${s?.message ?? s}`), h(!1);
      }
    });
  }
  /**
   * 粗略校验下载下来的文件是否真的像音频。
   *
   * 引擎的 game.download 不检查 HTTP 状态码，404 的 HTML/空响应体也会被当成
   * 下载成功写入 .mp3；直接把这种文件记入缓存会让该配音永久静默。这里检查
   * 文件长度与常见音频头，发现 HTML/JSON/空文件时判为失败。
   */
  async isLikelyAudioFile(e) {
    e = this.compilePath(e);
    try {
      const t = await l.promises.readFile(e);
      if (typeof t == "string")
        return t.startsWith("ID3");
      let i;
      if (t instanceof Uint8Array) i = t;
      else if (t instanceof ArrayBuffer) i = new Uint8Array(t);
      else if (ArrayBuffer.isView(t)) i = new Uint8Array(t.buffer, t.byteOffset, t.byteLength);
      else return !1;
      return i.length ? i.length >= 3 && i[0] === 73 && i[1] === 68 && i[2] === 51 || i.length >= 2 && i[0] === 255 && (i[1] & 224) === 224 || i.length >= 4 && i[0] === 82 && i[1] === 73 && i[2] === 70 && i[3] === 70 || i.length >= 4 && i[0] === 79 && i[1] === 103 && i[2] === 103 && i[3] === 83 || i.length >= 12 && i[4] === 102 && i[5] === 116 && i[6] === 121 && i[7] === 112 : !1;
    } catch (t) {
      return console.warn(`[WhichWayFile] 校验下载文件失败：${e}`, t), !1;
    }
  }
  /** 删除单个文件（失败只告警，不打断调用方） */
  async removeFile(e) {
    e = this.compilePath(e);
    try {
      await l.promises.removeFile(e);
    } catch (t) {
      console.warn(`[WhichWayFile] 删除文件失败：${e}`, t);
    }
  }
  /**
   * 生成一个下载的进度提示函数（用于donwload的onprocess参数）
   * @param {Object} info 下载信息
   * @param {string} file 文件名
   * @param {string} toastID 进度提示toast的ID
   */
  generateProgress(e, t, i) {
    const { loaded: n, total: r, percent: o } = e;
    o !== null ? (w.isDeveloperMode() && console.log(`正在下载文件${t}: ${o}%`), x.showToast(`正在下载文件${t}: ${o}%`, 3e3, "topRight", i)) : (w.isDeveloperMode() && console.log(`正在下载文件 ${t}: ${n} bytes`), x.showToast(`正在下载文件 ${t}: ${Math.floor(n / 1024)} KB`, 3e3, "topRight", i));
  }
  /**
   * 通过 HEAD 请求获取远程文件大小 (只有node环境才能用)
   * @param {string} url
   * @returns {Promise<number|null>}
   */
  async getFileSize(e) {
    return this.detectPlatform() !== "node" ? (console.warn(`[WhichWayFile] getFileSize is not supported in ${this.detectPlatform()} environment`), null) : new Promise((t, i) => {
      const r = (e.startsWith("https") ? require("https") : require("http")).request(e, { method: "HEAD", headers: { "User-Agent": "AppleWebkit" } }, (o) => {
        o.resume();
        const a = o.headers["content-length"];
        t(a ? parseInt(a, 10) : null);
      });
      r.setTimeout?.(5e3, () => r.destroy(new Error("HEAD request timeout"))), r.on("error", i), r.end();
    });
  }
  /**
   * 判断文件是否存在
   * @param { string } path 路径
   * @param {"file" | "folder" | "any"} [type = "any"] 检查类型
   *
   * @returns {Promise<boolean>}
   */
  async exsitFile(e, t = "any") {
    return e = this.compilePath(e), t === "file" ? await l.promises.checkFile(e) > 0 : t === "folder" ? await l.promises.checkDir(e) > 0 : await l.promises.checkFile(e) > 0 || await l.promises.checkDir(e) > 0;
  }
  /**
   * 创建文件夹
   * @param { string } path 路径
   *
   * @returns {Promise<void>}
   */
  async createFolder(e) {
    return e = this.compilePath(e), await l.promises.createDir(e);
  }
  /**
   * @typedef {Object} FileItem
   * @property {string} name - 文件名
   * @property {string} path - 完整路径
   */
  /**
   * @typedef {Object} FolderItem
   * @property {string} name - 文件夹名
   * @property {string} path - 完整路径
   * @property {FileItem[]} files - **直接子文件**列表（不含子文件夹中的文件）
   * @property {FolderItem[]} folders - **子文件夹**列表（递归结构，受 `step` 限制）
   */
  /**
   * 获取指定路径下的文件树结构
   *
   * @param {string} path - 起始目录路径
   * @param {number} [step=3] - 递归深度（文件夹嵌套层数），默认 3；0 表示不递归子文件夹
   * @returns {Promise<{ files: FileItem[], folders: FolderItem[] }>}
   */
  async getFileTree(e, t = 3) {
    e = this.compilePath(e);
    try {
      return await this.scanDir(e, t);
    } catch (i) {
      return console.warn(`[WhichWayFile] Failed to get file list of "${e}": ${i.message}`), { files: [], folders: [] };
    }
  }
  /**
   * 递归扫描目录的 worker：**每个目录只会被 getFileList 列一次**。
   *
   * 原实现对每个子目录都要列两次（先取该子目录的直接文件，再在递归时把同一目录
   * 又列一遍），IPC 与 readdir/stat 开销翻倍。这里改为一次列举后同时产出
   * 「直接文件」与「子目录树」，扫描开销减半。
   *
   * @param {string} path 起始目录
   * @param {number} step 剩余递归深度，0 表示只取本层文件、不再进入子目录
   * @returns {Promise<{ files: FileItem[], folders: FolderItem[] }>}
   */
  async scanDir(e, t) {
    const i = (s, d) => s.endsWith("/") ? s + d : s + "/" + d, [n, r] = await l.promises.getFileList(e), o = r.map((s) => ({
      name: s,
      path: i(e, s)
    })), a = [];
    if (n.length === 0 || t <= 0) return { files: o, folders: a };
    const m = 16;
    let c = 0;
    const f = new Array(n.length), h = Array.from({ length: Math.min(m, n.length) }, async () => {
      for (; ; ) {
        const s = c++;
        if (s >= n.length) return;
        try {
          f[s] = await this.scanDir(i(e, n[s]), t - 1);
        } catch (d) {
          console.warn(`[WhichWayFile] Failed to scan subdirectory "${n[s]}": ${d?.message ?? d}`), f[s] = { files: [], folders: [] };
        }
      }
    });
    await Promise.all(h);
    for (let s = 0; s < n.length; s++)
      a.push({
        name: n[s],
        path: i(e, n[s]),
        files: f[s].files,
        folders: f[s].folders
      });
    return { files: o, folders: a };
  }
  /**
   * 单层目录扫描：仅返回直接子目录名，不递归。
   * 用于类似"src:packs/character/"这种只需要目录列表、不需要递归进入子目录的场景，
   * 比 getFileTree 省一半以上的 IPC。
   * @param {string} path
   * @returns {Promise<string[]>}
   */
  async listDirNames(e) {
    e = this.compilePath(e);
    const [t] = await l.promises.getFileList(e);
    return t;
  }
  /**
   * 读取文件内容,会自动解析json文件
   * @param {string} path 文件路径
   */
  async readFile(e) {
    e = this.compilePath(e);
    const t = this.getFileExtension(e);
    if (["json", "txt"].includes(t)) {
      const i = await l.promises.readFileAsText(e);
      return t == "json" ? JSON.parse(i) : i;
    }
    return await l.promises.readFile(e);
  }
  /**
   * 获取要读取的文件的扩展名
   * @param {string} path 路径
   *
   * @returns {string}
   */
  getFileExtension(e) {
    const t = e.lastIndexOf(".");
    return t == -1 ? (console.warn(`"${e}" has no file extension`), "") : e.slice(t + 1);
  }
  /**
   * 写入Json文件
   * @param {any} obj 内容
   * @param {string} path 文件路径
   * @param {string} [name] 文件名
   */
  writeFileAsJson(e, t, i) {
    t = this.compilePath(t);
    try {
      const n = JSON.stringify(e, null, 2);
      return l.promises.writeFile(n, t, i);
    } catch (n) {
      return Promise.reject(new Error(`Failed to serialize object to JSON: ${n}`));
    }
  }
  /**
   * 移除文件扩展名
   * @param {string} str 文件名
   *
   * @returns {string}
   */
  removeExt(e) {
    const t = e.lastIndexOf(".");
    return t == -1 ? e : e.slice(0, t);
  }
  /**
   * 加载CSS文件
   * @param {string} path 文件路径
   */
  loadCSS(e) {
    e = this.compilePath(e);
    const t = document.createElement("link");
    t.rel = "stylesheet", t.href = e, document.head.appendChild(t);
  }
  /**
   * 自动加载扩展内的css文件
   */
  async autoLoadCSS() {
    const { files: e } = await this.getFileTree("css:", 0), t = [];
    e.forEach((i) => {
      i.name.endsWith(".css") && (this.loadCSS(i.path), t.push(i.name));
    }), w.isDeveloperMode() && console.log(`[WhichWayFile] Auto loaded CSS files: ${t.join(", ")}`);
  }
}
const F = new P();
p({
  name: "WhichWayFile_dev",
  fn: () => {
    window.whichWayFile = F;
  }
});
window.whichWay.register("file", F);
export {
  F as whichWayFile
};

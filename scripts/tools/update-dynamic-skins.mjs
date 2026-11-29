/**
 * 补齐缺失的「动态皮肤」（Spine 模型）资源：dynamicSkin/illust/[干员]/[皮肤]/
 * 下的 .atlas + .png（可能不止一页）+ .skel/.json。
 *
 * 为什么单独一个脚本，而不是塞进 update-skins.mjs：
 *   静态皮肤来自 PRTS / yuanyan3060 备份仓库，那边是「一张图一个文件」的目录清单；
 *   动态皮肤是 Spine 三件套，只有 Ark-Models 有，目录与命名规则完全不同，而且缺件的
 *   判据是「atlas + 骨骼 + atlas 声明的每一页纹理」，只按文件数对账会漏掉第 2 页。
 *   两边共用的只有「怎么从远端安全地拿一个文件」，已抽到 scripts/tools/lib/arknight-remote.mjs。
 *
 * 远端：https://github.com/isHarryh/Ark-Models 的 models_illust/（含时装）。
 *   仓库根的 models_data.json 是官方数据集：type 为 DynIllust 的条目给出模型目录名与
 *   文件名清单。脚本先取它当索引（缓存 7 天，--refresh-index 强制重取），再按缺什么下什么。
 *
 * 命名规则（下载后就地改成**本地约定**，不照抄远端文件名）：
 *   本地文件名 = 游戏 skin_table 的 dynIllustId / spDynIllustId 去掉「#」，
 *   也就是 dynamicConfig.js 里每个条目的 name。例：
 *     远端 models_illust/dyn_illust_1013_chen2_boc#6/dyn_illust_char_1013_chen2_boc#6.png
 *     本地 dynamicSkin/illust/char_1013_chen2/万重山/dyn_illust_char_1013_chen2_boc6.png
 *   纹理页（atlas 里声明的那几行）只去掉「#」，前缀保持远端原样 —— 年 的经典形象 atlas 叫
 *   dyn_illust_char_2014_nian2、首帧却是 ..._nian.png，按 stem 改前缀会把首尾两帧改成同一个名字。
 *   下载下来的 atlas 会一并按这套页名改写，否则 Spine 会去找一个不存在的 png。
 *
 * 只补不覆盖：已存在的文件一律不动；远端没有的（sp_* 异格、作者自制/改名的模型）只报告，
 *   退出码只反映「下载/校验失败」，这些仓库里注定没有的项不会让脚本退出非 0。
 *
 * 补全范围不止 dynamicConfig：远端有、配置里还没有的动皮也会被发现并补齐（--no-discover 关掉）。
 *   - 范围只到「本扩展已收录的干员」：image/illustration/character 有立绘、dynamicSkin/illust 有目录、
 *     或 dynamicConfig 里配过的干员。其它干员的模型一律不碰。
 *   - 皮肤名：DEFAULT 组的模型就是「经典形象」；其余查 json/arknight/skin_table.json 的
 *     displaySkin.skinName，再按 image/illustration/skin/{干员}/ 里的真实文件名对齐 —— 规则与运行期
 *     spineWork.getStaticSkinFileName 的「短名 + 后缀」一致，所以作者写的「夏卉」会认成「夏卉 FA137」，
 *     不会被当成一条新动皮重复下载。
 *   - 同一个模型已经挂在别的皮肤名下（陈的经典形象模型被配成「重装芯片」）、或本地已有同名模型，
 *     都不重复下载，只在报告里点名。
 * 新补的动皮会顺手往 src/skin/dynamicConfig.js 里补一条默认配置（--no-config 关掉）：
 *   name 取远端 atlas 名去掉 #，其余参数用下面的 DEFAULT_ENTRY（那只是占位值，位置/缩放/背景要按
 *   实际立绘画再调）。字符块已存在时插进那个块里，不会产生重复的干员键；写盘前会把整段配置按
 *   运行期同一套切法重新求值一遍，解析不过就一个字节都不写。--dry-run 时资源与配置都只预览。
 * ⚠ 配置里写了 json: true 的模型（骨骼是 JSON 而非二进制 .skel）在本仓库只有 .skel，
 *   脚本不会把 .skel 改名成 .json 冒充（运行期按配置去找 .json，装了也用不上），只报出来。
 * 下载的是仓库里的原图，不做缩放/量化（图谱里的页尺寸与 UV 都按原图算，落盘即能播；
 *   要再压体积请自己跑 compress-skin.mjs —— 注意它默认会把长边缩到 1280，会糊掉纹理）。
 *
 * 用法：
 *   node scripts/tools/update-dynamic-skins.mjs --dry-run                    # 只体检并打印缺口（含配置里没有的）
 *   node scripts/tools/update-dynamic-skins.mjs                              # 补齐全部缺口，并写回默认配置
 *   node scripts/tools/update-dynamic-skins.mjs --no-discover                # 只补 dynamicConfig 里已有的条目（旧行为）
 *   node scripts/tools/update-dynamic-skins.mjs --no-config                  # 只下资源，不动 src/skin/dynamicConfig.js
 *   node scripts/tools/update-dynamic-skins.mjs --ids char_1013_chen2        # 只补某几个干员
 *   node scripts/tools/update-dynamic-skins.mjs --skins 经典形象 --dry-run    # 只补某几个皮肤名
 *   node scripts/tools/update-dynamic-skins.mjs --github-raw "https://ghproxy.harryh.cn/?q={url}"
 *
 * 国内直连 raw.githubusercontent.com 常常不通，两种办法二选一：
 *   --github-raw "https://ghproxy.harryh.cn/?q={url}"（仓库 README 给的 Cloudflare 镜像；路径式
 *   镜像则直接填前缀，如 --github-raw https://gh-proxy.com/https://raw.githubusercontent.com），
 *   或 --proxy http://127.0.0.1:7890（本地代理软件提供的 HTTP 端口）。
 *
 * 参数：--ids 逗号分隔干员id、--skins 逗号分隔皮肤名（同时给取交集）、
 *   --limit 本次最多补几个模型(0=不限)、--delay 每个请求间隔毫秒、--jobs 并发模型数(1~3)、
 *   --out 动态立绘根目录、--config 动态皮肤配置、--cache 缓存目录（默认 scripts/cache）、
 *   --repo 仓库、--ref 分支、--github-raw raw 前缀或含 {url} 的镜像模板、
 *   --timeout 单请求毫秒、--retry 重试次数、--proxy HTTP(S) 代理（默认读 HTTPS_PROXY / HTTP_PROXY）、
 *   --max-age 索引缓存天数、--refresh-index 强制重取索引、--dry-run 只预览；
 *   --offline 一个请求都不发（只做本地体检，缺口只列出来、不解析远端；自动补全同时关闭）、
 *   --no-discover 关掉远端补全（只补配置里已有的条目）、--no-config 不往 dynamicConfig 补默认配置、
 *   --gamedata 明日方舟 skin_table.json 路径（自动补全用它把模型对到皮肤名）。
 *
 * 落盘后不必清缓存：动态皮肤是启动时按 dynamicConfig 的 name 直接拼地址去取的，
 *   不经过 json/cache/skin.json 那套磁盘扫描。重启游戏即可看到；构建时 dynamicSkin/
 *   由 vite-plugin-static-copy 原样复制到产物目录。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PNG_MAGIC, createRemoteAssets, fmt, parseProxy, sleep } from "./lib/arknight-remote.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)); // .../scripts/tools
const ROOT = path.dirname(path.dirname(HERE)); // 扩展包根目录

// ---------- 参数 ----------
const argv = process.argv.slice(2);
const getFlag = name => argv.includes("--" + name);
const getOpt = (name, def) => {
	const i = argv.indexOf("--" + name);
	return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : def;
};

const REPO = String(getOpt("repo", "isHarryh/Ark-Models"));
const REF = String(getOpt("ref", "main"));
const RAW_OPT = String(getOpt("github-raw", "https://raw.githubusercontent.com")).replace(/\/+$/, "");
//GitHub 直连不稳时走代理；未显式给 --proxy 时沿用 curl 那套环境变量
const PROXY = parseProxy(getOpt("proxy", process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || ""));
const OUT = path.resolve(getOpt("out", path.join(ROOT, "dynamicSkin", "illust")));
const BG_DIR = path.join(path.dirname(OUT), "background");
const CONFIG = path.resolve(getOpt("config", path.join(ROOT, "src", "skin", "dynamicConfig.js")));
/** 立绘目录与静皮目录：自动补全靠它们判断「这个干员我们有没有」「动皮键对的是哪张静皮」 */
const PORTRAIT_DIR = path.join(ROOT, "image", "illustration", "character");
const SKIN_DIR = path.join(ROOT, "image", "illustration", "skin");
/** 明日方舟皮肤表：远端模型名 → 皮肤中文名（DEFAULT 组不用查，直接是「经典形象」） */
const SKIN_TABLE = path.resolve(getOpt("gamedata", path.join(ROOT, "json", "arknight", "skin_table.json")));
const CACHE = path.resolve(getOpt("cache", path.join(path.dirname(HERE), "cache")));
const INDEX_FILE = path.join(CACHE, "github_dynskin_index.json");
/** 索引缓存的形状版本：模型字段增减时 +1，老缓存自动重取（不然新字段永远是 undefined） */
const INDEX_SCHEMA = 2;

const DRY = getFlag("dry-run");
const OFFLINE = getFlag("offline");
const REFRESH_INDEX = getFlag("refresh-index");
const MAX_AGE_DAYS = parseFloat(getOpt("max-age", "7"));
const TIMEOUT = parseInt(getOpt("timeout", "60000"), 10);
const RETRY = parseInt(getOpt("retry", "2"), 10);
const DELAY = parseInt(getOpt("delay", "400"), 10);
const JOBS = Math.max(1, Math.min(3, parseInt(getOpt("jobs", "1"), 10) || 1));
const LIMIT = parseInt(getOpt("limit", "0"), 10) || 0;
const IDS = parseList(getOpt("ids", ""));
const SKINS = parseList(getOpt("skins", ""));
/** 关掉「远端有、配置里没有」的自动补全：只补 dynamicConfig 里已经列出的条目（旧行为） */
const NO_DISCOVER = getFlag("no-discover");
/** 只下资源，不往 src/skin/dynamicConfig.js 里补默认配置 */
const NO_CONFIG = getFlag("no-config");

/** 一眼能看出是这个脚本在拉资源，方便仓库/CDN 的访问日志归类 */
const UA = "WhichWay-dynskin-sync (+noname extension: ShiZhiXiang)";
/** 仓库里放动态立绘的目录（models_data.json 的 storageDirectory.DynIllust 就是这个值） */
const REMOTE_DIR = "models_illust";
/** raw 前缀里允许用 {url} 占位：Cloudflare 一类镜像是 ?q=<原地址> 的查询式转发，不是路径式前缀 */
const RAW_TEMPLATE = RAW_OPT.includes("{url}");

/** 动皮条目里的「经典形象」：图在立绘目录，静皮目录里没有这个文件 */
const CLASSIC_SKIN = "经典形象";
/** 立绘/静皮目录里认哪些扩展名（与引擎 png > jpg > jpeg 的口径一致） */
const IMAGE_EXT = /\.(png|jpe?g)$/i;
/**
 * 自动补进 dynamicConfig 的默认参数：只是「先让它能播」的占位值，
 * 位置/缩放/背景必须按实际立绘画再调（作者手调的条目也是这么来的）。
 * name 不在这里 —— 它取远端 atlas 文件名（去掉 #），每条不同。
 */
const DEFAULT_ENTRY = {
	x: [0, 0.48],
	y: [0, -0.69],
	scale: 0.21,
	version: "3.8",
	action: ["Idle", "Special", "Interact"],
	speed: 1,
	alpha: true,
	background: "场景_青穰",
};
/** 模板模式下真正的源固定是官方 raw —— 镜像只是把整条地址转发出去；非模板模式下它就是前缀本身 */
const RAW = RAW_TEMPLATE ? "https://raw.githubusercontent.com" : RAW_OPT;

function parseList(raw) {
	return String(raw ?? "")
		.split(/[,\s]+/)
		.filter(Boolean);
}

/** 日志里的相对路径统一用 /，与仓库里其它脚本的输出保持一致 */
function rel(file) {
	return path.relative(ROOT, file).split(path.sep).join("/");
}

function firstLine(e) {
	return String(e?.message ?? e).split("\n")[0];
}

/**
 * 远端访问（代理 / 超时 / 重试）统一走 scripts/tools/lib/arknight-remote.mjs。
 * 本脚本只用它的 fetchBytes：下载地址由下面的 rawUrl 自己拼，因为还要支持 {url} 模板镜像；
 * origin 在这里只是个占位，PRTS 那套 assetUrl / loadIndex 一次都不会调用。
 */
const remote = createRemoteAssets({
	origin: RAW,
	proxy: PROXY,
	cacheDir: CACHE,
	rootDir: ROOT,
	timeout: TIMEOUT,
	retry: RETRY,
	refreshIndex: REFRESH_INDEX,
	ua: UA,
});
const { fetchBytes, proxyLabel } = remote;

/** 拼远端文件地址。路径逐段编码：资产名里有「#」，不编码会被当成 URL 片段，请求会打到半个路径上 */
function rawUrl(pathname) {
	const base = RAW + "/" + REPO + "/" + REF + "/" + pathname.split("/").map(encodeURIComponent).join("/");
	return RAW_TEMPLATE ? RAW_OPT.replace("{url}", encodeURIComponent(base)) : base;
}

/**
 * 读 src/skin/dynamicConfig.js 里的动态皮肤表。
 * 不能直接 import：这个模块 import 了 noname 与 ../file.js，结尾还要摸 window / whichWayFile。
 * 所以按 let data = { … } 切出那个纯数据对象字面量再求值 —— 它里面只有字符串/数字/数组/对象，
 * 没有函数调用。
 * ⚠ 文件结构变了（没有 let data = { 或收尾的 };）时这里会直接抛错，不会静默少算条目。
 */
function loadConfigEntries() {
	const data = parseConfigText(fs.readFileSync(CONFIG, "utf8"));
	const entries = [];
	for (const char of Object.keys(data)) {
		const skins = data[char] ?? {};
		for (const skin of Object.keys(skins)) {
			const cfg = skins[skin];
			if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) {
				console.warn("  ! " + char + "/" + skin + " 不是对象（配置写错了？），跳过");
				continue;
			}
			if (!cfg.name) {
				console.warn("  ! " + char + "/" + skin + " 没有 name，跳过（运行期同样取不到模型）");
				continue;
			}
			//只收条目自己的 name：动作层（gongji / chuchang / teshu）里就算写了 name，
			//运行期也还是用主模型的 skelUrl/atlasUrl（见 src/skin/spineWork.js 的 playAction），
			//那套文件永远不会被加载，收进来只会平白多出下不完的缺口
			entries.push({ char: char, skin: skin, stem: String(cfg.name), json: !!cfg.json, background: typeof cfg.background === "string" ? cfg.background : "" });
		}
	}
	return entries;
}

// ---------- 自动补全：远端有、dynamicConfig 里还没有的动皮 ----------

/**
 * 按运行期 dynamicConfig.js 自己的切法（`let data = {` … `\n};`）把配置对象求出来。
 * 文件结构一变这里就抛错，不会静默少算条目。
 * @param {string} text 配置文件全文
 */
function parseConfigText(text) {
	const marker = text.indexOf("let data = {");
	if (marker < 0) throw new Error("无法从 " + rel(CONFIG) + " 里定位 `let data = {`（文件结构调整后要同步改脚本）");
	const bodyStart = marker + "let data = ".length;
	const bodyEnd = text.indexOf("\n};", bodyStart);
	if (bodyEnd < 0) throw new Error("无法从 " + rel(CONFIG) + " 里定位配置对象的收尾 `\\n};`（文件结构调整后要同步改脚本）");
	return new Function("return (" + text.slice(bodyStart, bodyEnd + 2) + ");")();
}

/** 一行里的花括号净增量：跳过字符串、模板字面量与行注释（正文里没有跨行块注释） */
function braceDelta(line) {
	let depth = 0;
	let quote = "";
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quote) {
			if (ch === "\\") i++;
			else if (ch === quote) quote = "";
			continue;
		}
		if (ch === '"' || ch === "'" || ch === "`") quote = ch;
		else if (ch === "/" && line[i + 1] === "/") break;
		else if (ch === "{") depth++;
		else if (ch === "}") depth--;
	}
	return depth;
}

/**
 * 定位配置对象的边界，以及每个干员块的收尾行偏移。
 *
 * 用「按行的花括号深度」扫而不是解析后重新序列化：这个文件是人手维护的（每个干员前有中文注释、
 * 参数顺序是作者调的），重写会把注释与排版全冲掉。行扫描的前提是「一行最多引入一层括号」，
 * 现有正文满足（没有跨行块注释、也没有多括号同行）；万一哪天不满足，下面的写盘校验会拒绝写入。
 *
 * @param {string} text
 * @returns {{dataEnd:number, blocks:Map<string,{closeAt:number}>}}
 */
function scanConfigLayout(text) {
	const marker = text.indexOf("let data = {");
	const bodyStart = marker < 0 ? -1 : marker + "let data = ".length;
	const dataEnd = bodyStart < 0 ? -1 : text.indexOf("\n};", bodyStart);
	if (bodyStart < 0 || dataEnd < 0) throw new Error("配置结构不符合预期（找不到 `let data = {` … `\\n};`），拒绝写入");

	//只扫数据对象本身：文件开头还有一堆函数与字符串，把它们的括号也算进来只会让深度对不上
	const blocks = new Map();
	let depth = 0;
	let openChar = "";
	let offset = bodyStart;
	for (const raw of text.slice(bodyStart, dataEnd).split("\n")) {
		const start = offset;
		offset += raw.length + 1; //+1 是换行符（CRLF 时 \r 在 raw 末尾，下面按行尾匹配时去掉）
		const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
		const before = depth;
		depth += braceDelta(line);
		if (before === 1 && depth === 2) {
			const match = /^\t(?:"([^"]+)"|'([^']+)'|([^\s:][^:]*?))\s*:\s*\{\s*$/.exec(line);
			if (match) openChar = match[1] ?? match[2] ?? match[3];
		} else if (before === 2 && depth === 1 && openChar) {
			blocks.set(openChar, { closeAt: start });
			openChar = "";
		}
	}
	//数据对象最外层的 `{` 到不了收尾 `};`（那行不在切片里），所以正常情况收尾深度正好是 1；
	//不是 1 说明正文里有跨行字符串/块注释一类「按行数括号」算不动的东西，宁可拒绝写入
	if (depth !== 1) throw new Error("配置正文的括号层级不符合预期（收尾深度 " + depth + " ≠ 1），拒绝写入");
	return { dataEnd: dataEnd, blocks: blocks };
}

/** 属性名：中文/字母/下划线/美元符号开头且只含标识符字符时按文件现有风格裸写，否则加引号 */
function propKey(key) {
	return /^[A-Za-z_$\u4e00-\u9fa5][0-9A-Za-z_$\u4e00-\u9fa5]*$/.test(key) ? key : JSON.stringify(key);
}

/** 值序列化：只覆盖 DEFAULT_ENTRY 用到的几种形态（数字、布尔、字符串、数组） */
function renderValue(value) {
	if (Array.isArray(value)) return "[" + value.map(renderValue).join(", ") + "]";
	if (typeof value === "string") return JSON.stringify(value);
	return String(value);
}

/**
 * 一条皮肤配置的文本（逐行，缩进由调用方给）。
 * background 用反引号：与文件里现有条目同一写法（模板字面量求值出来就是个字符串）。
 * @param {{skin:string, stem:string}} entry
 * @param {string} indent
 */
function renderSkinEntry(entry, indent) {
	const lines = [indent + "// 自动补全：位置/缩放/背景是默认值，请按实际立绘画调整"];
	lines.push(indent + propKey(entry.skin) + ": {");
	lines.push(indent + "\tname: " + JSON.stringify(entry.stem) + ",");
	for (const key of ["x", "y", "scale", "version", "action", "speed", "alpha"]) lines.push(indent + "\t" + key + ": " + renderValue(DEFAULT_ENTRY[key]) + ",");
	lines.push(indent + "\tbackground: " + "`" + DEFAULT_ENTRY.background + "`,");
	lines.push(indent + "},");
	return lines;
}

/**
 * 把自动补全的条目写回 src/skin/dynamicConfig.js。
 *
 * 三条硬约束（任一条不满足就整批不写，宁可少写也不写出半份配置）：
 *   ① 只插不删：原有条目的文本一个字节都不动；干员块已存在时插进那个块里，绝不产生重复的干员键
 *      （JS 对象里重复键后写的会顶掉先写的，等于把作者调的参数整块删掉）；
 *   ② 写盘前把新文本按运行期同一套切法重新求值，逐条核对新增条目在、原有条目一个不少；
 *   ③ 同目录 tmp → rename 原子替换，构建/游戏不会读到半份源码。
 *
 * @param {Array<{char:string, skin:string, stem:string, charName?:string}>} additions
 * @returns {{added:Array, file:string}}
 */
function appendConfigEntries(additions) {
	const file = CONFIG;
	const text = fs.readFileSync(file, "utf8");
	const eol = text.includes("\r\n") ? "\r\n" : "\n";
	const layout = scanConfigLayout(text);
	const before = parseConfigText(text);

	/** 已经存在的键不重复写：后写的同键条目会把作者原来那条顶掉 */
	const pending = [];
	const skipped = [];
	for (const entry of additions) {
		if (Object.prototype.hasOwnProperty.call(before[entry.char] ?? {}, entry.skin)) skipped.push(entry);
		else pending.push(entry);
	}
	if (skipped.length) console.log("  ! 配置里已经有这些条目，跳过写入：" + skipped.map(entry => entry.char + "/" + entry.skin).join(", "));
	if (!pending.length) return { added: [], file: file };

	const byChar = new Map();
	for (const entry of pending) {
		const list = byChar.get(entry.char) ?? [];
		list.push(entry);
		byChar.set(entry.char, list);
	}

	/** 干员块收尾行偏移 → 插进块里的行；没有块的干员排到配置对象末尾 */
	const inside = new Map();
	const tail = [];
	for (const [char, list] of byChar) {
		const block = layout.blocks.get(char);
		if (block) {
			const lines = [];
			for (const entry of list) lines.push(...renderSkinEntry(entry, "\t\t"));
			inside.set(block.closeAt, lines);
			continue;
		}
		//扫不到块不等于没有块：配置里已经有这个干员就必须停下，否则会写出重复键把原块顶掉
		if (before[char]) throw new Error("配置里已有 " + char + " 这个干员块，但没定位到它的收尾行（排版变了？），拒绝写入重复键");
		tail.push("\t// " + (list[0].charName || char) + "（动皮自动补全，参数待调整）");
		tail.push("\t" + propKey(char) + ": {");
		for (const entry of list) tail.push(...renderSkinEntry(entry, "\t\t"));
		tail.push("\t},");
	}

	/** 偏移从大到小逐个插入：前面的插入不会改变后面插入点的位置 */
	const chunks = [...inside.entries()].map(([at, lines]) => [at, lines.join(eol) + eol]);
	//收尾 `};` 的偏移取的是那个 LF（CRLF 文件里 CR 在它前面）：插在 LF 之后，别把 `\r\n` 拆成两半
	if (tail.length) chunks.push([layout.dataEnd + 1, tail.join(eol) + eol]);
	let next = text;
	for (const [at, payload] of chunks.sort((a, b) => b[0] - a[0])) next = next.slice(0, at) + payload + next.slice(at);

	const after = parseConfigText(next);
	for (const entry of pending) {
		if (after?.[entry.char]?.[entry.skin]?.name !== entry.stem) throw new Error("写入校验失败：" + entry.char + "/" + entry.skin + " 没按预期出现在新配置里，未写盘");
	}
	for (const char of Object.keys(before)) {
		for (const skin of Object.keys(before[char] ?? {})) {
			if (after?.[char]?.[skin]?.name !== before[char][skin]?.name) throw new Error("写入校验失败：原有条目 " + char + "/" + skin + " 被破坏了，未写盘");
		}
	}

	const tmp = file + "." + process.pid + ".tmp";
	try {
		fs.writeFileSync(tmp, next);
		fs.renameSync(tmp, file);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
	return { added: pending, file: file };
}

/**
 * 把自动补全的条目落到配置里。--dry-run / --no-config 只打印，不动源码。
 * @param {Array} additions
 * @returns {number} 实际写入条数
 */
function flushConfig(additions) {
	const list = [...additions].sort((a, b) => a.char.localeCompare(b.char) || a.skin.localeCompare(b.skin));
	if (!list.length) return 0;
	const label = list.length + " 条";
	if (NO_CONFIG) {
		console.log("\n还有 " + label + " 配置里没有的动皮，但 --no-config 不写配置：");
		for (const entry of list) console.log("  · " + entry.char + "/" + entry.skin + '  name: "' + entry.stem + '"');
		return 0;
	}
	if (DRY) {
		console.log("\n[dry-run] 会往 " + rel(CONFIG) + " 追加 " + label + " 默认配置：");
		for (const entry of list) console.log("  · " + entry.char + "/" + entry.skin + '  name: "' + entry.stem + '"');
		return 0;
	}
	const result = appendConfigEntries(list);
	if (result.added.length) {
		console.log("\n配置：" + rel(result.file) + " 已追加 " + result.added.length + " 条默认参数（位置/缩放/背景是占位值，记得按实际立绘画调）：");
		for (const entry of result.added) console.log("  + " + entry.char + "/" + entry.skin + '  name: "' + entry.stem + '"');
	}
	return result.added.length;
}

/** 远端有、但轮不到下载的那些：一并说清原因，省得去翻逐条输出 */
function reportDiscovery(discovery) {
	const configured = discovery.skipped.filter(item => item.kind === "configured");
	const blocked = discovery.skipped.filter(item => item.kind !== "configured");
	if (configured.length) console.log("  另有 " + configured.length + " 个远端模型在配置里已经用过（或挂在别的皮肤名下），不重复下载");
	if (blocked.length) {
		console.log("\n远端有、这轮补不了的 " + blocked.length + " 个：");
		for (const item of blocked) console.log("  - " + item.char + " " + item.assetId + "：" + item.reason);
	}
	if (discovery.outside.length) console.log("\n另有 " + discovery.outside.length + " 个远端模型不属于本扩展的干员，未处理");
}

/** 目录里的图片文件名（去扩展名）；目录不存在按空集合处理 */
function imageStems(dir) {
	const set = new Set();
	try {
		for (const name of fs.readdirSync(dir)) if (IMAGE_EXT.test(name)) set.add(name.replace(IMAGE_EXT, ""));
	} catch {
		//目录不在就当作没有：动皮体检不靠它，只有自动补全用它对齐皮肤名
	}
	return set;
}

/** 干员id → 静皮目录里真实存在的皮肤名（去扩展名），口径同 whichWayFile.initSkinFileIndex */
function localStaticSkins() {
	const map = new Map();
	let dirents = [];
	try {
		dirents = fs.readdirSync(SKIN_DIR, { withFileTypes: true });
	} catch {
		return map;
	}
	for (const dirent of dirents) if (dirent.isDirectory()) map.set(dirent.name, imageStems(path.join(SKIN_DIR, dirent.name)));
	return map;
}

/** 本扩展已收录的干员：有立绘 ∪ 已有动皮目录 ∪ 已在 dynamicConfig 里配过 */
function localRoster(configEntries) {
	const roster = new Set(configEntries.map(entry => entry.char));
	for (const name of imageStems(PORTRAIT_DIR)) roster.add(name);
	try {
		for (const dirent of fs.readdirSync(OUT, { withFileTypes: true })) if (dirent.isDirectory()) roster.add(dirent.name);
	} catch {
		//目标目录还不存在（第一次跑）：立绘与配置已经够判断范围
	}
	return roster;
}

/**
 * 明日方舟皮肤表里「动皮 id → 皮肤中文名」。
 * 表缺失/过期只影响自动补全的皮肤名对齐，不影响配置里已有条目的体检与下载。
 */
function loadDynSkinNames() {
	const map = new Map();
	if (!fs.existsSync(SKIN_TABLE)) {
		console.warn("  ! 找不到 " + rel(SKIN_TABLE) + "：自动补全无法把远端模型对到皮肤名（先跑 update-arknight-data.bat）");
		return map;
	}
	let table;
	try {
		table = JSON.parse(fs.readFileSync(SKIN_TABLE, "utf8"));
	} catch (e) {
		console.warn("  ! " + rel(SKIN_TABLE) + " 不是合法 JSON（" + firstLine(e) + "），跳过自动补全的皮肤名对齐");
		return map;
	}
	for (const skinId of Object.keys(table?.charSkins ?? {})) {
		const skin = table.charSkins[skinId];
		for (const id of [skin?.dynIllustId, skin?.spDynIllustId]) {
			if (!id) continue;
			const name = skin?.displaySkin?.skinName;
			//同一条动皮被多张皮肤引用时取第一条（与 update-skins.mjs 的「同组取第一条」一致）
			if (name && !map.has(norm(id))) map.set(norm(id), name);
		}
	}
	return map;
}

/**
 * 远端模型名 → 皮肤中文名。
 * 先按归一化后的完整名查 skin_table；查不到再容忍仓库里真实存在的一种写法：远端把末尾的 `#n` 省掉了
 * （dyn_illust_4087_ines_ambiencesynesthesia ↔ 表里的 dyn_illust_char_4087_ines_ambienceSynesthesia#5）。
 * 只认「剩下的是 _数字 或 数字」这一种差异，且必须唯一命中 —— 别的对不上就是不猜。
 */
function dynSkinNameOf(model, stem, dynSkinNames) {
	const exact = dynSkinNames.get(norm(model.assetId)) ?? dynSkinNames.get(norm(stem));
	if (exact) return exact;
	const wanted = norm(model.assetId);
	const hits = [...dynSkinNames.entries()].filter(([key]) => key.startsWith(wanted) && /^_?\d+$/.test(key.slice(wanted.length)));
	return hits.length === 1 ? hits[0][1] : undefined;
}

/**
 * 动皮键 → 它对应的那张静皮（真实文件名，去扩展名）。
 * 规则与运行期 spineWork.getStaticSkinFileName 一致：先全名，再「短名 + 后缀」，最后试反方向截断。
 * 顺序反了会把「夏卉」和「夏卉 FA137」认成两张皮，自动补全就会给同一张皮再下一份。
 */
function staticSkinOf(char, key, staticSkins) {
	if (key === CLASSIC_SKIN) return CLASSIC_SKIN;
	const files = staticSkins.get(char);
	if (!files || !files.size) return undefined;
	if (files.has(key)) return key;
	const candidates = [...files].filter(name => name !== CLASSIC_SKIN && name.startsWith(key));
	if (candidates.length) return candidates.sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0))[0];
	const shortened = key.replace(/(?:\s|_|\d).*$/, "");
	if (shortened && shortened !== key && files.has(shortened)) return shortened;
	return undefined;
}

/**
 * 远端有、dynamicConfig 里还没有的动皮。
 *
 * 「已经配过」用两条独立判据，缺一条都会重复下载：
 *   ① 同一张静皮已经配过（夏卉 / 夏卉 FA137、悠然假日 / 悠然假日 HD79 是同一张皮）；
 *   ② 这个模型本身挂在别的皮肤名下（陈的经典形象模型被作者配成「重装芯片」、年的 ..._nian2 是改名来的）。
 *
 * @param {Array} configEntries dynamicConfig 里已有的条目
 * @param {Array} models 远端 DynIllust 模型清单
 * @returns {{entries:Array, skipped:Array, outside:string[]}}
 */
function discoverModels(configEntries, models) {
	const roster = localRoster(configEntries);
	const staticSkins = localStaticSkins();
	const dynSkinNames = loadDynSkinNames();
	const byChar = new Map();
	for (const entry of configEntries) {
		const list = byChar.get(entry.char) ?? [];
		list.push(entry);
		byChar.set(entry.char, list);
	}
	//长名优先：char_1012_skadi 与 char_1012_skadi2 是两名干员，短名先命中会把后者算到前者头上
	const rosterBare = [...roster]
		.filter(id => id.startsWith("char_"))
		.map(id => id.slice("char_".length))
		.sort((a, b) => b.length - a.length);

	const found = [];
	const skipped = [];
	const outside = [];
	for (const model of models) {
		const rest = String(model.assetId).replace(/^sp_dyn_illust_/, "").replace(/^dyn_illust_/, "");
		let bare = "";
		for (const id of rosterBare) {
			if (rest === id || rest.startsWith(id + "_") || rest.startsWith(id + "#")) {
				bare = id;
				break;
			}
		}
		if (!bare) {
			outside.push(model.assetId);
			continue;
		}
		const char = "char_" + bare;
		const stem = String(model.files?.[".atlas"] ?? "").replace(/\.atlas$/i, "").replace(/#/g, "");
		if (!stem) {
			skipped.push({ kind: "blocked", assetId: model.assetId, char: char, reason: "models_data.json 里没有 atlas 文件名" });
			continue;
		}
		const isDefault = model.skinGroupId === "DEFAULT" || model.skinGroup === "默认服装";
		const tableName = isDefault ? CLASSIC_SKIN : dynSkinNameOf(model, stem, dynSkinNames);
		if (!tableName) {
			skipped.push({ kind: "blocked", assetId: model.assetId, char: char, reason: "本地 skin_table 里查不到这张皮肤（表过期？先更新 json/arknight/skin_table.json）" });
			continue;
		}
		const staticFile = staticSkinOf(char, tableName, staticSkins);
		if (!staticFile) {
			skipped.push({ kind: "blocked", assetId: model.assetId, char: char, reason: "本地没有「" + tableName + "」这张静皮（先用 update-skins.mjs 补齐，动皮才选得到）" });
			continue;
		}
		const existing = byChar.get(char) ?? [];
		//动皮键就用静皮名：运行期 getCurentSkin 返回的正是它
		const covered = existing.find(entry => entry.skin === staticFile || staticSkinOf(char, entry.skin, staticSkins) === staticFile);
		if (covered) {
			skipped.push({ kind: "configured", assetId: model.assetId, char: char, reason: "已配置为「" + covered.skin + "」" });
			continue;
		}
		const used = existing.find(entry => norm(entry.stem) === norm(stem));
		if (used) {
			skipped.push({ kind: "configured", assetId: model.assetId, char: char, reason: "这个模型已经配在「" + used.skin + "」名下" });
			continue;
		}
		found.push({
			char: char,
			skin: staticFile,
			stem: stem,
			json: false,
			background: DEFAULT_ENTRY.background,
			discovered: true,
			model: model,
			charName: String(model.char ?? ""),
		});
	}
	return { entries: found, skipped: skipped, outside: outside };
}

/** atlas 里声明的纹理页：页头不缩进、以 .png 结尾（libgdx 多页 atlas 就是这么分隔的） */
function atlasPages(text) {
	const pages = [];
	//BOM 必须先去：JS 的 \s 会把 \uFEFF 当空白，带 BOM 的 atlas 会被当成「所有行都缩进」而一页都读不出来
	for (const line of String(text ?? "").replace(/^\uFEFF/, "").split(/\r?\n/)) {
		if (!line || /^\s/.test(line)) continue; //缩进的是区域名，页头与 size:/format: 都不缩进
		const name = line.trim();
		if (!/\.png$/i.test(name)) continue; //顺带滤掉 size: 2048,2048 之类的属性行
		pages.push(name);
	}
	return pages;
}

/** 本地体检（零请求）：返回这个模型还缺哪些文件 / 本地 atlas 是否已经坏掉 */
function inspect(entry) {
	const dir = path.join(OUT, entry.char, entry.skin);
	const atlasName = entry.stem + ".atlas";
	const skelName = entry.stem + (entry.json ? ".json" : ".skel");
	const atlasFile = path.join(dir, atlasName);
	const missing = [];
	let broken = "";
	if (fs.existsSync(atlasFile)) {
		const pages = atlasPages(fs.readFileSync(atlasFile, "latin1"));
		//atlas 在、却一页都读不出来：被截断或改坏了。这种模型既不能算齐全（游戏里纹理必然 404），
		//也不该就地覆盖重下（本脚本只补不覆盖），单独报出来让人删掉后重跑
		if (!pages.length) broken = atlasName + " 解析不出任何纹理页（可能被截断或改坏）";
		else for (const page of pages) if (!fs.existsSync(path.join(dir, page))) missing.push({ kind: "page", local: page });
	} else {
		missing.push({ kind: "atlas", local: atlasName });
	}
	if (!fs.existsSync(path.join(dir, skelName))) missing.push({ kind: "skeleton", local: skelName });
	return { entry: entry, dir: dir, missing: missing, broken: broken };
}

/** 本地所有 atlas 的「模型名 → 所在目录」，用来提示「配置指向新干员id、文件还留在旧目录」这类改名遗留 */
function indexLocalStems() {
	const map = new Map();
	if (!fs.existsSync(OUT)) return map;
	for (const charDir of fs.readdirSync(OUT, { withFileTypes: true })) {
		if (!charDir.isDirectory()) continue;
		const charPath = path.join(OUT, charDir.name);
		for (const skinDir of fs.readdirSync(charPath, { withFileTypes: true })) {
			if (!skinDir.isDirectory()) continue;
			for (const file of fs.readdirSync(path.join(charPath, skinDir.name))) {
				if (!/\.atlas$/i.test(file)) continue;
				const stem = file.replace(/\.atlas$/i, "");
				const list = map.get(stem) ?? [];
				list.push(charDir.name + "/" + skinDir.name);
				map.set(stem, list);
			}
		}
	}
	return map;
}

/**
 * 模型名归一化：只用于「配置里的名字 ↔ 仓库里的名字」对上号。
 * 去掉 char_（本地带、仓库目录名不带）与「#」（本地做文件名时去掉了），再统一小写
 * —— 实例里 ambienceSynesthesia 就是仓库全小写、本地驼峰。
 * ⚠ 不能顺手去掉 sp_ 前缀：异格的 sp_dyn_illust_char_x_sale#16 去掉 # 后与本体
 * dyn_illust_char_x_sale#16 只差一个 sp_，一并归一化就会把本体当成异格下下来。
 */
const norm = name =>
	String(name)
		.toLowerCase()
		.replace(/char_/g, "")
		.replace(/#/g, "");

function buildLookup(models) {
	const lookup = new Map();
	for (const model of models) {
		//目录名与三个文件名都拿来当键：配置里可能写成带 char_ 的文件名形式
		const keys = new Set([norm(model.assetId)]);
		for (const file of Object.values(model.files ?? {})) keys.add(norm(String(file).replace(/\.[^.]+$/, "")));
		for (const key of keys) {
			const list = lookup.get(key) ?? [];
			if (!list.includes(model)) list.push(model);
			lookup.set(key, list);
		}
	}
	return lookup;
}

/**
 * 读索引缓存。过期策略与 lib/arknight-remote.mjs 的目录清单一致（按 mtime 算天数）；
 * 仓库/分支换了就直接作废，免得拿别的仓库的模型名去拼地址。
 */
function readIndexCache() {
	if (!fs.existsSync(INDEX_FILE)) return null;
	try {
		const data = JSON.parse(fs.readFileSync(INDEX_FILE, "utf8"));
		if (data?.repo !== REPO || data?.ref !== REF) {
			console.log("远端索引：缓存属于 " + data?.repo + "@" + data?.ref + "，与本次 " + REPO + "@" + REF + " 不符，重新抓取");
			return null;
		}
		if (data?.schema !== INDEX_SCHEMA) {
			console.log("远端索引：缓存是旧形状（schema " + data?.schema + " ≠ " + INDEX_SCHEMA + "），重新抓取");
			return null;
		}
		if (!Array.isArray(data.models) || !data.models.length) return null;
		const ageDays = (Date.now() - fs.statSync(INDEX_FILE).mtimeMs) / 86400000;
		if (ageDays <= MAX_AGE_DAYS) {
			console.log("远端索引：读缓存 " + rel(INDEX_FILE) + "（" + ageDays.toFixed(1) + " 天前，" + data.models.length + " 个动态立绘；--refresh-index 可强制重取）");
			return data.models;
		}
	} catch (e) {
		console.error("  索引缓存不可用（" + firstLine(e) + "），改为重新抓取");
	}
	return null;
}

/** 抓 models_data.json 并裁成「动态立绘模型清单」再缓存（原始文件 2MB，裁完只有几十 KB） */
async function fetchIndex() {
	const buf = await fetchBytes(rawUrl("models_data.json"), "application/json");
	let data;
	try {
		data = JSON.parse(buf.toString("utf8"));
	} catch {
		throw new Error("models_data.json 不是合法 JSON（镜像/代理可能回了一张错误页）");
	}
	const models = [];
	for (const assetId of Object.keys(data?.data ?? {})) {
		const item = data.data[assetId];
		if (item?.type !== "DynIllust") continue;
		const files = item.assetList ?? {};
		if (!files[".atlas"]) continue; //三件套里没有 atlas 的条目没法用
		models.push({
			assetId: assetId,
			char: item.name ?? "",
			skinGroup: item.skinGroupName ?? "",
			skinGroupId: item.skinGroupId ?? "",
			files: files,
		});
	}
	if (!models.length) throw new Error("models_data.json 里没有 DynIllust 条目（仓库换了数据集格式？）");
	fs.mkdirSync(CACHE, { recursive: true });
	fs.writeFileSync(INDEX_FILE, JSON.stringify({ schema: INDEX_SCHEMA, repo: REPO, ref: REF, fetchedAt: new Date().toISOString(), models: models }, null, "\t") + "\n");
	console.log("远端索引：已抓取 " + models.length + " 个动态立绘模型（" + fmt(buf.length) + "）→ " + rel(INDEX_FILE));
	return models;
}

/** 远端 DynIllust 模型清单（缓存优先）；失败时抛出的错误里带镜像/代理两种出口 */
async function loadModels() {
	if (!REFRESH_INDEX) {
		const cached = readIndexCache();
		if (cached) return cached;
	}
	try {
		return await fetchIndex();
	} catch (e) {
		//这条链最常见的失败就是 raw 被墙：报错里直接给出两个出口，省得只看到 fetch failed
		throw new Error(
			"取远端索引失败：" + firstLine(e) + "（raw.githubusercontent.com 直连常常不通，可加 " +
			'--github-raw "https://ghproxy.harryh.cn/?q={url}" 或 --proxy http://127.0.0.1:7890）'
		);
	}
}

/**
 * 把缺口对到远端模型上，并算出「要下哪些文件、落到哪个本地文件名」。
 * 改名规则：远端名统一按本地 stem 重拼（远端 stem + 相同后缀），所以 atlas 的页名映射
 * 也一并返回。名字归一化后对不上的不猜 —— 那多半是作者自制/改名的素材。
 */
async function planRemote(item, lookup) {
	const entry = item.entry;
	//自动补全的条目自带远端模型（它就是从这份索引里发现的），不必再按名字查一次
	const hits = entry.model ? [entry.model] : lookup.get(norm(entry.stem)) ?? [];
	if (!hits.length) {
		return { blocked: "仓库 " + REMOTE_DIR + "/ 里没有同名模型（自制/改名素材，或 models_data.json 还没收录，可 --refresh-index 重取）" };
	}
	if (hits.length > 1) {
		return { blocked: "仓库里有 " + hits.length + " 个模型归一化后同名，无法确定：" + hits.map(h => h.assetId).join(" / ") };
	}
	const model = hits[0];
	const atlasRemote = model.files[".atlas"];
	const skeletonKey = entry.json ? ".json" : ".skel";
	const skeletonRemote = model.files[skeletonKey];
	if (!skeletonRemote) {
		//拿另一种格式的骨骼硬顶只会得到「装了但加载不出来」，宁可这里就报出来
		const found = Object.keys(model.files)
			.filter(ext => ext !== ".atlas" && ext !== ".png")
			.join(" ");
		return {
			blocked:
				"dynamicConfig 里这条是 " +
				(entry.json ? "JSON" : "二进制") +
				" 骨骼（json: " +
				(entry.json ? "true" : "false") +
				"），仓库只提供 " +
				(found || "（没有骨骼文件）") +
				"；改配置的 json 开关或自备骨骼后重试",
		};
	}
	const atlasLocal = entry.stem + ".atlas";
	const atlasLocalPath = path.join(item.dir, atlasLocal);
	const hasAtlas = fs.existsSync(atlasLocalPath);
	const localPages = hasAtlas ? atlasPages(fs.readFileSync(atlasLocalPath, "latin1")) : null;
	const pendingPages = item.missing.filter(miss => miss.kind === "page");

	//只要缺页或整份 atlas 都没了，就得拉远端 atlas：页表（几页、叫什么都）只有它说了算
	let remoteAtlas = null;
	let remotePages = null;
	if (!hasAtlas || pendingPages.length) {
		await sleep(DELAY);
		remoteAtlas = await fetchBytes(rawUrl(REMOTE_DIR + "/" + model.assetId + "/" + atlasRemote), "text/plain, */*");
		remotePages = atlasPages(remoteAtlas.toString("latin1"));
		if (!remotePages.length) return { blocked: "远端 atlas 里没有纹理页声明（文件可能损坏）：" + atlasRemote };
	}
	//纹理页只去掉「#」（本地现有文件就是这么改的），前缀保持远端原样：
	//年 的经典形象 atlas 叫 dyn_illust_char_2014_nian2，首帧却是 ..._nian.png，
	//按「换成配置里的 stem」去改会把首帧和尾帧改成同一个名字
	const localPageName = page => String(page).replace(/#/g, "");
	const rewrite = remotePages ? remotePages.map(page => [page, localPageName(page)]) : [];
	/** 本地页名 → 远端页名：先按改名后的同名找，再按页序对齐（两边页序本来就是一回事） */
	const remotePageOf = localPage => {
		const byName = remotePages?.find(page => localPageName(page) === localPage);
		if (byName) return byName;
		const at = localPages ? localPages.indexOf(localPage) : -1;
		if (at >= 0 && remotePages && at < remotePages.length) return remotePages[at];
		return localPage;
	};

	const need = [];
	if (hasAtlas) {
		for (const miss of pendingPages) need.push({ kind: "page", remote: remotePageOf(miss.local), local: miss.local });
	} else {
		for (const page of remotePages) {
			const local = localPageName(page);
			if (!fs.existsSync(path.join(item.dir, local))) need.push({ kind: "page", remote: page, local: local });
		}
	}
	if (item.missing.some(miss => miss.kind === "skeleton")) need.push({ kind: "skeleton", remote: skeletonRemote, local: entry.stem + skeletonKey });
	//atlas 排在最后写：它是「这套模型齐了」的标记，先落它等于先给游戏一个缺纹理的半成品
	if (!hasAtlas) need.push({ kind: "atlas", remote: atlasRemote, local: atlasLocal, buf: remoteAtlas, rewrite: rewrite });
	return { model: model, need: need, rewrite: rewrite };
}

/** 落盘前校验内容：镜像挡下来时经常 200 返回一张 HTML 错误页，不校验就会写出一堆打不开的资源 */
function validate(file, buf) {
	const head = buf.subarray(0, 16).toString("latin1").trimStart();
	if (head.startsWith("<")) throw new Error("响应是 HTML/XML 而不是 " + file.remote + "（多半是多了一层错误页或路径被改写）");
	if (file.kind === "page" && buf.subarray(0, 8).toString("hex") !== PNG_MAGIC) {
		throw new Error("不是 PNG（" + fmt(buf.length) + "）：" + file.remote);
	}
	if (file.kind === "skeleton") {
		if (/\.json$/i.test(file.local)) JSON.parse(buf.toString("utf8"));
		else if (buf.length < 1024) throw new Error("骨骼文件只有 " + fmt(buf.length) + "，不像完整的 .skel：" + file.remote);
	}
	if (file.kind === "atlas" && !atlasPages(buf.toString("latin1")).length) {
		throw new Error("atlas 里没有页名声明，文件像被截断：" + file.remote);
	}
}

/** 同目录 tmp → rename：原子替换，游戏/构建过程中不会读到半张图 */
function writeAtomic(target, buf) {
	fs.mkdirSync(path.dirname(target), { recursive: true });
	//带 pid：进程被强杀时残留的 tmp 不会被下一次「同名 tmp」误当成自己的半成品
	const tmp = target + "." + process.pid + ".tmp";
	try {
		fs.writeFileSync(tmp, buf);
		fs.renameSync(tmp, target);
	} finally {
		fs.rmSync(tmp, { force: true });
	}
}

/** 清掉之前被强杀留下的临时文件。只认本脚本自己的「<文件>.<pid>.tmp」，别的一概不碰 */
function cleanTmp(dir) {
	try {
		for (const name of fs.readdirSync(dir)) if (/\.\d+\.tmp$/.test(name)) fs.rmSync(path.join(dir, name), { force: true });
	} catch {
		//列不出来就算了：多一个 tmp 不影响正确性（构建会把它一并复制走，但那是极端情况）
	}
}

function acceptFor(kind) {
	if (kind === "page") return "image/png, image/*";
	if (kind === "atlas") return "text/plain, */*";
	return "application/octet-stream, */*";
}

/** 按计划下载一个模型的缺件；返回写入的字节数 */
async function download(item, plan) {
	let bytes = 0;
	cleanTmp(item.dir);
	for (const file of plan.need) {
		const target = path.join(item.dir, file.local);
		//只补不覆盖：并发段里万一已经有人补上了，就别再写
		if (fs.existsSync(target)) {
			console.log("    = " + rel(target) + " 已存在，跳过");
			continue;
		}
		let buf = file.buf;
		if (!buf) {
			await sleep(DELAY);
			buf = await fetchBytes(rawUrl(REMOTE_DIR + "/" + plan.model.assetId + "/" + file.remote), acceptFor(file.kind));
		}
		validate(file, buf);
		if (file.kind === "atlas") {
			//atlas 是文本：按映射改页名。用 latin1 读写是为了字节级原样保留（页名都是 ASCII）
			let text = buf.toString("latin1");
			for (const pair of file.rewrite) if (pair[0] !== pair[1]) text = text.split(pair[0]).join(pair[1]);
			buf = Buffer.from(text, "latin1");
		}
		writeAtomic(target, buf);
		bytes += buf.length;
		console.log("    + " + rel(target) + "  " + fmt(buf.length));
	}
	return bytes;
}

async function main() {
	if (!fs.existsSync(CONFIG)) {
		console.error("找不到动态皮肤配置：" + CONFIG);
		process.exit(1);
	}

	const entries = loadConfigEntries();

	// ---------- 远端索引（自动补全与「缺口怎么下」都要它，所以先取） ----------
	let models = null;
	let modelError = null;
	if (!OFFLINE) {
		try {
			models = await loadModels();
		} catch (e) {
			modelError = e;
		}
	}

	// ---------- 自动补全：远端有、dynamicConfig 里还没有的动皮 ----------
	let discovery = { entries: [], skipped: [], outside: [] };
	if (!NO_DISCOVER && models?.length) discovery = discoverModels(entries, models);
	const candidates = entries.concat(discovery.entries);
	const picked = candidates.filter(entry => (!IDS.length || IDS.includes(entry.char)) && (!SKINS.length || SKINS.includes(entry.skin)));
	if (!picked.length) {
		console.error(
			"没有匹配的条目：--ids " +
				(IDS.join(",") || "（空）") +
				" / --skins " +
				(SKINS.join(",") || "（空）") +
				"；配置里共 " +
				entries.length +
				" 条" +
				(discovery.entries.length ? "，远端另外发现 " + discovery.entries.length + " 个" : "")
		);
		process.exit(1);
	}
	if (IDS.length) {
		const known = new Set(candidates.map(entry => entry.char));
		const unknown = IDS.filter(id => !known.has(id));
		if (unknown.length) console.log("  ! 配置里没有这些干员的动态皮肤：" + unknown.join(", "));
	}

	console.log("仓库：" + REPO + "@" + REF + " | raw：" + (RAW_TEMPLATE ? RAW + "（经镜像 " + RAW_OPT + "）" : RAW + "/" + REPO + "/" + REF) + (PROXY ? " | 代理：" + proxyLabel : ""));
	console.log(
		"配置：" +
			rel(CONFIG) +
			"（" +
			picked.length +
			" 个模型 / " +
			new Set(picked.map(e => e.char + "/" + e.skin)).size +
			" 个干员皮肤）| 目标：" +
			rel(OUT) +
			" | 动作：" +
			(DRY ? "仅预览(dry-run)" : "下载+改名+落盘")
	);
	if (NO_DISCOVER) console.log("自动补全：已关闭（--no-discover）");
	else if (OFFLINE) console.log("自动补全：离线模式(--offline)不发现远端新模型");
	else if (!models) console.log("自动补全：远端索引取不到，这轮没跑（" + (modelError ? firstLine(modelError) : "未知原因") + "）");
	else console.log("自动补全：远端 " + models.length + " 个动态立绘 → 配置里还没有的 " + discovery.entries.length + " 个");

	// ---------- 本地体检（零请求） ----------
	const localStems = indexLocalStems();
	const gaps = [];
	const broken = [];
	/** 文件齐全、但配置里还没有的自动补全条目：哪怕不用下载，也要补进配置（否则游戏里照样看不到） */
	const configPending = [];
	let ready = 0;
	for (const entry of picked) {
		const item = inspect(entry);
		if (item.broken) {
			broken.push(item);
			continue;
		}
		if (!item.missing.length) {
			ready++;
			if (entry.discovered) configPending.push(entry);
			continue;
		}
		gaps.push(item);
	}
	gaps.sort((a, b) => a.entry.char.localeCompare(b.entry.char) || a.entry.skin.localeCompare(b.entry.skin));
	//--limit 在这一步就生效：本次不补的模型没必要去拉远端 atlas（那也是一次请求）
	const selected = LIMIT > 0 ? gaps.slice(0, LIMIT) : gaps;

	// ---------- 背景图体检（不归这个仓库管，只提醒） ----------
	const bgRefs = new Map();
	for (const entry of picked) {
		if (!entry.background) continue;
		if (!bgRefs.has(entry.background)) bgRefs.set(entry.background, new Set());
		bgRefs.get(entry.background).add(entry.char + "/" + entry.skin);
	}
	const missingBg = [...bgRefs.keys()].filter(name => !fs.existsSync(path.join(BG_DIR, name.replace(/[\\/:*?"<>|]/g, "·") + ".png")));

	console.log(
		"\n本地齐全 " + ready + " 个 | 有缺口 " + gaps.length + " 个" + (broken.length ? " | atlas 坏掉 " + broken.length + " 个" : "") + (missingBg.length ? " | 背景图缺 " + missingBg.length + " 张" : "")
	);
	if (broken.length) {
		console.log("本地 atlas 已经坏掉、脚本不会覆盖的 " + broken.length + " 个（删掉那个文件后重跑，脚本会重新下载整套）：");
		for (const item of broken) console.log("  - " + item.entry.char + "/" + item.entry.skin + "：" + item.broken);
	}
	reportDiscovery(discovery);
	if (!gaps.length) {
		console.log("没有需要下载的模型。");
		if (missingBg.length) {
			console.log("⚠ 但这些动态皮肤引用的背景图不在 " + rel(BG_DIR) + "：" + missingBg.join(", ") + "（Ark-Models 只收 Spine 模型，背景图要另找来源）");
		}
		//资源已经齐、只是配置里还没有：这种情况也必须补配置，否则游戏里照样看不到这张动皮
		flushConfig(configPending);
		return;
	}

	// ---------- 解析远端 ----------
	const plans = [];
	const blocked = [];
	if (OFFLINE) {
		//--offline 是「一个请求都不发」：解析远端要拉 atlas，下载要拉文件，两者都得绕开
		for (const item of selected) blocked.push({ item: item, reason: "离线模式(--offline)不联网：只做本地体检，不解析远端" });
	} else if (!models) {
		//配置里的缺口也得靠远端清单才能拼出下载地址；自动补全这时一条都没有
		console.error("\n" + (modelError ? firstLine(modelError) : "远端索引不可用") + "\n  缺口要靠远端清单解析，本轮未下载任何文件。");
		process.exit(1);
	} else {
		const lookup = buildLookup(models);
		for (const item of selected) {
			let plan;
			try {
				plan = await planRemote(item, lookup);
			} catch (e) {
				plan = { blocked: "取远端 atlas 失败：" + firstLine(e) };
			}
			if (plan.blocked) blocked.push({ item: item, reason: plan.blocked });
			else plans.push({ item: item, plan: plan });
		}
	}

	const filesTotal = plans.reduce((sum, task) => sum + task.plan.need.length, 0);
	for (const task of plans) {
		const entry = task.item.entry;
		const elsewhere = (localStems.get(entry.stem) ?? []).filter(where => where !== entry.char + "/" + entry.skin);
		const label = task.plan.model.char ? "（" + task.plan.model.char + (task.plan.model.skinGroup ? "·" + task.plan.model.skinGroup : "") + "）" : "";
		console.log("\n  " + (entry.discovered ? "[新] " : "") + entry.char + "/" + entry.skin + label + "  " + entry.stem);
		if (entry.discovered) console.log("    配置里没有这条：补完会往 " + rel(CONFIG) + " 追加默认参数" + (NO_CONFIG ? "（--no-config：不写）" : ""));
		const renamed = task.plan.rewrite.some(pair => pair[0] !== pair[1]);
		console.log("    远端 " + REMOTE_DIR + "/" + task.plan.model.assetId + (renamed ? "（atlas 页名同步改名）" : ""));
		console.log("    待补 " + task.plan.need.map(file => file.local).join(" / "));
		if (elsewhere.length) {
			console.log("    ! 本地 " + elsewhere.join("、") + " 已经有同名模型：如果是改名遗留，补完这份后旧目录就重复了，记得清理");
		}
	}
	console.log(
		"\n统计：待补 " + plans.length + " 个模型 / " + filesTotal + " 个文件" + (gaps.length > selected.length ? "（本次限 " + LIMIT + "，总缺口 " + gaps.length + " 个）" : "")
	);
	if (blocked.length) {
		console.log("\n远端补不了的 " + blocked.length + " 个（不会动本地任何文件）：");
		for (const item of blocked) console.log("  - " + item.item.entry.char + "/" + item.item.entry.skin + " " + item.item.entry.stem + "：" + item.reason);
	}
	if (missingBg.length) {
		console.log("\n⚠ 背景图缺失 " + missingBg.length + " 张：" + missingBg.join(", ") + "（Ark-Models 只收 Spine 模型，背景图要另找来源）");
	}

	if (!plans.length) {
		//blocked 只报告、不算失败：仓库里本来就没有作者自制/改名的素材与 sp_ 异格，
		//让脚本每次都因此退出 1 只会把真正的失败（下载/校验出错）淹掉
		console.log("\n没有可从该仓库补的模型。");
		flushConfig(configPending);
		return;
	}
	if (DRY) {
		console.log("\n[dry-run] 未下载任何文件。确认无误后去掉 --dry-run 正式执行。");
		flushConfig(configPending);
		return;
	}

	// ---------- 下载 ----------
	let cursor = 0;
	let ok = 0;
	let failed = 0;
	let bytes = 0;
	const workers = Array.from({ length: Math.min(JOBS, plans.length) }, async () => {
		while (cursor < plans.length) {
			const task = plans[cursor++];
			const entry = task.item.entry;
			const label = "[" + cursor + "/" + plans.length + "] " + entry.char + "/" + entry.skin;
			try {
				console.log("  " + label + " ← " + task.plan.model.assetId);
				bytes += await download(task.item, task.plan);
				//写完再体检一次：atlas 里声明的页必须都在，缺一页等于整张动皮废掉
				const after = inspect(entry);
				if (after.broken) throw new Error("补完仍不对：" + after.broken);
				if (after.missing.length) throw new Error("补完仍缺：" + after.missing.map(file => file.local).join(", "));
				ok++;
				//只有校验通过、整套齐了才补配置：半套资源配上等于给游戏一张打不开的动皮
				if (entry.discovered) configPending.push(entry);
			} catch (e) {
				failed++;
				console.error("  " + label + " 失败：" + firstLine(e));
			}
		}
	});
	await Promise.all(workers);

	console.log(
		"\n完成：补齐 " +
			ok +
			" 个模型" +
			(bytes ? "（" + fmt(bytes) + "）" : "") +
			" | 失败 " +
			failed +
			" 个 | 本地原本齐全 " +
			ready +
			" 个" +
			(blocked.length ? " | 远端补不了 " + blocked.length + " 个" : "")
	);
	const written = flushConfig(configPending);
	console.log("下一步：");
	console.log("  1. 动态皮肤是启动时按 dynamicConfig.js 的 name 直接拼地址去取的，不用清 json/cache/skin.json；重启游戏即可看到。");
	if (written) console.log("  2. 新补的 " + written + " 条配置用的是默认参数（x/y/scale/background 都是占位值）：进游戏「动皮拖拽」调到合适位置后回填。");
	console.log("  " + (written ? 3 : 2) + ". 构建时 dynamicSkin/ 由 vite-plugin-static-copy 原样复制：pnpm -F ./packages/extension/WhichWay build。");
	if (failed) process.exit(1);
}

main().catch(e => {
	console.error(e);
	process.exit(1);
});

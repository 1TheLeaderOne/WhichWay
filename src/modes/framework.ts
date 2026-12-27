import { lib, game } from "noname";

/**
 * WhichWay 模式框架
 *
 * 引擎侧接入方式（见 noname/init/import.ts 与 noname/init/loading.ts 的 loadMode）：
 *   1. `lib.config.all.mode.push(id)`      → 进入模式列表（启动页轮播也读它）
 *   2. `lib.translate[id] = 中文名`        → 选模式页/日志用的显示名
 *   3. `lib.mode[id] = { name, config, splash, fromextension: true }` → 让引擎认识它
 *   4. `lib.init["setMode_" + id] = async () => game.import("mode", ...)`
 *      → 引擎 importMode() 命中 fromextension 后只走这里，模式本体在这一刻才被求值
 *
 * 分层原因：元信息（名字/描述/封面）在扩展启动时就要可用，而模式本体动辄数千行，
 * 不能跟着扩展入口一起求值。所以这里把「元信息」与「本体 loader」分开，
 * 每个模式目录只默认导出一个 importModeConfig 形状的对象（见 README.md）。
 */

/** 模式本体：引擎 importModeConfig 的子集 + 允许任意扩展字段 */
export interface WhichWayModeBody {
	init?: (...args: any[]) => any;
	start?: (...args: any[]) => any;
	config?: Record<string, any>;
	game?: Record<string, any>;
	character?: Record<string, any>;
	card?: Record<string, any>;
	skill?: Record<string, any>;
	translate?: Record<string, any>;
	element?: Record<string, any>;
	get?: Record<string, any>;
	ui?: Record<string, any>;
	ai?: Record<string, any>;
	help?: Record<string, any>;
	[key: string]: any;
}

/** 模式静态元信息（扩展启动阶段注册，**不能**静态 import 模式本体） */
export interface WhichWayModeMeta {
	/** 模式 id：lib.mode 的键、lib.config.all.mode 里的值，同时也是 setMode_ 后缀 */
	id: string;
	/** 中文显示名（选模式页用） */
	name: string;
	/** 一句话描述（旧版 modeInfo.js 的 desc，展示在模式介绍里） */
	desc?: string;
	/** 封面图（ext:WhichWay/...），旧版 modeInfo.js 的 cover */
	cover?: string;
	/** 启动页背景；缺省回落 cover */
	splash?: string;
	/**
	 * 是否在普通「模式选择入口」里隐藏本模式。
	 *
	 * 用于从属于某个入口模式的子模式（如泰拉大典里的危机合约#1 / 矢量突破）：
	 * 它们仍写入 `lib.config.all.mode` 供引擎加载，但不出现在启动页 / 轮播 /
	 * 开始菜单等选择入口，由所属模式内部选择进入。
	 */
	hideInModeSelectors?: boolean;
	/** 模式配置项（选模式 → 配置） */
	config?: Record<string, any>;
	/** 模式本体加载器（动态 import，保证本体不随扩展入口求值） */
	load: () => Promise<{ default: WhichWayModeBody } | WhichWayModeBody>;
}

/** 已注册过的模式 id（幂等 + 热重载保护） */
const registered = new Set<string>();

/**
 * 安装「选定模式后导入本体」的入口。
 *
 * ⚠️ 必须可重复调用：引擎在每次 game.ready 的开头会**删掉所有 `lib.init.setMode_*`
 * （apps/core/noname/init/index.ts 的 for...in 循环），而扩展只加载一次。
 * 不在每局重新装回去的话，第二局起选模式会走不到本体导入（表现为无法进入模式）。
 */
function installModeLoader(meta: WhichWayModeMeta): void {
	const id = meta.id;
	lib.init["setMode_" + id] = async () => {
		const module = await meta.load();
		const body: WhichWayModeBody = (module as any)?.default ?? (module as any);
		if (!body || typeof body !== "object") {
			throw new Error(`[WhichWay] 模式 ${id} 的模块没有默认导出 importModeConfig 对象`);
		}
		await game.import("mode", () => ({ name: id, ...body }));
	};
}

/**
 * 把模式注册信息补齐（幂等）。
 *
 * 引擎每次开局都会清掉 setMode_*，所以每局 content 阶段要重新装一次；
 * lib.mode / lib.config.all.mode 也顺手重新断言，避免被别处覆盖。
 */
export function ensureWhichWayModeLoaders(metas: WhichWayModeMeta[] = WHICHWAY_MODE_METAS): void {
	for (const meta of metas) {
		try {
			if (!lib.mode[meta.id]) {
				//注册信息丢了（理论上不会）→ 完整重注册
				registered.delete(meta.id);
				registerWhichWayMode(meta);
				continue;
			}
			if (!lib.config.all.mode.includes(meta.id)) lib.config.all.mode.push(meta.id);
			installModeLoader(meta);
		} catch (e) {
			console.error(`[WhichWay] 模式 ${meta.id} 入口重装失败`, e);
		}
	}
}

/**
 * 注册单个模式。可安全重复调用。
 *
 * @returns 本次是否新注册
 */
export function registerWhichWayMode(meta: WhichWayModeMeta): boolean {
	const id = meta.id;
	if (registered.has(id)) return false;
	//lib.mode 已存在说明引擎或别的扩展已经注册过同名模式，交给后者，避免覆盖
	if (lib.mode[id]) {
		registered.add(id);
		return false;
	}

	if (!lib.config.all.mode.includes(id)) lib.config.all.mode.push(id);
	lib.translate[id] = meta.name;
	lib.mode[id] = {
		name: meta.name,
		config: meta.config ?? {},
		//启动页背景：parseResourceAddress 会解析 ext: 前缀，缺失时回落引擎默认图
		splash: meta.splash ?? meta.cover ?? "",
		fromextension: true,
	};

	//引擎 importMode() 对 fromextension 模式只认这个入口
	installModeLoader(meta);

	//让「扩展管理」页面能看到本扩展贡献的模式
	try {
		const extName = "WhichWay";
		lib.config.extensionInfo[extName] ??= {};
		lib.config.extensionInfo[extName].mode ??= [];
		if (!lib.config.extensionInfo[extName].mode.includes(id)) {
			lib.config.extensionInfo[extName].mode.push(id);
		}
	} catch (e) {
		console.warn("[WhichWay] 写入扩展模式清单失败（不影响游玩）", e);
	}

	registered.add(id);
	return true;
}

/**
 * 按清单注册全部模式。
 *
 * 单个模式注册抛错不会影响其余模式（例如某个模式的元信息写错）——
 * 这里刻意吞掉单条异常并打印，避免一个模式拖垮整个扩展的启动。
 *
 * @returns 本次新注册的模式 id 列表
 */
export function registerWhichWayModes(metas: WhichWayModeMeta[]): string[] {
	const ok: string[] = [];
	for (const meta of metas) {
		try {
			if (registerWhichWayMode(meta)) ok.push(meta.id);
		} catch (e) {
			console.error(`[WhichWay] 模式 ${meta.id} 注册失败`, e);
		}
	}
	return ok;
}

/** 读取模式元信息（供设置界面/启动页展示描述用） */
export function getModeMeta(id: string): WhichWayModeMeta | undefined {
	return WHICHWAY_MODE_METAS.find(m => m.id === id);
}

/** 泰拉大典模式的 id（旧版 `terraEncyclopedia`） */
export const TERRA_MODE_ID = "terraEncyclopedia";

/** 该模式是否应在普通模式选择入口里隐藏 */
export function isModeHiddenInSelectors(id: string): boolean {
	return WHICHWAY_MODE_METAS.some(meta => meta.id === id && meta.hideInModeSelectors === true);
}

/** 需要在普通模式选择入口里隐藏的模式 id（泰拉大典里的子模式） */
export function getHiddenModeSelectorIds(): string[] {
	return WHICHWAY_MODE_METAS.filter(meta => meta.hideInModeSelectors === true).map(meta => meta.id);
}

/**
 * WhichWay 恢复的模式清单。
 *
 * 顺序即「实现顺序」：危机合约（旧版更新日志里的「新增模式【危机合约】」）在前，
 * 矢量突破在后。新增模式只需在这里补一条 + 在 ./<mode>/ 下放本体。
 */
export const WHICHWAY_MODE_METAS: WhichWayModeMeta[] = [
	{
		id: "contract",
		name: "危机合约#1",
		desc: "面对天灾，我们并非无计可施",
		cover: "ext:WhichWay/mode/contract/image/cover.png",
		hideInModeSelectors: true,
		load: () => import("./contract/index.js") as any,
	},
	{
		id: "VectorBreakthrough",
		name: "矢量突破",
		desc: "迎接精英干员的挑战",
		cover: "ext:WhichWay/mode/VectorBreakthrough/image/background/vbt_BG.png",
		hideInModeSelectors: true,
		load: () => import("./VectorBreakthrough/index.js") as any,
	},
	{
		//旧版「泰拉大典」本来就是作为普通模式（terraEncyclopedia）挂进模式列表的；
		//这里按同样的定位恢复：主页多一个模式入口，点进去才是大典选模式界面。
		id: TERRA_MODE_ID,
		name: "泰拉大典",
		desc: "选择要游玩的模式",
		cover: "ext:WhichWay/mode/start/image/bg.jpg",
		splash: "ext:WhichWay/mode/start/image/bg.jpg",
		load: () => import("./terra/mode.js") as any,
	},
];

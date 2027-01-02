import { whichWayArknight } from "../arknight/index.ts";
import { whichWayFile } from "../file.js";
import { lib, game, ui, get, ai, _status } from "noname";
import { onArenaReady, onConfig, onSetDev } from "../hooks/index.js";
import { whichWayUtil } from "../utill.js";
import { whichWayWebPlay } from "./webPlay.ts";
import { whichWayWebPlayDie } from "./webPlayDie.ts";
import { whichWayAPIOverride } from "../override/index.js";
import { whichWayToast } from "../toast/index.ts";
import { createApp } from "vue";
import AudioDownloadDialog from "./AudioDownloadDialog.vue";

const audioSave = window.whichWaySave.audioConfig;

/**
 * audio 为数字时用于随机抽取的配音标题池
 */
const DEFAULT_VOICE_TITLES = ["选中干员1", "选中干员2", "部署1", "部署2", "作战中1", "作战中2", "作战中3", "作战中4"];

/**
 * 阵亡配音的默认标题。
 *
 * 未配置 `dieAudios` 时播的就是这一条（与改动前一致）；下载时也按它去 PRTS 取音频。
 */
const DEFAULT_DIE_VOICE_TITLE = "行动失败";

/**
 * 取出一个玩家所有可能的名字。
 *
 * 引擎的 audioname / audioname2 匹配会依次尝试 tempname、name、name1、name2
 * （见 get/audio.ts 的 SkillAudio.getName），这里保持同样的候选顺序，
 * 避免皮肤名/双将名导致在线配音查不到。
 */
function resolvePlayerNames(player: Player | string): string[] {
	if (typeof player === "string") return [player];
	if (!player) return [];
	const list: string[] = [];
	for (const name of [(player as any).name, (player as any).name1, (player as any).name2]) {
		if (typeof name === "string" && name && !list.includes(name)) list.push(name);
	}
	const shown = get.name(player);
	if (typeof shown === "string" && shown && !list.includes(shown)) list.push(shown);
	return list;
}

/** getFileList 的容错包装：目录不存在时返回空结果，不抛错 */
async function listDirSafe(dir: string): Promise<[string[], string[]]> {
	try {
		return await game.promises.getFileList(dir);
	} catch (e) {
		return [[], []];
	}
}

class WhichWayAudio {
	/**
	 * PRTS路径
	 */
	resourceUrl: string = `https://torappu.prts.wiki/`;

	/**
	 * 全局配置中的默认语言
	 * 只开放中、日，因为其他的某些角色不一定有
	 */
	vaildDefaultLang: Array<ArkAllLangs> = ["CN_MANDARIN", "JP"];

	/** 技能配音最近一次播放时间：`技能|干员` → 时间戳。用于识别同一次技能触发的重复请求 */
	private _voicePlayedAt: Map<string, number> = new Map();

	/**
	 * 判定本次 `trySkillAudio` 是否为「同一次技能触发的重复请求」。
	 *
	 * 引擎对**一次**技能触发会调用两次 `game.trySkillAudio`：
	 * ① `player.logSkill` 方法里（同步，技能发动瞬间，`directaudio === true`）；
	 * ② `logSkill` 事件 content 里（异步，可能隔数秒，`directaudio == null`）。
	 * 两次都会真的播出声音：引擎的 `_status.skillaudio` 只在 1 秒内按**文件路径**去重
	 * （`game/index.js:2500`），而两次间隔常常超过 1 秒，且扩展语音包每个技能有多条变体
	 * （`tryAudio` 每次都随机取一条，路径还不同），于是就成了
	 * 「一句播完立刻又随机播另一句」—— 有扩展语音包的干员（如希尔达）才明显。
	 *
	 * 判定用两次调用的特征差异：**只有 ②（`directaudio == null`）且同一 (技能, 干员)
	 * 在最近 30 秒内已经播过**，才判为重复；① 永不拦截 —— 技能真的再次触发时
	 * 一定会经 ① 播出声音，因此不会误伤正常触发。
	 *
	 * @param directaudio 引擎传入的第三个参数（`true` = ①，`null`/`undefined` = ②）
	 * @returns 返回 true 表示应跳过本次播放
	 */
	isRepeatedSkillAudio(skill: string, player: Player | string, directaudio?: boolean | null): boolean {
		if (directaudio) return false;
		const key = `${skill}|${typeof player === "string" ? player : get.name(player) || ""}`;
		const last = this._voicePlayedAt.get(key);
		return last != null && Date.now() - last < 30000;
	}

	/** 记录一次技能配音的播放时间（判定通过、确定会播放后调用） */
	markSkillAudioPlayed(skill: string, player: Player | string): void {
		this._voicePlayedAt.set(`${skill}|${typeof player === "string" ? player : get.name(player) || ""}`, Date.now());
	}

	/**
	 * 交给引擎播放时把**属于本扩展**的候选收敛成一条。
	 *
	 * ⚠ 必须放在播放层（`game.tryAudio`）而不是解析层（`get.Audio.skill`）：
	 * `get.Audio` 就是引擎的 `Audio` 类本身（`get/index.js:22`），在解析层裁剪会连带改掉
	 * 所有**只读台词文本**的调用方（`game.parseSkillTextMap`、本体详情弹窗、千幻聆音武将卡台词），
	 * 表现为「本体武将台词只剩一句甚至完全消失」。
	 *
	 * 为什么必须是「一条」：引擎 `game.tryAudio`（`game/index.js:2569-2602`）的机制是
	 * ```js
	 * const check = () => { if (list.length) return true; if (refresh) { list = audioList.slice(); return true; } return false; };
	 * const play  = () => { ...; return game.playAudio({ path: audio, onCanPlay: () => (refresh = true), onError: play }); };
	 * ```
	 * `refresh` 一旦被 `onCanPlay` 置真就**不会复位**，此后任何一条加载失败的候选都会让
	 * `onError → play → check()` 把整表重填并再随机取一条 ⇒ **无限重试**。
	 *
	 * 只留一条时结果必然是二者之一：
	 * - 能播 ⇒ 播完即止（`onended` 只做 remove，不会再产生 error）；
	 * - 不能播 ⇒ `onError` 一次后 `list` 已空且 `refresh` 仍为 false ⇒ `check()` 返回 false ⇒ **立即终止**。
	 * 随机取一条也保持了原本的随机播放体验。
	 *
	 * @param audioList 引擎传入 `game.tryAudio` 的候选（各入口一律是 `fileList` 字符串数组）
	 * @returns 裁剪后的新列表；候选里没有本扩展的文件时返回 undefined（完全不接管）
	 */
	trimOwnAudioList(audioList: unknown): string[] | undefined {
		if (!Array.isArray(audioList)) return undefined;
		const isOwn = file => this.toAudioCacheKey(file) != void 0;
		const own = audioList.filter(isOwn) as string[];
		//本体技能与其它扩展的音频：不接管，原样交回引擎
		if (!own.length) return undefined;
		const foreign = audioList.filter(file => !isOwn(file)) as string[];
		if (this._audioExistCache) {
			const exist = own.filter(file => this._audioExistCache!.has(whichWayFile.compilePath(this.toAudioCacheKey(file)!)));
			//全部缺失 ⇒ 一条都不留，引擎 check() 直接返回 false，不发请求（在线配音不刷 404 靠的就是这里）
			if (!exist.length) return foreign;
			//@ts-ignore 引擎给 Array 扩展了 randomGet
			return foreign.concat(exist.randomGet());
		}
		//@ts-ignore 同上
		return foreign.concat(own.randomGet());
	}

	customVoiceGroup: string[] = ["CN_TOPOLECT", "ITA", "GER", "RUS", "FRE", "SPA"];

	/**
	 * 配音组件初始化
	 */
	async init(): Promise<void> {
		onArenaReady({
			name: "whichWayAudio_init",
			fn: async () => {
				await this.ensureAudioCache();
				this.initAllAudio();

				//覆盖api
				await whichWayAudio.override();
			},
		});

		onConfig({
			name: "whichWayAudioDefaultConfig_add",
			priority: 777,
			obj: {
				name: "audioDefaultLang",
				options: {
					name: "默认配音",
					intro: "默认配音语言",
					init: whichWayUtil.config("audioConfig")?.default || "CN_MANDARIN",
					item: Object.fromEntries(this.vaildDefaultLang.map(i => [i, whichWayArknight.getVoiceLangTranslation(i)])),
					onclick(item: string) {
						audioSave.default = item;
						whichWayUtil.saveConfig("audioDefaultLang", item);
						//语言变更 → 清缓存并重建索引
						whichWayAudio.refreshAudioIndex();
					},
				},
			},
		});

		onConfig({
			name: "whichWayAudioUseLocalAudioConfig_add",
			priority: 776,
			obj: {
				name: "useLocalAudio",
				options: {
					name: "强制使用本地音频",
					intro: "是否强制使用本地音频,开启后不会从PRTS请求音频",
					init: false,
				},
			},
		});

		onConfig({
			name: "whichWayAudioNoTipUseWebConfig_add",
			obj: {
				name: "noTipUseWeb",
				options: {
					name: "不提示使用网络",
					intro: "开启后获取PRTS上的配音时不会再提示'正在使用网络'",
					init: false,
				},
			},
			priority: 775,
		});

		onConfig({
			name: "whichWayAudioAutoDownloadAudio_add",
			obj: {
				name: "autoDownloadAudio",
				options: {
					name: "自动下载缺失音频",
					intro: "开启后播放缺失音频时会自动下载",
					init: false,
				},
			},
			priority: 774,
		});

		onConfig({
			name: "whichWayAudioDownloadAllMissing_add",
			obj: {
				name: "downloadAllMissingAudio",
				options: {
					name: "<button type='button'>一键下载所有缺失配音</button>",
					intro: "自动检测并下载所有缺失的技能配音和死亡配音",
					clear: true,
					onclick: async function () {
						const allLangs = await whichWayAudio.showDownloadModeDialog();
						if (allLangs !== null) {
							await whichWayAudio.downloadAllMissingAudio(undefined, allLangs);
						}
					},
				},
			},
			priority: 860,
		});
	}

	// ============ 缓存 / 索引 ============

	/**
	 * 已存在的音频文件路径集合。
	 *
	 * 原先每次 exsitAudio 都发一趟 checkFile IPC，开局 262 个干员 × 各自技能会串行检查上千次；
	 * 现在改为首次访问时一次性扁平扫描（3 轮并发），之后退化为 O(1) 的 Set 查找。
	 */
	private _audioExistCache: Set<string> | null = null;
	private _audioExistPromise: Promise<void> | null = null;

	/** 已报警过的「技能|干员」候选对账，避免每次技能触发都刷同样的日志 */
	private _auditedKeys = new Set<string>();

	/**
	 * 扩展语音加载失败时允许的重试次数。
	 *
	 * 默认为 0：失败即熔断（按需求「静默、只熔断不重试」）。`game.tryAudio` 的重试链是由
	 * `game.playAudio` 的 `onError` 驱动的（`onError: play`），把它掐断就不会再有下一次播放尝试。
	 * 若日后希望"失败后换一条候选再试一次"，把这个数字改成 1 即可。
	 */
	skillAudioErrorRetry: number = 0;

	/**
	 * 语音失败计数：键为**被包装的原始 onError 闭包**。
	 *
	 * `game.tryAudio` 每次调用都会新建一个 `play` 闭包并把它同时用作 `onError`，因此以闭包为键
	 * 恰好等于"以一次重试链为计数"：一次技能触发产生的重试链之间互不干扰，之后正常的再次触发
	 * 是全新的闭包、计数从零开始，不会被误熔断。
	 */
	private _audioErrorCount = new WeakMap<Function, number>();

	/** 已打印过失败详情的路径，避免同一路径反复刷屏 */
	private _reportedAudioError = new Set<string>();

	/** 干员 → 是否属于明日方舟干员（inArknightChars 内部是数组 includes，需缓存） */
	private _inArkCache = new Map<string, boolean>();
	/** 干员 → 配音语言 */
	private _charLangCache = new Map<string, string>();
	/** `技能|干员` → 配音语言 */
	private _skillLangCache = new Map<string, string>();
	/** 技能 → 引用链终点技能 */
	private _referCache = new Map<string, string>();
	/** `技能_干员` → 在线配音标题 */
	private _voiceCache = new Map<string, string[]>();
	/** 启用了 audioname 后缀命名的共享技能 */
	private _suffixSkills = new Set<string>();
	/** 技能 → (干员 → 在线配音实例) */
	private _webPlayMap = new Map<string, Map<string, whichWayWebPlay>>();
	/** 技能 → 被音频系统改写前的原始 audio 配置（用于切换语言后还原） */
	private _originalAudio = new Map<string, unknown>();

	/**
	 * 武将 → 阵亡配音归一化后的条目组（按皮肤分组）。
	 *
	 * 与技能侧的 `_skinEntries` 完全同构：皮肤键只决定「这一句从哪个语音库取」，
	 * 摊平后仍是一条 1..N 的序列，运行期不按皮肤切换播放。
	 */
	private _dieEntries = new Map<string, { skinId: string; voiceId?: string; titles: string[] }[]>();
	/** 武将 → 作者写的原始 dieAudios（改写前备份，重复初始化时按它归一化） */
	private _originalDieAudios = new Map<string, unknown>();
	/** 武将 → 上次写回 dieAudios 的内容（用于识别「当前值是不是本模块写的」） */
	private _writtenDieAudios = new Map<string, string[]>();

	// ============ 按武将指定配音（audioname 对象形态） ============
	//
	// 作者侧（与 audio 的对象形态同构，但维度是「武将」而不是皮肤）：
	//   audioname: {
	//     default: ["作战中1"],
	//     "char_003_kalts": ["部署1", "部署2"],
	//     "char_148_nearl": "作战中1",          // 单条 = 单条数组的语法糖
	//   }
	// 初始化时一律归约成引擎原版的 string[]，每个武将的标题序列存在下面这张旁路表里，
	// 运行期不再判断对象形态。

	/** `目标技能|武将` → 该武将的专属配音标题（`目标技能|default` 是兜底组） */
	private _charAudioTitles = new Map<string, string[]>();
	/**
	 * `目标技能|武将` → 该武将明确要求「走引擎原生路径」（对象里 value 写成 `"default"`）。
	 *
	 * 这类武将等同写进数组（`audioname: ["该武将"]`）：仍然追加 `_{武将名}` 后缀，
	 * 但**不再套用** `default` 组的标题——这正是它和「漏配」的区别。
	 */
	private _nativeAudioname = new Set<string>();
	/** 目标技能 → 作者写的原始 audioname（改写前备份，用于重建与还原） */
	private _originalAudioname = new Map<string, unknown>();
	/**
	 * 目标技能 → 作者写的原始 `audio`（首次读到就备份）。
	 *
	 * 第一次处理某个干员时会把 `info.audio` 改写成 `ext:…:{N}`，而共享技能后续的干员还会读它——
	 * 不备份就只能读到改写后的「数量」，拿不到作者写的标题与皮肤分组。
	 */
	private _originalTargetAudio = new Map<string, unknown>();
	/** 目标技能 → 共享技能自动登记的拥有者（重建 audioname 时保留） */
	private _autoAudioname = new Map<string, Set<string>>();
	/**
	 * `技能|干员` → 该干员实际解析出的本地音频信息。
	 *
	 * 共享技能的 `lib.skill[target].audio` 只能保存一份路径（最后处理的干员会覆盖前面的），
	 * 因此播放时不能只看全局 info.audio：这里保存每个干员自己的语言目录 / 文件名前缀 / 条数，
	 * 由 game.trySkillAudio 钩子在语言与全局路径不一致时按干员改写候选文件。
	 */
	private _resolvedAudio = new Map<string, { lang: string; base: string; count: number; exists: boolean }>();

	/**
	 * 确保音频目录存在并建立存在性缓存（幂等，并发出一次）
	 */
	async ensureAudioCache(): Promise<void> {
		if (this._audioExistCache) return;
		if (!this._audioExistPromise) {
			this._audioExistPromise = this._buildAudioCache();
		}
		return this._audioExistPromise;
	}

	/**
	 * 建立缓存：建目录 + 扁平扫描。
	 *
	 * 这里刻意不用 whichWayFile.getFileTree —— 它对每一层目录都会「列一次 + 再递归列一次」，
	 * 同一目录被扫描两遍；音频目录的固定结构是 audio/{语言}/{文件} 与 audio/{语言}/die/{文件}，
	 * 只有两层，直接分 3 轮并发列出即可（1 + 语言数 + 子目录数 次 IPC）。
	 */
	private async _buildAudioCache(): Promise<void> {
		const root = whichWayFile.compilePath("audio:");
		const allLangs = whichWayArknight.getVoiceLangs();
		const cache = new Set<string>();

		//第 1 轮：列出语言目录，缺失的连同 die/ 一起创建
		const [existingLangs] = await listDirSafe(root);
		const missingLangs = allLangs.filter(lang => !existingLangs.includes(lang));
		if (missingLangs.length) {
			await Promise.all(
				missingLangs.map(async lang => {
					await whichWayFile.createFolder(`audio:${lang}`);
					await whichWayFile.createFolder(`audio:${lang}/die`);
				})
			);
		}
		const langNames = existingLangs.concat(missingLangs);

		//第 2 轮：并发列出各语言目录（直接文件 + 子目录名）
		const langPaths = langNames.map(lang => (root.endsWith("/") ? root + lang : `${root}/${lang}`));
		const langLists = await Promise.all(langPaths.map(listDirSafe));
		const subPaths: string[] = [];
		for (let i = 0; i < langPaths.length; i++) {
			const [subFolders, files] = langLists[i];
			for (const file of files) cache.add(`${langPaths[i]}/${file}`);
			for (const sub of subFolders) subPaths.push(`${langPaths[i]}/${sub}`);
		}

		//第 3 轮：并发列出子目录（die/ 等）
		const subLists = await Promise.all(subPaths.map(listDirSafe));
		for (let i = 0; i < subPaths.length; i++) {
			for (const file of subLists[i][1]) cache.add(`${subPaths[i]}/${file}`);
		}

		this._audioExistCache = cache;
		console.debug(`[whichWayAudio] 音频缓存就绪：${cache.size} 个文件，${langPaths.length} 个语言目录`);
	}

	private _addAudioCacheEntry(fullPath: string): void {
		this._audioExistCache?.add(fullPath);
	}

	/** 清空所有派生缓存（语言/引用/索引），下次访问时重建 */
	clearCaches(): void {
		this._charLangCache.clear();
		this._skillLangCache.clear();
		this._referCache.clear();
		this._suffixSkills.clear();
		this._webPlayMap.clear();
		//按皮肤分组的旁路表同样要清：重建时会按（可能已还原的）原始 audio 重新归一化
		this._skinEntries.clear();
		this._dieEntries.clear();
		//按武将的配音标题同样要清：重建时从（已还原的）audioname 重新归约
		this._charAudioTitles.clear();
		this._nativeAudioname.clear();
		this._autoAudioname.clear();
		this._resolvedAudio.clear();
	}

	/** 配置变更后重建整套音频索引 */
	async refreshAudioIndex(): Promise<void> {
		//还原被改写过的 audio，避免残留上一次语言生成的路径
		for (const [skill, audio] of this._originalAudio) {
			const info = lib.skill[skill];
			if (info) (info as any).audio = audio;
		}
		this._originalAudio.clear();
		//目标技能的 audio 也要还原（借用配音时它和上面的 `skill` 不是同一个技能）
		for (const [target, audio] of this._originalTargetAudio) {
			const info = lib.skill[target];
			if (!info) continue;
			if (audio === void 0) delete (info as any).audio;
			else (info as any).audio = audio;
		}
		this._originalTargetAudio.clear();
		//audioname 同样要还原成作者原值（对象形态），否则重建时会把上次摊平的结果当成作者配置
		for (const [target, audioname] of this._originalAudioname) {
			const info = lib.skill[target];
			if (!info) continue;
			if (audioname === void 0) delete (info as any).audioname;
			else (info as any).audioname = audioname;
		}
		this._originalAudioname.clear();
		this.clearCaches();
		await this.ensureAudioCache();
		this.initAllAudio();
	}

	// ============ 索引构建 ============

	/**
	 * 一次性为所有干员建立音频索引（全程同步，无 IPC）。
	 *
	 * 原先的写法有两类问题：
	 * 1. 对 262 个干员 × 各自技能逐次 `await exsitAudio`，即使命中缓存也有上千次微任务调度；
	 * 2. `lib.skill[skill].audio` 被每个干员反复覆盖（共享技能最终只保留最后一个干员的路径），
	 *    在线配音也只挂在技能上的单例 whichWayWebPlay，导致不同干员共用同一份配音。
	 *
	 * 现在改为：
	 * 1. 先汇总「技能 → 拥有该技能的干员」，为共享技能自动登记 audioname（引擎会据此解析
	 *    `{技能}_{干员}{n}.mp3`）；
	 * 2. 再按 (技能, 干员) 把结果写到 lib.skill[目标技能].audioname2 —— 这是引擎原生的
	 *    「按角色覆盖 audio」机制（见 docs/audio-guide.md），各干员互不干扰；
	 * 3. 本地缺失的登记到「技能 → 干员」二级在线配音表，每个干员播自己的 PRTS 配音。
	 */
	initAllAudio(): void {
		if (!this._audioExistCache) return;

		const characters: Array<[string, string[]]> = [];
		const owners = new Map<string, string[]>();
		for (const name of window.whichWaySave.allCharacters) {
			const skills = this.getAudioSkills(name);
			if (!skills.length) continue;

			characters.push([name, skills]);
			for (const skill of skills) {
				let list = owners.get(skill);
				if (!list) owners.set(skill, (list = []));
				list.push(name);
			}
		}

		//共享技能：决定是否启用 audioname 后缀命名，并记下要自动登记的拥有者。
		//这里**只收集、不直接改 info.audioname**：它可能是对象形态，必须由 prepareSkillAudioname 统一归约。
		for (const [skill, list] of owners) {
			if (list.length < 2) continue;
			if (!this.shouldUseAudioNameSuffix(skill, list)) continue;
			const target = this.getReferSkill(skill);
			//与 applySkillAudio 保持一致：只登记本扩展的技能，避免把干员名写进本体技能的 audioname 共享数组
			if (!lib.skill[target] || !window.whichWaySave.hasSkill(target)) continue;
			let auto = this._autoAudioname.get(target);
			if (!auto) this._autoAudioname.set(target, (auto = new Set()));
			for (const char of list) auto.add(char);
			this._suffixSkills.add(skill);
		}

		//把对象形态的 audioname 归约成引擎原版的 string[]：对象里的武将名摊平进去，再加上自动登记的拥有者
		for (const skill of owners.keys()) this.prepareSkillAudioname(skill);

		for (const [name, skills] of characters) {
			//阵亡配音的文件名由引擎用「武将注册名」拼出，这里把注册名一并传进去
			this.initDieAudio(get.character(name), name);
			for (const skill of skills) this.applySkillAudio(skill, name);
		}

		//共享技能的 info.audio 只有一份（语言目录取最后一个处理干员的），但台词是按干员各自的语言
		//目录登记的。不同语言干员共用同一技能时（如砥石：精术髓/触痕走 CN_MANDARIN，精律则走 CUSTOM），
		//只按 info.audio 查台词会让其他干员显示「无台词」，这里统一把台词补到最终目录。
		for (const [name, skills] of characters) {
			for (const skill of skills) this.mirrorSkillLinesToGlobalPath(skill, name);
		}
	}

	/**
	 * 一个干员参与音频初始化的技能清单：武将技能 + `whichway.affiliates` 附属技 + 本扩展的 `derivation` 派生技。
	 *
	 * `derivation` 里可能混有本体 / 其他扩展的技能（如 `char_1012_skadi2` 的 `duwu`），只收已在本扩展注册
	 * （`allSkills` 有记录）的派生技；这些派生技可能只用于武将卡展示、从不进入 `char.skills`，若不在这里收集，
	 * `applySkillAudio` 就不会改写它们的 `audio`，既没有配音也没有台词镜像（如霍尔海雅的羽神 / 诳语 / 昙现）。
	 * 不要把派生技塞进 `whichway.affiliates`，那是实际加入技能栏的觉醒 / 变身技。
	 */
	private getAudioSkills(char: string): string[] {
		const base = get.character(char)?.skills;
		if (!base?.length) return [];

		const result = base.slice();
		const seen = new Set(result);
		const expanded = new Set<string>();
		const stack = [...base];

		while (stack.length > 0) {
			const skill = stack.pop()!;
			if (expanded.has(skill)) continue;
			expanded.add(skill);

			const info = lib.skill[skill] as ExtendedSkill | undefined;
			const affiliates = info?.whichway?.affiliates;
			if (affiliates?.length) {
				for (const aff of affiliates) {
					if (!seen.has(aff)) {
						seen.add(aff);
						result.push(aff);
					}
					if (!expanded.has(aff)) stack.push(aff);
				}
			}
			if (info?.derivation) {
				const derivations = Array.isArray(info.derivation) ? info.derivation : [info.derivation];
				for (const extra of derivations) {
					if (typeof extra !== "string" || !window.whichWaySave.hasSkill(extra)) continue;
					if (!seen.has(extra)) {
						seen.add(extra);
						result.push(extra);
					}
					if (!expanded.has(extra)) stack.push(extra);
				}
			}
		}

		return result;
	}

	/**
	 * 共享技能是否改用 `{技能}_{干员}{n}.mp3` 命名。
	 *
	 * 多个干员共用一份 `{技能}{n}.mp3` 会互相覆盖，所以新下载一律用带干员名的后缀命名；
	 * 但若已存在旧命名文件（老版本下载产物），则沿用旧命名以免已下载的配音失效。
	 */
	private shouldUseAudioNameSuffix(skill: string, owners: string[]): boolean {
		//注意：引擎解析路径用的是引用链终点技能名，这里必须与之保持一致
		const target = this.getReferSkill(skill);
		for (const char of owners) {
			if (this._audioExistCache!.has(whichWayFile.compilePath(`audio:${this.getSkillLang(skill, char)}/${target}_${char}1.mp3`))) {
				return true;
			}
		}
		for (const char of owners) {
			if (this._audioExistCache!.has(whichWayFile.compilePath(`audio:${this.getSkillLang(skill, char)}/${target}1.mp3`))) {
				return false;
			}
		}
		return true;
	}

	// ============ 按武将指定配音（audioname 对象形态） ============
	//
	// 引擎原版 `audioname` 只有 `string[]`：命中玩家时给文件名追加 `_{武将名}`。
	// 本扩展额外接受对象形态（key = 武将注册名 / `"default"`），初始化时一律归约成 `string[]`，
	// 每个武将的标题序列落在 `_charAudioTitles`（键 `目标技能|武将`），运行期不再判断对象形态。

	/**
	 * 归一化一个技能的 `audioname`。
	 *
	 * - `string[]`：引擎原版形态，原样返回（现有干员包的「借用某武将配音」写法）；
	 * - 对象：key = 武将注册名（`"default"` 为兜底组），value = 配音标题或标题数组；
	 *   单字符串视为单条数组。
	 * - value 写 `"default"`：这个武将**走引擎原生路径**（等同把它写进 `audioname` 数组，
	 *   套用 `Skill.audio` 的标题与皮肤维度），且**不会被 `default` 组兜底**。
	 *   `default` 这个键本身也接受 `"default"`，表示所有未列出的武将都走原生路径。
	 *
	 * ⚠ 值类型不对**直接抛错**：这是作者写错了配置，静默忽略只会让「配音不响」变成查不出原因的悬案
	 * （与按皮肤配置时「查不到 voiceId 就抛错」同一套口径）。武将名查不到只告警，因为共享技能
	 * 可能也被其它扩展的武将使用。
	 *
	 * @returns 摊平后的名字列表 + 每武将标题 + 显式要求走原生路径的武将；`undefined` 表示没有有效配置
	 */
	private normalizeAudioname(raw: unknown, target: string): { names: string[]; titles: Map<string, string[]>; native: string[]; defaultTitles?: string[] } | undefined {
		if (raw === void 0 || raw === null) return undefined;
		if (Array.isArray(raw)) {
			const names = raw.filter((value): value is string => typeof value === "string" && !!value);
			return names.length ? { names, titles: new Map(), native: [] } : undefined;
		}
		if (typeof raw !== "object") {
			console.warn(`[whichWayAudio] 技能 ${target} 的 audioname 既不是数组也不是对象，已忽略：`, raw);
			return undefined;
		}

		const names: string[] = [];
		const native: string[] = [];
		const titles = new Map<string, string[]>();
		let defaultTitles: string[] | undefined;
		for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
			//value 写 "default"：该武将走引擎原生路径，不存标题（因此也不会被 default 组兜底）
			if (value === "default") {
				if (key === "default") continue; //「所有未列出的武将都走原生」= 什么都不存
				if (get.character(key)?.isNull) {
					console.warn(`[whichWayAudio] 技能 ${target} 的 audioname 里列了未知武将 "${key}"（key 必须是武将注册名）`);
				}
				names.push(key);
				native.push(key);
				continue;
			}
			const list = this.toAudioTitleList(value, target, key);
			if (!list.length) continue;
			if (key === "default") {
				defaultTitles = list;
			} else {
				if (get.character(key)?.isNull) {
					console.warn(`[whichWayAudio] 技能 ${target} 的 audioname 里列了未知武将 "${key}"（key 必须是武将注册名）`);
				}
				titles.set(key, list);
				names.push(key);
			}
		}
		return { names, titles, native, defaultTitles };
	}

	/** 把一条 audioname 配置值规整成标题数组（单字符串 = 单条；类型不对抛错） */
	private toAudioTitleList(value: unknown, target: string, key: string): string[] {
		if (typeof value === "string") return value ? [value] : [];
		if (Array.isArray(value)) {
			const list = value.filter((item): item is string => typeof item === "string" && !!item);
			if (list.length !== value.length) throw new Error(`[whichWayAudio] 技能 ${target} 的 audioname["${key}"] 里有非字符串的配音标题`);
			return list;
		}
		throw new Error(`[whichWayAudio] 技能 ${target} 的 audioname["${key}"] 必须是配音标题或标题数组（取值见 AudioTitle）`);
	}

	/**
	 * 归约并写回一个技能的 `audioname`（对象形态 → 引擎原版 `string[]`）。
	 *
	 * 写回内容 = 当前数组里已有的名字 ∪ 对象里的武将名 ∪ 自动登记的拥有者，**只增不减**，
	 * 因此可以反复调用（initAllAudio / applySkillAudio / 下载后重建都不会重复登记）。
	 * 作者原值在第一次调用时备份（`_originalAudioname`），`refreshAudioIndex` 会先还原再重建。
	 *
	 * @param skill 技能名（内部会解析到引用链终点——引擎解析音频与文件名都用终点技能）
	 */
	private prepareSkillAudioname(skill: string): void {
		const target = this.getReferSkill(skill);
		const info = lib.skill[target];
		//只处理本扩展的技能，避免把干员名写进本体技能的 audioname 共享数组
		if (!info || !window.whichWaySave.hasSkill(target)) return;

		if (!this._originalAudioname.has(target)) this._originalAudioname.set(target, info.audioname);
		const parsed = this.normalizeAudioname(this._originalAudioname.get(target), target);

		//旁路表按目标技能整体重建，避免配置改动后残留旧的武将条目
		const prefix = `${target}|`;
		for (const key of [...this._charAudioTitles.keys()]) if (key.startsWith(prefix)) this._charAudioTitles.delete(key);
		for (const key of [...this._nativeAudioname]) if (key.startsWith(prefix)) this._nativeAudioname.delete(key);
		if (parsed) {
			for (const [char, list] of parsed.titles) this._charAudioTitles.set(`${target}|${char}`, list);
			for (const char of parsed.native) this._nativeAudioname.add(`${target}|${char}`);
			if (parsed.defaultTitles?.length) this._charAudioTitles.set(`${target}|default`, parsed.defaultTitles);
		}

		//只增不减：保留数组里已有的名字（可能来自其它扩展，或本扩展上一次写入）
		const names = new Set<string>(Array.isArray(info.audioname) ? info.audioname.filter((name): name is string => typeof name === "string" && !!name) : []);
		for (const name of parsed?.names ?? []) names.add(name);
		for (const name of this._autoAudioname.get(target) ?? []) names.add(name);
		if (!names.size) {
			//作者没配、也没有自动登记：不要把 audioname 从 undefined 改成空数组
			delete (info as any).audioname;
			return;
		}
		(info as any).audioname = [...names];
	}

	/**
	 * 该 (技能, 武将) 由 `audioname` 对象指定的标题序列；没有配置时返回 undefined。
	 *
	 * 优先级：该武将的显式配置 > 对象的 `default` 组。查的是**引用链终点**技能。
	 * 值写成 `"default"` 的武将**直接返回 undefined**（走引擎原生路径，且不吃 `default` 组）。
	 */
	private charAudioTitlesOf(skill: string, char: string): string[] | undefined {
		const target = this.getReferSkill(skill);
		if (this._nativeAudioname.has(`${target}|${char}`)) return undefined;
		const titles = this._charAudioTitles.get(`${target}|${char}`) ?? this._charAudioTitles.get(`${target}|default`);
		return titles?.length ? titles : undefined;
	}

	/** 该目标技能是否有明确要求「走引擎原生路径」的武将（value 写 `"default"` 的那些） */
	private hasNativeAudioname(target: string): boolean {
		const prefix = `${target}|`;
		for (const key of this._nativeAudioname) if (key.startsWith(prefix)) return true;
		return false;
	}

	/**
	 * 该目标技能由 `audioname` 配置的最大条数（没有配置时返回 0）。
	 *
	 * 用于写回 `info.audio` 的数量：`info.audio` 是整条技能一份，不同武将条数不同时只能取最大值，
	 * 否则条数少的武将会把条数多的武将的候选截断（多出来的候选由 `trimOwnAudioList` 在播放层滤掉）。
	 */
	private audionameTitleCount(target: string): number {
		let max = 0;
		const prefix = `${target}|`;
		for (const [key, titles] of this._charAudioTitles) {
			if (key.startsWith(prefix)) max = Math.max(max, titles.length);
		}
		return max;
	}

	/**
	 * 为「技能 × 干员」这一组合确定音频来源并写入引擎可识别的位置。
	 *
	 * - 本地文件存在 → `lib.skill[目标技能].audioname2[干员] = "ext:WhichWay/audio/{语言}:{数量}"`
	 * - 本地文件缺失 → 登记在线配音实例（每个干员一份）
	 */
	applySkillAudio(skill: string, char: string): void {
		if (!window.whichWaySave.hasSkill(skill)) return;
		const info = lib.skill[skill];
		if (!info) return;
		const resolvedKey = `${skill}|${char}`;
		if (!info.logAudio) info.logAudio = () => info.audio;

		const target = this.getReferSkill(skill);
		const targetInfo = lib.skill[target];
		//引用到核心技能（如 audio: "eagle"）时不干预，交给引擎默认处理
		if (!targetInfo || !window.whichWaySave.hasSkill(target)) {
			this._resolvedAudio.delete(resolvedKey);
			return;
		}

		//对象形态的 audioname 先归约成引擎原版的 string[]（幂等；正常情况下 initAllAudio 已经做过一次，
		//这里兜住「运行期新增技能 / 下载后重建」等单独调用 applySkillAudio 的路径）
		this.prepareSkillAudioname(skill);

		//⚠ 必须读**作者原值**：下面会把 targetInfo.audio 改写成 `ext:…:{N}`，共享技能后续的干员
		//再读它就只剩数量、拿不到标题与皮肤配置（这是「共享技能只有第一个干员有标题」的老问题来源）
		if (!this._originalTargetAudio.has(target)) this._originalTargetAudio.set(target, targetInfo.audio);
		const sourceAudio = this._originalTargetAudio.get(target);

		//统一走归一化：数组是 `{ default: [...] }` 的语法糖，最终只处理对象形态。
		//展开结果（按皮肤分组 → 扁平序列）落在旁路表里，info.audio 本身仍然只写字符串。
		const normalized = this.normalizeAudio(sourceAudio);
		if (normalized && !this.isCountOnlyAudio(normalized)) {
			const entries = this.expandAudioEntries(normalized);
			if (entries?.length) {
				//按皮肤重新分组存起来：skinTitlesOf / skinVoicesOf 会按顺序摊平
				const groups: { skinId: string; voiceId?: string; titles: string[] }[] = [];
				for (const entry of entries) {
					const last = groups[groups.length - 1];
					if (last && last.voiceId === entry.voiceId) last.titles.push(entry.title);
					else groups.push({ skinId: entry.voiceId ?? "default", voiceId: entry.voiceId, titles: [entry.title] });
				}
				this._skinEntries.set(`${skill}|${char}`, groups);
			} else {
				this._skinEntries.delete(`${skill}|${char}`);
			}
		} else {
			this._skinEntries.delete(`${skill}|${char}`);
		}

		const parsed = this.parseAudioCount(sourceAudio);
		if (!parsed) {
			this.clearWebPlay(skill, char);
			this._resolvedAudio.delete(resolvedKey);
			return;
		}
		//数组型 / 对象型 audio 指定了具体配音标题，先固化下来：
		//下面会把 info.audio 改写成路径字符串，之后再解析就只剩数量、拿不到标题了
		if (parsed.voices.length) this.cacheSkillVoices(skill, char, parsed.voices);

		//「标题 + 语音库」序列的优先级：
		//   audioname 里该武将的配置 > audioname.default > Skill.audio 的皮肤分组（> 技能级 audio）
		//三者必须成对取：标题来自一处、语音库来自另一处会让下标错位、配错台词。
		//⚠ 武将自己的配置没有皮肤维度，它的每一条都按干员的基础语音库取音。
		const perCharTitles = this.charAudioTitlesOf(skill, char);
		const skinTitles = this.skinTitlesOf(skill, char);
		const skinVoices = this.skinVoicesOf(skill, char);
		const titles = perCharTitles?.length ? perCharTitles : skinTitles.length ? skinTitles : parsed.voices;
		const voiceIds: Array<string | undefined> = perCharTitles?.length ? [] : skinTitles.length ? skinVoices : [];

		const lang = this.getSkillLang(skill, char);
		const base = this.getAudioBaseName(skill, char);
		const exists = this._audioExistCache!.has(whichWayFile.compilePath(`audio:${lang}/${base}1.mp3`));

		if (exists) {
			//本地配音：路径写在 info.audio（'ext:...' 格式），引擎解析时按
			//`info.audioname` 数组匹配自动追加 `_干员` 后缀得到 `{技能}_{干员}{n}.mp3`。
			//注意：这里**不要**把路径写进 `lib.skill[].audioname2[干员]`——
			//该字段是引擎原生的"借用另一技能配音"机制（值应为另一技能名），
			//把路径字符串塞进去会让千幻聆音等扩展按错误语义执行（`lib.skill[路径]` 取不到
			//目标，触发 TypeError）。所有按角色解析的需求已由 `info.audioname` + `info.audio`
			//覆盖共同完成。
			this.clearWebPlay(skill, char);
		} else if (lang !== "CUSTOM") {
			//本地缺失 → 在线配音（按干员独立）。把「本将的标题序列 + 每条来自哪个语音库」一并传进去，
			//序号与下载后的 `{前缀}{i}.mp3` 一一对应（playLine(index) 的下标语义）
			this.setWebPlay(skill, char, new whichWayWebPlay(skill, char, titles, base, voiceIds));
		} else {
			//CUSTOM 语言又没有本地文件 → 确实无音可播
			this.clearWebPlay(skill, char);
			console.warn(`[whichWayAudio] 角色 ${char} 的技能 ${skill} 的语言设置为 ${lang}，但音频文件不存在！`);
		}

		//info.audio 保留一个稳定的默认路径字符串，供 logAudio / getSkillAudioPath 等按原样使用。
		//数量取「本地实际存在」与「技能配置数量」的较小值：引擎按这个数量生成候选路径
		//（`{前缀}1.mp3 ... {前缀}N.mp3`），候选里混入缺失文件会让扩展语音出现「配音数量对不上」
		//的问题（部分缺失的无限重试已由 trimOwnAudioList / wrapSkillAudioError 兜住）——配置写 2 条而只下到 1 条时就会对不上。
		const existCount = this.getExistingAudioCount(base, lang);
		//首次改写前必须备份原值（含字符串形态的借用配音，如 audio: "eagle"），
		//否则 refreshAudioIndex 还原时拿不到原值，借用语义会永久丢失
		if (!this._originalAudio.has(skill)) this._originalAudio.set(skill, info.audio);
		//有按武将的 audioname 配置时，数量取「各武将配置条数的最大值」：info.audio 是整条技能一份，
		//不同武将条数不同也只能取最大值，否则条数少的武将会把条数多的武将的候选截断
		//（多出来的候选文件由 trimOwnAudioList 在播放层滤掉，不会变成 404 重试）
		const charCount = this.audionameTitleCount(target);
		const hasDefaultTitles = this._charAudioTitles.has(`${target}|default`);
		//有 default 组、且没有武将要求走原生路径时，每个武将都被覆盖，技能级的数量不参与；
		//否则（未列出者回退 Skill.audio，或某些武将 value 写了 "default"）必须把技能级条数算进来
		const fallbackCount = hasDefaultTitles && !this.hasNativeAudioname(target) ? 0 : parsed.count;
		const finalCount = charCount
			? Math.max(1, charCount, fallbackCount)
			: existCount
				? Math.max(1, Math.min(existCount, parsed.count))
				: parsed.count;
		this._resolvedAudio.set(resolvedKey, { lang, base, count: finalCount, exists: exists && existCount > 0 });
		(info as any).audio = `ext:WhichWay/audio/${lang}:${finalCount}`;
		//地址改写成 ext: 之后，引擎取台词用的键也跟着变了，必须同步一次别名（详见方法注释）
		this.mirrorSkillLines(skill, char, base, lang, finalCount);
		//在线配音（含「曾在线播放、后来下载成本地文件」的）用明日方舟的 charword 文本兜底。
		//放在 mirrorSkillLines 之后：作者手写 / line() 的台词已经镜像到目标键，这里只补空位。
		this.fillOnlineLines(skill, char, base, lang, finalCount);
	}

	/**
	 * 在线配音的台词兜底：从 `charword_table` 取文本补到 `#[音频地址]` 上。
	 *
	 * 背景：本地配音的台词由作者用 `line()` 写（见 packs/hooks.ts），在线配音的角色
	 * 往往一条都没写，于是武将卡里台词区是空的、只有语音能播。而明日方舟本身给每句配音
	 * 都配了文本（`charword_table`），文案与 PRTS 播的那句完全对应，直接拿来当兜底最省事。
	 *
	 * **触发条件**：干员有明日方舟 uid（`getVoiceWordkey` 能取到）、配音语言不是 `CUSTOM`
	 * （CUSTOM 是本扩展原创干员的自定义录音，明日方舟那边没有对应文本）。
	 *
	 * 与手动设置的关系：**只补空位、绝不覆盖**（`copyLine` 同款规则）。作者写了就用作者的，
	 * 这里多跑几次也不会改掉已有内容；切换配音语言会重跑，文本相同所以幂等。
	 *
	 * 序号对齐：引擎按 `{前缀}1..N` 生成候选，第 i 条对应 `getSkillVoices()` 返回的第 i 个
	 * 配音标题。数组型 `audio` 是作者显式点名的标题，最精确；数字型是启动期从默认池
	 * 随机固化的，可能与磁盘上那一条的具体内容有出入——但仍是该技能该干员的真台词，
	 * 作为兜底可以接受（总比整块空着强）。
	 *
	 * ⚠️ **不能只在「本地无文件」时做**：在线配音一旦被下载成本地 mp3，`exists` 就变成 true，
	 * 若只在 else 分支补，下次启动台词就全没了（`lib.translate` 是运行期数据、不落盘）。
	 * 所以判断依据是「这个干员在这个语言下有没有 charword 文本」，而不是「有没有本地文件」。
	 */
	private fillOnlineLines(skill: string, char: string, base: string, lang: string, count: number): void {
		//CUSTOM 语言是本扩展原创干员的自定义录音，明日方舟没有对应文本
		if (!lang || lang === "CUSTOM") return;

		//⚠ 标题与语音库必须**成对**取自同一份归一化结果：
		//同一个标题现在可以出现在多个皮肤下（残余的「部署1」+ 基础的「部署1」），
		//若标题来自 getSkillVoices()、语音库来自另一张表，下标就会错位、配错台词。
		//优先级与 applySkillAudio 完全一致：audioname 里该武将的配置 > audioname.default > 皮肤分组 > getSkillVoices()
		const perCharTitles = this.charAudioTitlesOf(skill, char);
		const skinTitles = this.skinTitlesOf(skill, char);
		const titles = perCharTitles?.length ? perCharTitles : skinTitles.length ? skinTitles : this.getSkillVoices(skill, char);
		if (!titles.length) return;
		//武将配置没有皮肤维度：每条都用干员自己的基础语音库
		const voices = perCharTitles?.length ? [] : this.skinVoicesOf(skill, char);

		const dir = `ext:WhichWay/audio/${lang}/`;
		const names = this.lineAddressNames(skill, char, base);
		const baseWordkey = this.getVoiceWordkey(char, lang);
		const linesCache = new Map<string, Record<string, string>>();
		const linesOf = (voiceId: string | undefined) => {
			//voiceId 是语音库目录名，本身就是 charword 里的键；没有皮肤时退回干员的
			const key = voiceId ? this.applyLangVariant(voiceId, lang) : baseWordkey;
			if (!key) return undefined;
			let cached = linesCache.get(key);
			if (!cached) {
				cached = whichWayArknight.getVoiceLines(key);
				linesCache.set(key, cached);
			}
			return Object.keys(cached).length ? cached : undefined;
		};

		for (let i = 0; i < count; i++) {
			const lines = linesOf(voices[i]) ?? linesOf(undefined);
			if (!lines) continue;
			const text = lines[titles[i]];
			if (!text) continue;
			for (const name of names) {
				const key = `#${dir}${name}${i + 1}`;
				if (lib.translate[key] === void 0) lib.translate[key] = text;
			}
		}
	}

	/**
	 * 给语音库名加语言变体后缀 —— **只用于 `charword` 查表**（台词）。
	 *
	 * ⚠️ 这里的大小写与 {@link compileVoicePath} 里给 URL 用的后缀**故意不同**，两边是两个独立命名空间：
	 * - `charword_table` 的键：`char_427_vigil_ITA`、`char_308_swire_CN_TOPOLECT`（**大写**）
	 * - PRTS 目录名：`char_427_vigil_ita`、`char_2024_chyue_cn_topolect`（**小写**）
	 * 混用会查不到数据（台词为空 / 404）。
	 *
	 * 意大利语与中文方言的台词是独立录制的，charword 里是另一个目录。皮肤语音与语言变体
	 * 理论上可以叠加；实测 22 个皮肤都没有这两种变体，所以叠加时查不到就自动回退基础。
	 */
	private applyLangVariant(voiceId: string, lang: string): string {
		if (lang === "CN_TOPOLECT") return `${voiceId}_CN_TOPOLECT`;
		if (lang === "ITA") return `${voiceId}_ITA`;
		return voiceId;
	}

	/**
	 * 一个技能在「某个干员名下」可能出现的**文件名候选**（台词的键就是
	 * `#ext:WhichWay/audio/{语言}/{候选}{序号}`）。
	 *
	 * 三个来源缺一不可，去掉任何一个都会让某类技能的台词漏写：
	 * - `skill`：作者按技能名写的台词（`line()` 的常规写法）；
	 * - `base`：引擎实际使用的文件名前缀。借用配音（`audio: "其它技能"`）时它是引用链终点，
	 *   与技能名不同；共享技能启用后缀命名时它还是 `{终点}_{干员}`；
	 * - `{skill}_{char}`：`audioname` 命中干员但没触发后缀命名时，引擎仍会追加 `_干员`。
	 *
	 * @returns 去重后的候选名（保持稳定顺序，便于调试）
	 */
	private lineAddressNames(skill: string, char: string, base?: string): Set<string> {
		const names = new Set<string>([skill]);
		if (base) names.add(base);
		const suffix = Array.isArray(lib.skill[skill]?.audioname) && lib.skill[skill].audioname.includes(char) ? `_${char}` : "";
		if (suffix) names.add(`${skill}${suffix}`);
		return names;
	}

	/**
	 * 干员在某个配音语言下的台词表键（即 `charword_table` 里 `voiceAsset` 的目录名）。
	 *
	 * 绝大多数语言共用一个文本（`char_102_texas`），只有意大利语与中文方言有独立文本，
	 * 目录名带 `_ITA` / `_CN_TOPOLECT` 后缀——这两种必须分开取，否则会显示成普通话版。
	 *
	 * @returns 台词表键；该干员不是明日方舟角色、或数据未加载时返回 undefined
	 */
	getVoiceWordkey(char: string, lang: string): string | undefined {
		const arkCharId = get.character(char)?.whichWay?.arknight?.charId;
		if (!arkCharId) return undefined;
		if (lang === "ITA") return `${arkCharId}_ITA`;
		if (lang === "CN_TOPOLECT") return `${arkCharId}_CN_TOPOLECT`;
		return arkCharId;
	}

	/**
	 * 把「按技能名注册的台词」镜像到「实际音频地址」上。
	 *
	 * 引擎取台词的键是 `#[音频地址]`（`get/audio.ts` 的 `textMap`）：地址在默认路径 `skill/`
	 * 时会被剥成技能名，所以在 `audio: 2` 阶段写 `#yinghuomrfz1` 是对的。但
	 * {@link applySkillAudio} 会把 `info.audio` 改写成 `ext:WhichWay/audio/{语言}:{N}`，
	 * 地址随之变成 `ext:WhichWay/audio/{语言}/{技能名}{序号}`，引擎要查的键就是
	 * `#ext:WhichWay/audio/{语言}/{技能名}{序号}` —— 与 `line()` / 手写的 `#技能名N`
	 * 对不上，结果是 `get.Audio.skill(...).textList` 恒为空：武将卡、千幻聆音的台词都不显示，
	 * 而语音照常能播（播放走 fileList，与 textList 无关），因此很难察觉。
	 *
	 * 这里在改写之后补一次别名：**同名的**键搬到新目录下；另外当引擎给地址加了 `_干员`
	 * 后缀（`audioname` 命中，此时仍用不带后缀的 `#技能名N` 写台词），再额外搬一份到带后缀的地址。
	 * 只读取 `lib.translate`、不覆盖已存在的地址键，可反复调用（切换配音语言会再跑一遍）。
	 *
	 * @param skill 技能名（台词通常就按它注册）
	 * @param char 干员名（`audioname` 命中时引擎会给地址追加 `_干员`）
	 * @param base 引擎实际使用的文件名前缀（见 `getAudioBaseName`，引用链终点可能与 `skill` 不同）
	 * @param lang 配音语言（即地址里的目录名）
	 * @param count 引擎会生成的候选数量（`audio: true` 为 1、`audio: 2` 为 2……）
	 */
	private mirrorSkillLines(skill: string, char: string, base: string, lang: string, count: number): void {
		const dir = `ext:WhichWay/audio/${lang}/`;
		const names = this.lineAddressNames(skill, char, base);
		for (const name of names) {
			this.copyLine(`#${name}`, `#${dir}${name}`);
			for (let i = 1; i <= count; i++) this.copyLine(`#${name}${i}`, `#${dir}${name}${i}`);
		}
		//地址带 `_干员` 后缀、但作者只写了不带后缀的台词（最常见）：
		//从 `#技能名N` 直接补一份到 `#dir/技能名_干员N`。已显式写的不覆盖。
		const suffix = Array.isArray(lib.skill[skill]?.audioname) && lib.skill[skill].audioname.includes(char) ? `_${char}` : "";
		if (suffix) {
			this.copyLine(`#${skill}`, `#${dir}${skill}${suffix}`);
			for (let i = 1; i <= count; i++) this.copyLine(`#${skill}${i}`, `#${dir}${skill}${suffix}${i}`);
		}
	}

	/**
	 * 共享技能跨配音语言时的台词兜底。
	 *
	 * `lib.skill[skill].audio` 只能写一个语言目录（实际是最后一个处理干员的语言），而引擎
	 * `get.Audio.skill({ skill, player })` 永远按这个全局路径查 `#ext:WhichWay/audio/{语言}/{技能}_{干员}{i}`。
	 * 干员自己的台词是由 `mirrorSkillLines` / `fillOnlineLines` 写在其本人语言目录下的，于是
	 * 最后一个干员语言不同的共享技能（如砥石）会让其他干员的台词全部查不到（武将卡显示「无台词」，
	 * 语音却仍能通过在线音源播放）。这里在初始化收尾时把每位干员自己语言下的台词再补一份到
	 * 当前全局路径；只补空位、不覆盖已有键，重复调用幂等。
	 */
	private mirrorSkillLinesToGlobalPath(skill: string, char: string): void {
		const target = this.getReferSkill(skill);
		const targetInfo = lib.skill[target];
		if (!targetInfo || typeof targetInfo.audio !== "string") return;
		const matched = targetInfo.audio.match(/^(.*):(\d+)$/);
		if (!matched) return;
		const [, globalDir, countText] = matched;
		const count = Number(countText);
		if (!Number.isFinite(count) || count <= 0) return;

		const ownLang = this.getSkillLang(skill, char);
		const ownDir = `ext:WhichWay/audio/${ownLang}/`;
		if (ownDir === `${globalDir}/`) return;
		const base = this.getAudioBaseName(skill, char);
		for (let i = 1; i <= count; i++) {
			this.copyLine(`#${ownDir}${base}${i}`, `#${globalDir}/${base}${i}`);
		}
	}

	/** 台词别名：`to` 尚未登记时，把 `from` 的台词复制过去（`from` 不存在就什么都不做） */
	private copyLine(from: string, to: string): void {
		const text = lib.translate[from];
		if (typeof text !== "string") return;
		if (lib.translate[to] === void 0) lib.translate[to] = text;
	}

	/**
	 * 解析 `audio` 配置得到音频数量与（可选的）配音标题列表。
	 *
	 * 统一走 {@link normalizeAudio}：数组先归一化成 `{ default: [...] }`，
	 * 之后只有「对象形态」一条处理路径。
	 */
	private parseAudioCount(audio: unknown): { count: number; voices: string[] } | undefined {
		const normalized = this.normalizeAudio(audio);
		if (!normalized) return undefined;

		//数量形态（`audio: 2` / `true`）：没有具体标题
		if (this.isCountOnlyAudio(normalized)) {
			const count = normalized.default as number;
			//`true` 归一化成 1，与引擎语义一致
			return { count: Math.max(1, count), voices: [] };
		}

		const entries = this.expandAudioEntries(normalized);
		if (!entries) return undefined;
		return { count: entries.length, voices: entries.map(entry => entry.title) };
	}

	// ============ 按皮肤指定语音（audio 为对象） ============
	//
	// 归一化：**只处理对象形态**。
	//   audio: ["作战中1","作战中2"]        ⇒ { default: ["作战中1","作战中2"] }
	//   audio: 2 / true                     ⇒ { default: 2 }（数字保持数字，语义交给下游）
	// 对象形态：key = 皮肤 id 或 "default"，value = 该皮肤下要用到的语音条目。
	//   同一个标题可以出现在多个皮肤下（残余的「部署1」与基础的「部署1」是两条不同的音频）。

	/**
	 * 「技能|干员」→ 归一化后的「肤色 id → 条目列表」。
	 *
	 * 为什么单独存表、而不是塞进 `info.audio`：
	 * `lib.skill[x].audio` 必须保持**字符串**形态（`ext:WhichWay/audio/{语言}:{N}`），
	 * 因为扩展内有多处代码对它做字符串操作（`nonameEx/custom/skill.ts` 的 `getSkillAudioPath`、
	 * `char_1044_hsgma2.ts` 的 `logAudio`，都是 `path.replace(path.slice(-2), "")`），
	 * 一旦变成数组就会当场抛错。皮肤信息只影响「取哪条 URL」，与引擎解析路径无关，因此旁路存放。
	 *
	 * 这里的 key 已从**皮肤 id** 解析成**语音库目录名**（`voiceId`），`undefined` 表示基础语音。
	 */
	private _skinEntries = new Map<string, { skinId: string; voiceId?: string; titles: string[] }[]>();

	/**
	 * 该 (技能, 干员) 归一化后的条目组（按皮肤分组）。
	 *
	 * 返回的是**展开后的扁平序列**：把每个皮肤下的条目依次摊平，每条带上它的语音库，
	 * 顺序即最终 `fileList` 的顺序。这样「残余的部署1」和「基础的部署1」会各占一个下标，
	 * 互不覆盖。
	 */
	skinVoicesOf(skill: string, char: string): Array<string | undefined> {
		const groups = this._skinEntries.get(`${skill}|${char}`);
		if (!groups?.length) return [];
		const flat: Array<string | undefined> = [];
		for (const group of groups) for (let i = 0; i < group.titles.length; i++) flat.push(group.voiceId);
		return flat;
	}

	/** 该 (技能, 干员) 展开后的配音标题序列（与 `skinVoicesOf` 等长） */
	skinTitlesOf(skill: string, char: string): string[] {
		const groups = this._skinEntries.get(`${skill}|${char}`);
		if (!groups?.length) return [];
		return groups.flatMap(group => group.titles);
	}

	/**
	 * 把 `audio` 归一化成**对象形态**（key = 皮肤 id 或 `"default"`，value = 条目列表）。
	 *
	 * 这是本模块唯一接受的输入形态，其它写法都当语法糖先转过来：
	 * ```ts
	 * audio: ["作战中1", "作战中2"]   // 语法糖
	 * // ⇒ { default: ["作战中1", "作战中2"] }
	 *
	 * audio: { default: ["部署1"], "char_003_kalts@boc#6": ["部署1"] }
	 * // 同一个标题「部署1」在两个皮肤下各有一条，谁都不会覆盖谁
	 * ```
	 *
	 * 数字 / 布尔的处理：`audio: 2` 表示「用默认池随机挑 2 条」，没有标题可言，
	 * 因此转成 `{ default: 2 }`，由下游按「数字 = 数量」处理（见 {@link isCountOnlyAudio}）。
	 *
	 * @returns 归一化后的对象；无法识别时返回 undefined
	 */
	normalizeAudio(audio: unknown): Record<string, string[] | number> | undefined {
		if (audio === false || audio === undefined || audio === null) return undefined;
		//数字 / true：数量形态，没有具体标题
		if (typeof audio === "number") return { default: audio };
		if (audio === true) return { default: 1 };
		//数组：语法糖 ⇒ { default: [...] }
		if (Array.isArray(audio)) return { default: audio.map(String) };
		//字符串：引用其它技能 / 已是 ext: 路径，不属于本次归一化的范畴
		if (typeof audio === "string") {
			//已被本模块改写过的形态（`ext:WhichWay/audio/{语言}:{N}`）：
			//从尾部数字还原成「数量」，这样重复调用 applySkillAudio 也能正确解析
			const matched = audio.match(/:(\d+)$/);
			if (matched) return { default: parseInt(matched[1]) };
			return undefined;
		}
		if (typeof audio !== "object") return undefined;

		const result: Record<string, string[] | number> = {};
		for (const [skinId, value] of Object.entries(audio as Record<string, unknown>)) {
			//value 允许单个标题（写法更省事）或标题数组
			if (typeof value === "string") result[skinId] = [value];
			else if (typeof value === "number") result[skinId] = value;
			else if (Array.isArray(value)) result[skinId] = value.map(String);
			//其它类型（对象/布尔/null）忽略：类型上不允许，运行期硬写就当没写
		}
		return Object.keys(result).length ? result : undefined;
	}

	/** 归一化结果是否只有数量、没有具体标题（`audio: 2` 这类） */
	private isCountOnlyAudio(normalized: Record<string, string[] | number>): boolean {
		const keys = Object.keys(normalized);
		return keys.length === 1 && keys[0] === "default" && typeof normalized.default === "number";
	}

	/**
	 * 展开成引擎可用的扁平序列：`[{ title, voiceId }]`。
	 *
	 * - `"default"` 组不解析语音库（`voiceId` 为 undefined，即干员自己的）；
	 * - 其它组按 `skinId → voiceId` 解析。⚠️ **查不到就抛错、不要兜底**：
	 *   这是作者写错了皮肤 id 或 `skin_table` 没加载，属于必须暴露的配置错误。
	 *   静默降级/丢弃只会让「配音不响」变成查不出原因的悬案。
	 * - 组内顺序 = 作者书写顺序；组间顺序 = 对象键顺序，但 `default` 始终排在最前
	 *   （保证「基础语音」在下标 0..N 起点，便于人工排查）。
	 *
	 * @returns 扁平条目序列；数量形态（没有标题）时返回 undefined
	 */
	private expandAudioEntries(normalized: Record<string, string[] | number>): Array<{ title: string; voiceId?: string }> | undefined {
		const skinIds = Object.keys(normalized);
		//default 在前，其余保持书写顺序
		skinIds.sort((a, b) => (a === "default" ? -1 : b === "default" ? 1 : 0));

		const entries: Array<{ title: string; voiceId?: string }> = [];
		for (const skinId of skinIds) {
			const value = normalized[skinId];
			//数量形态没有标题，交给下游按「数量」处理
			if (typeof value === "number") return undefined;
			if (!value.length) continue;

			let voiceId: string | undefined;
			if (skinId !== "default") {
				voiceId = this.getVoiceIdBySkinId(skinId);
				if (voiceId === void 0) {
					throw new Error(`[whichWayAudio] 皮肤 ${skinId} 找不到对应语音库：skin_table 未加载，或该皮肤没有专属语音（voiceId 为空）`);
				}
			}
			for (const title of value) entries.push({ title, voiceId });
		}
		return entries.length ? entries : undefined;
	}

	/**
	 * 把作者写的 **skinId** 解析成 **voiceId**（真正的语音库目录名）。
	 *
	 * 这两者几乎总是不同（22 个有语音的皮肤里 22 个都不同）：
	 * ```
	 * char_003_kalts@boc#6     → char_003_kalts_boc#6   （残余）
	 * char_311_mudrok@summer#6 → char_311_mudrok#1      （多个皮肤共用一个语音库）
	 * ```
	 * 数据来自 `skin_table.charSkins[].voiceId` 的精简映射（见 arknight 模块）。
	 *
	 * @param skinId 作者写的皮肤 id
	 * @returns 语音库目录名；查不到时返回 undefined（调用方按基础语音处理）
	 */
	getVoiceIdBySkinId(skinId: string): string | undefined {
		return whichWayArknight.getSkinVoiceId(skinId);
	}

	/**
	 * 把 voiceId 拼成 PRTS 的目录名。
	 *
	 * PRTS 的路径规则与 skinId 不同：`@` → `_`，`#` → **`__`（双下划线）**。
	 * ```
	 * char_003_kalts_boc#6 → char_003_kalts_boc__6
	 * ```
	 * 已实测：22 个皮肤 × 4 种语言共 88 个组合全部 200。
	 */
	prtsVoiceDir(voiceId: string): string {
		return voiceId.replace(/@/g, "_").replace(/#/g, "__");
	}

	/**
	 * 该技能在该干员名下的本地文件名前缀。
	 *
	 * 引擎在解析路径时用的是**引用链终点技能名**，并在 audioname 命中该干员时追加 `_干员`，
	 * 这里必须与之完全一致，否则存在性判断与下载文件名都会错位。
	 */
	getAudioBaseName(skill: string, char: string): string {
		const target = this.getReferSkill(skill);
		if (this._suffixSkills.has(skill)) return `${target}_${char}`;
		const info = lib.skill[target];
		if (info && Array.isArray(info.audioname) && info.audioname.includes(char)) return `${target}_${char}`;
		return target;
	}

	/**
	 * 取 (技能, 干员) 的在线配音标题；数字型 audio 从中随机抽取并持久化，保证每次选中一致
	 */
	getSkillVoices(skill: string, char: string): string[] {
		const key = `${skill}_${char}`;
		const cached = this._voiceCache.get(key);
		if (cached) return cached;

		const stored = audioSave.onlineVoicesTitle[key];
		if (Array.isArray(stored) && stored.length) {
			this._voiceCache.set(key, stored);
			return stored;
		}

		const parsed = this.parseAudioCount(lib.skill[this.getReferSkill(skill)]?.audio);
		let titles: string[];
		let persist = false;
		if (parsed?.voices.length) {
			titles = parsed.voices.slice();
		} else {
			const count = Math.max(1, Math.min(parsed?.count ?? 2, DEFAULT_VOICE_TITLES.length));
			titles = DEFAULT_VOICE_TITLES.randomGets(count);
			persist = true;
		}
		return this.cacheSkillVoices(skill, char, titles, persist);
	}

	/** 固化 (技能, 干员) 的在线配音标题 */
	cacheSkillVoices(skill: string, char: string, titles: string[], persist = false): string[] {
		const key = `${skill}_${char}`;
		this._voiceCache.set(key, titles);
		audioSave.onlineVoicesTitle[key] = titles;
		//随机抽出的标题必须随配置落盘，否则重启后会重新随机遇上本地文件而造成的台词错位
		if (persist) whichWayUtil.saveConfig("audioConfig", audioSave);
		return titles;
	}

	// ============ 在线配音表 ============

	getWebPlay(skill: string, char: string): whichWayWebPlay | undefined {
		return this._webPlayMap.get(skill)?.get(char);
	}

	setWebPlay(skill: string, char: string, instance: whichWayWebPlay): void {
		let map = this._webPlayMap.get(skill);
		if (!map) this._webPlayMap.set(skill, (map = new Map()));
		map.set(char, instance);
	}

	clearWebPlay(skill: string, char: string): void {
		this._webPlayMap.get(skill)?.delete(char);
	}

	/**
	 * 按玩家查找在线配音实例：依次尝试 name/name1/name2/显示名，再回退到引用技能
	 */
	findWebPlay(skill: string, player: Player | string): whichWayWebPlay | undefined {
		const names = resolvePlayerNames(player);
		const target = this.getReferSkill(skill);
		for (const skillName of skill === target ? [skill] : [skill, target]) {
			for (const name of names) {
				const found = this.getWebPlay(skillName, name);
				if (found) return found;
			}
		}
		return undefined;
	}

	/**
	 * 按 (技能, 干员) 查找解析好的本地音频信息。
	 *
	 * 共享技能的全局 info.audio 只可能保留最后处理的干员语言；这里提供每个干员自己的
	 * 语言目录、文件名前缀与音频条数，播放钩子据此纠正被覆盖的路径。
	 */
	findResolvedAudio(skill: string, player: Player | string): { lang: string; base: string; count: number; exists: boolean } | undefined {
		const target = this.getReferSkill(skill);
		for (const name of resolvePlayerNames(player)) {
			const found = this._resolvedAudio.get(`${skill}|${name}`) || this._resolvedAudio.get(`${target}|${name}`);
			if (found) return found;
		}
		return undefined;
	}

	/** 构造某个 (技能, 干员) 的本地候选文件列表；本地没有文件时返回 undefined */
	getPerCharLocalAudioFiles(skill: string, player: Player | string): string[] | undefined {
		const resolved = this.findResolvedAudio(skill, player);
		if (!resolved?.exists || resolved.count <= 0) return undefined;
		return Array.from({ length: resolved.count }, (_, i) => `ext:WhichWay/audio/${resolved.lang}/${resolved.base}${i + 1}.mp3`);
	}

	/**
	 * 取 audioname2 中命中该玩家的配置值。
	 *
	 * 引擎原生 audioname2 用于"按角色覆盖 audio"，命中后通常为以下几种：
	 * - 干员代码写的「借用别的技能配音」（`info.audioname2[player.name] = "bianyimrfz"`）→
	 *   需要转交那个技能处理，否则在线配音会播错人；
	 * - 其它（如引用核心技能）→ 交回引擎。
	 *
	 * 注意：**本地配音的路径不再走 audioname2**（会与"技能别名"语义冲突，
	 * 并会让千幻聆音等扩展崩溃）——本地路径由 `info.audio` 覆写 + `info.audioname`
	 * 数组按角色追加后缀共同完成。
	 */
	getAudioname2Value(info: Skill, player: Player | string): string | undefined {
		const map = (info as any)?.audioname2 as Record<string, unknown> | undefined;
		if (!map) return undefined;
		for (const name of resolvePlayerNames(player)) {
			const value = map[name];
			if (typeof value === "string") return value;
		}
		return undefined;
	}

	// ============ 引擎 API 覆盖 ============

	async override(): Promise<void> {
		await whichWayAPIOverride.appendHook("game.trySkillAudio", {
			//⚠ 这里**必须是同步函数**：appendHook 的同步包装层用 `beforeResult === false` 判断是否短路
			//（override/index.js:116），而 async 函数返回的是 Promise，`return false` 永远拦不住引擎。
			//一旦拦不住，在线配音就会既走扩展的 web.play() 又走引擎的本地文件请求（刷 404），
			//并且下面拦截重复配音的 `return false` 也会一并失效。
			before: function (skill, player, directaudio, nobroadcast, skillInfo, args) {
				if (!lib.config.background_speak) {
					return false;
				}

				const trueSkill = whichWayAudio.getReferSkill(skill);

				//⚠ 去重只对本扩展的技能生效：重复配音问题源自扩展语音包的多样本随机播放，
				//对本体技能生效会误吞本体武将 30 秒内第二次触发时的配音。
				if (window.whichWaySave.hasSkill(skill) || window.whichWaySave.hasSkill(trueSkill)) {
					if (whichWayAudio.isRepeatedSkillAudio(skill, player, directaudio)) {
						console.log(`[驶舰之向] 已拦截重复的技能配音：${skill} / ${typeof player === "string" ? player : get.name(player)}`);
						return false;
					}
					whichWayAudio.markSkillAudioPlayed(skill, player);
				}

				const info: Skill = skillInfo || lib.skill[trueSkill];
				const infox: Skill = skillInfo || lib.skill[skill];

				if (!info || !infox) {
					return false;
				}
				if (infox.direct && !directaudio) {
					return false;
				}
				if (lib.skill.global.includes(skill) && !infox.forceaudio) {
					return false;
				}

				const audioname2 = whichWayAudio.getAudioname2Value(infox, player);
				if (audioname2 !== undefined) {
					if (audioname2 !== skill && !audioname2.startsWith("ext:") && window.whichWaySave.hasSkill(audioname2)) {
						game.trySkillAudio(audioname2, player, directaudio, true, void 0, args);
						return false;
					}
					return;
				}

				const web = whichWayAudio.findWebPlay(skill, player);
				if (web && !web.useLocalAudio) {
					//在线配音：本地文件必然缺失，交回引擎只会刷 404，因此由扩展播放并短路
					web.play();
					return false;
				}

				//共享技能不同干员语言不同：全局 info.audio 只保留最后调用者的语言目录，
				//当它和当前干员实际语言不一致时，按当前干员的解析结果直接播放，
				//否则另一语言的干员会去错误目录找文件（本地配音静默）。
				if (!skillInfo) {
					const resolved = whichWayAudio.findResolvedAudio(skill, player);
					const targetInfo = lib.skill[trueSkill];
					const globalAudio = typeof targetInfo?.audio === "string" ? targetInfo.audio : "";
					if (resolved?.exists && resolved.count > 0 && !globalAudio.startsWith(`ext:WhichWay/audio/${resolved.lang}:`)) {
						const audioList = whichWayAudio.getPerCharLocalAudioFiles(skill, player);
						if (audioList?.length) {
							game.tryAudio({ audioList });
							return false;
						}
					}
				}

				//本地配音：**仍然交给引擎按原生方式播放**（兼容性优先，例如录像回放、其它扩展的
				//音频钩子都依赖引擎流程）。安全性由 game.tryAudio 钩子保证：它把本扩展的候选裁成
				//一条确实存在的文件，因此不会出现「能播 + 缺失」的混合列表去触发 tryAudio 的重试循环。
				return;
			},
		});

		await whichWayAPIOverride.appendHook("game.tryDieAudio", {
			before: function (player) {
				const name = typeof player === "string" ? player : player ? get.name(player) : void 0;
				if (!name) return;
				const info: WhichWayCharacter = get.character(name);

				//initDieAudio 只在本地文件缺失时才挂 dieAudio，因此有实例就意味着要走在线
				if (!info?.whichWay?.dieAudio) return;
				if (whichWayUtil.config("useLocalAudio")) return;

				info.whichWay.dieAudio.play();
				return false;
			},
		});

		// ============ 播放层裁剪 ============
		// 引擎所有播放入口最终都走 game.tryAudio，且传入的 audioList 一律是 fileList（字符串数组）：
		// game/index.js:2686（trySkillAudio）、2699（tryDieAudio）、
		// ui/click/index.js:3705/3730/4079/4104（本体详情弹窗的语音预览，不走 trySkillAudio）。
		// 在这里把本扩展的候选裁成一条：既切断 tryAudio 的无限重试，又完全不触碰 Audio 实例的
		// textList/textMap —— 台词保持引擎原样（在解析层裁剪会让千幻聆音等只读台词的调用方丢词）。
		// 在线配音组合的本地文件必然全部缺失 ⇒ 这里会把扩展条目全部去掉，不会刷 404。
		await whichWayAPIOverride.appendHook("game.tryAudio", {
			//必须是同步函数：appendHook 的同步包装层用数组替换参数
			before: function (options: any) {
				if (!options || typeof options !== "object" || Array.isArray(options)) return;
				const audioList = options.audioList;
				if (!Array.isArray(audioList) || !audioList.length) return;
				whichWayAudio.auditEngineAudioList(audioList);
				const trimmed = whichWayAudio.trimOwnAudioList(audioList);
				//一条本扩展候选都没有（本体技能/其它扩展）⇒ 原样交回引擎
				if (trimmed == void 0) return;
				return [{ ...options, audioList: trimmed }];
			},
		});

		// ============ 扩展语音的 onError 熔断 ============
		// 引擎 game.tryAudio 的 `refresh` 只由 onCanPlay 置真且**永不复位**：一旦成功加载过一次，
		// 之后任何一次 onError 都会让 play() 把候选列表重新填满再随机播一条 ⇒
		// 「一句配音播完又随机播另一句、永不停止」。候选只剩一条也没用（单条反复失败同样循环）。
		// 唯一出口就是 game.playAudio 的 onError（game/index.js:2540），这里把它换成熔断版本：
		// 失败即静默结束（默认不重试），并打印一次失败详情（实际请求地址 / MediaError.code / 状态）。
		await whichWayAPIOverride.appendHook("game.playAudio", {
			//必须是同步函数：appendHook 的同步包装层用 `beforeResult === false` 判短路、用数组替换参数
			before: function (...args: any[]) {
				//只接管「单对象 options」形态；位置参数形态（playAudio("a","b")）一律透传
				const options = args.length === 1 ? args[0] : void 0;
				if (!options || typeof options !== "object" || Array.isArray(options)) return;
				if (!whichWayAudio.isOwnAudioPath(options.path)) return;
				//浅拷贝后替换 onError，避免污染调用方（tryAudio 闭包）持有的对象
				return [{ ...options, onError: whichWayAudio.wrapSkillAudioError(options.path, options.onError) }];
			},
		});
	}

	// ============ 对外 API ============

	/**
	 * 检查音频文件夹是否存在，不存在则创建
	 *
	 * 已并入 ensureAudioCache：建目录与扫描在同一次扁平遍历中完成，不再各自发起 IPC。
	 */
	async checkAudioFolder(): Promise<void> {
		await this.ensureAudioCache();
	}

	/**
	 * 下载音频
	 * @param {string} skill 技能名
	 * @param {string} char 角色名
	 * @param {string[]} urls 音频地址
	 * @param {string} [lang] 配音语言
	 * @param {boolean} [dieAudio=false] 是否是死亡音频
	 */
	async downloadAudio(skill: string, char: string, urls: string[], lang?: string, dieAudio: boolean = false): Promise<void> {
		if (urls === void 0) throw new Error("url is undefined");
		if (lang === void 0) {
			lang = this.getCharacterLang(char);
		}

		const path = whichWayFile.compilePath(`audio:${lang}${dieAudio ? "/die" : ""}/`);
		//文件名必须与引擎解析出的路径一致：技能用「引用链终点技能名（共享技能带干员后缀）」，
		//阵亡用引擎拼的 `DieAudio.name`（= 武将注册名）+ 序号，即 `die/{武将名}{i}.mp3`
		const base = dieAudio ? char : this.getAudioBaseName(skill, char);
		const tempDir = `json:cache/audio-download/${Date.now()}_${Math.random().toString(36).slice(2, 8)}/`;
		const tempFiles: string[] = [];
		const payloads: Array<{ file: string; data: any }> = [];
		try {
			//先全部下载到临时目录并校验，任何一条失败都不写正式目录 / 缓存，
			//避免多段配音下到一半失败时把“已存在第 1 条”永久写进缓存
			for (let i = 0; i < urls.length; i++) {
				const file = `${base}${i + 1}.mp3`;
				const tempFile = `${i + 1}.mp3`;
				const ok = await whichWayFile.download(urls[i], tempDir, tempFile);
				if (!ok) throw new Error(`下载失败：${file}`);
				const tempFull = `${tempDir}${tempFile}`;
				tempFiles.push(tempFull);
				//引擎不校验 HTTP 状态码，404 的 HTML 也会被写成 mp3；校验失败的文件不能进缓存
				if (!(await whichWayFile.isLikelyAudioFile(tempFull))) {
					throw new Error(`下载内容不是有效音频：${file}`);
				}
				const data = await game.promises.readFile(whichWayFile.compilePath(tempFull));
				payloads.push({ file, data });
			}

			//写正式文件前保留旧文件备份，写盘中途失败时回滚，避免留下半组新文件
			const backups = new Map<string, any>();
			for (const payload of payloads) {
				try {
					backups.set(payload.file, await game.promises.readFile(whichWayFile.compilePath(`${path}${payload.file}`)));
				} catch (e) {
					backups.set(payload.file, undefined);
				}
			}
			try {
				for (const payload of payloads) {
					await game.promises.writeFile(payload.data, path, payload.file);
				}
			} catch (writeError) {
				for (const payload of payloads) {
					try {
						const old = backups.get(payload.file);
						if (old !== undefined) await game.promises.writeFile(old, path, payload.file);
						else await whichWayFile.removeFile(`${path}${payload.file}`);
					} catch (rollbackError) {
						console.error(`[whichWayAudio] 回滚音频文件 ${payload.file} 失败`, rollbackError);
					}
				}
				throw writeError;
			}
			//整组全部成功落盘后才写缓存并提示成功
			for (const payload of payloads) {
				const fullPath = `${path}${payload.file}`;
				this._addAudioCacheEntry(fullPath);
				whichWayToast.showToast(`下载${payload.file}成功`);
				whichWayToast.removeToastById(`whichWayAudioDownLoad_${payload.file}`);
			}
		} catch (e) {
			whichWayToast.showToast(`下载配音失败：${e?.message ?? e}`, 3000, "topRight");
			throw e;
		} finally {
			for (const tempFile of tempFiles) await whichWayFile.removeFile(tempFile);
		}

		if (!dieAudio) await this.initAudio(skill, char);
		else this.initDieAudio(get.character(char), char);
	}

	/**
	 * 获取所有缺失配音的信息列表
	 * @param {boolean} [allLangs=false] 是否获取所有可用语言的配音，而不仅仅是当前语言
	 * @returns {Promise<Array<{type: 'skill'|'die', skill?: string, char: string, urls: string[], lang: string}>>}
	 */
	async getMissingAudioList(allLangs: boolean = false): Promise<Array<{ type: "skill" | "die"; skill?: string; char: string; urls: string[]; lang: string }>> {
		await this.ensureAudioCache();
		const tasks: Array<{ type: "skill" | "die"; skill?: string; char: string; urls: string[]; lang: string }> = [];

		for (const char of window.whichWaySave.allCharacters) {
			const skills = this.getAudioSkills(char);
			if (!skills.length) continue;

			const avaiableLangs = whichWayArknight.getAviableLangs(char) || [];
			const defaultLang = this.getCharacterLang(char);
			const langsToCheck = allLangs ? avaiableLangs.filter(l => l !== "CUSTOM") : [defaultLang];
			if (!langsToCheck.length) continue;

			for (const skill of skills) {
				if (!window.whichWaySave.hasSkill(skill)) continue;
				const base = this.getAudioBaseName(skill, char);
				//标题与语音库必须成对取自同一份归一化结果：
				//audioname 里该武将的配置 > audioname.default > 皮肤分组 > getSkillVoices()
				const perCharTitles = this.charAudioTitlesOf(skill, char);
				const skinTitles = this.skinTitlesOf(skill, char);
				const titles = perCharTitles?.length ? perCharTitles : skinTitles.length ? skinTitles : this.getSkillVoices(skill, char);
				//按皮肤指定的语音：第 i 条要从对应皮肤的语音库下载；武将配置没有皮肤维度
				const voices: Array<string | undefined> = perCharTitles?.length ? [] : this.skinVoicesOf(skill, char);
				for (const lang of langsToCheck) {
					if (lang === "CUSTOM") continue;
					if (!titles.length) continue;
					const allExist = titles.every((_, i) => this._audioExistCache!.has(whichWayFile.compilePath(`audio:${lang}/${base}${i + 1}.mp3`)));
					if (allExist) continue;
					tasks.push({
						type: "skill",
						skill,
						char,
						urls: titles.map((title, i) => this.compileVoicePath(char, lang, title, voices[i])),
						lang,
					});
				}
			}

			for (const lang of langsToCheck) {
				if (lang === "CUSTOM") continue;
				//标题与语音库必须成对取自同一份归一化结果（对象形态按皮肤指定时也要下对语音库）
				const dieTitles = this.dieTitlesOf(char);
				const titles = dieTitles.length ? dieTitles : [DEFAULT_DIE_VOICE_TITLE];
				const dieVoices = this.dieVoicesOf(char);
				//逐条检查；旧命名的单条 `die/{武将名}.mp3` 只算第 1 条
				const allExist = titles.every((_, i) => this._audioExistCache!.has(whichWayFile.compilePath(`audio:${lang}/die/${char}${i + 1}.mp3`)) || (i === 0 && this.hasLegacyDieAudio(char, lang)));
				if (allExist) continue;
				tasks.push({
					type: "die",
					char,
					urls: titles.map((title, i) => this.compileVoicePath(char, lang, title, dieVoices[i])),
					lang,
				});
			}
		}

		return tasks;
	}

	/**
	 * 显示下载模式选择对话框
	 * @returns {Promise<boolean|null>} 用户选择：true=下载所有语言，false=仅下载当前语言，null=取消
	 */
	async showDownloadModeDialog(): Promise<boolean | null> {
		return new Promise(resolve => {
			const container = document.createElement("div");
			document.body.appendChild(container);

			const app = createApp(AudioDownloadDialog, {
				onSelect: (mode: boolean) => {
					app.unmount();
					container.remove();
					resolve(mode);
				},
				onClose: () => {
					app.unmount();
					container.remove();
					resolve(null);
				},
			});

			app.mount(container);
		});
	}

	/**
	 * 一键下载所有缺失配音
	 * @param {Function} [onProgress] 进度回调函数 (current: number, total: number, info: string) => void
	 * @param {boolean} [allLangs] 是否下载所有语言，true=所有语言，false=仅当前语言
	 */
	async downloadAllMissingAudio(onProgress?: (current: number, total: number, info: string) => void, allLangs?: boolean): Promise<void> {
		const tasks = await this.getMissingAudioList(allLangs ?? false);

		if (tasks.length === 0) {
			whichWayToast.showToast("没有发现缺失的配音文件", 3000, "topRight", "whichWayAudioDownloadAll");
			return;
		}

		const langLabel = allLangs ? "所有可用语言" : this.getCharacterLang(tasks[0]?.char);

		whichWayToast.showToast(`发现 ${tasks.length} 个缺失配音（${langLabel}），开始下载...`, 5000, "topRight", "whichWayAudioDownloadAll");

		let successCount = 0;
		let failCount = 0;
		let finished = 0;

		//小并发下载：串行时每个任务都要等一次网络往返，4 路并发能显著缩短总耗时，
		//又不至于把 fs server 的写队列打满
		const concurrency = 4;
		let cursor = 0;
		const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, async () => {
			while (true) {
				const index = cursor++;
				if (index >= tasks.length) return;
				const task = tasks[index];
				const current = ++finished;

				if (onProgress) {
					onProgress(current, tasks.length, `正在下载 ${task.char}${task.skill ? ` - ${task.skill}` : " 死亡配音"} [${task.lang}]`);
				}

				try {
					await this.downloadAudio(task.skill || "", task.char, task.urls, task.lang, task.type === "die");
					successCount++;
				} catch (e) {
					failCount++;
					console.warn(`下载失败: ${task.char}${task.skill ? ` - ${task.skill}` : " 死亡配音"}`, e);
				}
			}
		});
		await Promise.all(workers);

		const message = `下载完成！成功 ${successCount} 个${failCount > 0 ? `，失败 ${failCount} 个` : ""}`;
		whichWayToast.showToast(message, 5000, "topRight", "whichWayAudioDownloadAll");
	}

	/**
	 * 获取技能的配音语言
	 * @param {string} skill 技能名
	 * @param {string} char 角色名
	 * @returns {string} 技能的配音语言
	 */
	getSkillLang(skill: string, char: string): string {
		if (char === void 0 || skill === void 0) throw new Error("char or skill is undefined");

		const key = `${skill}|${char}`;
		const cached = this._skillLangCache.get(key);
		if (cached !== undefined) return cached;

		let result: string;
		if (!this.inArknightChars(char)) {
			result = "CUSTOM";
		} else {
			const defaultLang = this.getCharacterLang(char) || audioSave.default;
			const custom = audioSave.custom[char];
			if (!custom) result = defaultLang;
			//用与初始化一致的完整技能集合（含 whichway.affiliates 附属技与 derivation），
			//custom.skills 只存基础技能列表，expandSkills 也不会展开 affiliates
			else result = this.getAudioSkills(char).includes(skill) ? custom.lang : defaultLang;
		}

		this._skillLangCache.set(key, result);
		return result;
	}

	/** inArknightChars 的记忆化包装（内部是数组 includes，逐个调用是 O(n²)） */
	private inArknightChars(char: string): boolean {
		let cached = this._inArkCache.get(char);
		if (cached === undefined) {
			cached = whichWayArknight.inArknightChars(char);
			this._inArkCache.set(char, cached);
		}
		return cached;
	}

	/**
	 * 当前正在播放的「试听」音频.
	 *
	 * 技能面板 / 配音设置里的试听按钮是**手动触发的单次播放**，与技能结算无关，
	 * 因此由扩展自己持有实例，才能做到「再点一次就停」「点另一条先停这一条」。
	 * 同一时刻只保留一条，避免两段配音叠在一起。
	 */
	private _previewAudio?: HTMLAudioElement;
	/** 当前试听的定位（技能 / 干员 / 第几条）；`line` 为空表示「整个技能随机一条」 */
	private _previewTarget?: { skill: string; name: string; line?: number };
	/** 试听开始 / 停止 / 自然结束时通知界面还原图标 */
	private _previewListeners = new Set<() => void>();

	/**
	 * 播放技能音频（试听，随机一条，无视 trySkillAudio 的限制）。
	 *
	 * 与自动播放的区别：**返回值可用于反向停止**，并且会通知 {@link onPreviewChange}
	 * 的订阅者，让界面把 Play 图标切成 Pause。
	 *
	 * @param skill 技能名
	 * @param name 干员名
	 * @returns 本次播放的音频实例；无音可播时返回 undefined
	 */
	playSkillAudio(skill: string, name: string): HTMLAudioElement | undefined {
		this.stopPreviewAudio();

		const web = this.findWebPlay(skill, name);
		if (web) {
			const audio = web.play();
			if (audio) this.trackPreview(audio, { skill, name });
			return audio;
		}

		//共享技能优先用按 (技能, 干员) 解析出的本地路径：全局 info.audio 只保留最后一位拥有者的语言
		const audioList = this.getPerCharLocalAudioFiles(skill, name) || get.Audio.skill({ skill, player: name }).fileList;
		//试听是明确的一次点击，不该被引擎的 1 秒去重吃掉（「播→停→再播」很容易落在 1 秒内）
		this.clearAudioDedupe(audioList);
		//autoplay 默认 true，所以返回值一定是音频元素而不是「延迟播放」的闭包
		const audio = game.tryAudio({ audioList }) as HTMLAudioElement;
		if (audio) this.trackPreview(audio, { skill, name });
		return audio;
	}

	/**
	 * 清掉引擎对这批音频的「1 秒内不重复播」记录。
	 *
	 * `game.playAudio` 在开头有 `if (!lib.config.repeat_audio && _status.skillaudio.includes(parsedPath)) return;`
	 * —— 它本意是防止技能反复触发时刷屏，但试听按钮是**用户明确点的一次**：
	 * 点了播放、停掉、又点一次，若落在 1 秒内就会被这条规则静默吞掉，表现为「按钮没反应」。
	 * 这里按引擎同一套路径归一化后把记录摘掉，只影响本扩展自己点名要播的那几条。
	 */
	private clearAudioDedupe(paths: string[]): void {
		const list = (_status as any).skillaudio;
		if (!Array.isArray(list) || !list.length) return;
		for (const path of paths) {
			if (typeof path !== "string" || !path) continue;
			const parsed = path.startsWith("ext:") ? path.replace(/^ext:/, "extension/") : `audio/${path}`;
			const index = list.indexOf(parsed);
			if (index >= 0) list.splice(index, 1);
		}
	}

	/**
	 * 播放技能的**指定**一条配音（试听用）。
	 *
	 * 「单独播放某条语音」必须按序号精确取文件，因此不能走 `game.tryAudio`（它随机取一条）：
	 * 这里直接拿 `get.Audio.skill(...).fileList[line]` 交给 `game.playAudio`。
	 * 在线配音（PRTS）没有稳定的"第几条"映射，退化为 {@link playSkillAudio} 的随机播放。
	 *
	 * @param skill 技能名
	 * @param name 干员名
	 * @param line 第几条（从 0 开始，对应 `audioList` 的下标）
	 * @param player 可选的完整 player 对象（需要带皮肤名时由调用方传入）
	 * @returns 本次播放的音频实例；该序号没有音频时返回 undefined
	 */
	playSkillLineAudio(skill: string, name: string, line: number, player?: any): HTMLAudioElement | undefined {
		this.stopPreviewAudio();

		const web = this.findWebPlay(skill, name);
		if (web) {
			//在线配音：voicesTitle[i] 就是下载后会写成 {前缀}{i+1}.mp3 的那一句，序号语义与本地一致
			const audio = web.playLine(line);
			if (audio) this.trackPreview(audio, { skill, name, line });
			return audio;
		}

		let path: string | undefined = this.getPerCharLocalAudioFiles(skill, name)?.[line];
		if (!path) {
			try {
				path = get.Audio.skill({ skill, player: player || name }).fileList[line];
			} catch (e) {
				console.warn(`[whichWayAudio] 取技能 ${skill} 的第 ${line + 1} 条配音失败：`, e);
				return undefined;
			}
		}
		if (!path) return undefined;

		//同 playSkillAudio：单次点击不该被 1 秒去重吞掉
		this.clearAudioDedupe([path]);
		//addVideo: false —— 试听是界面行为，不该写进录像回放
		const audio = game.playAudio({ path, addVideo: false });
		if (audio) this.trackPreview(audio, { skill, name, line });
		return audio;
	}

	/**
	 * 接管一个正在播放的音频：登记为当前试听、挂上结束回调。
	 *
	 * 只在 `ended` / `error` 上收回图标（`pause` 不收回：主动暂停也走 `pause`，
	 * 而那是 {@link stopPreviewAudio} 自己触发的，收回交给调用方统一处理）。
	 */
	private trackPreview(audio: HTMLAudioElement, target: { skill: string; name: string; line?: number }): void {
		this._previewAudio = audio;
		this._previewTarget = target;
		const done = () => {
			//只处理"当前这一条"的结束，避免上一条的 ended 迟到把新一条的状态清掉
			if (this._previewAudio !== audio) return;
			this._previewAudio = undefined;
			this._previewTarget = undefined;
			this.emitPreviewChange();
		};
		audio.addEventListener("ended", done);
		audio.addEventListener("error", done);
		this.emitPreviewChange();
	}

	/**
	 * 停止当前试听。可重复调用（没有在播时什么也不做）。
	 *
	 * @returns 是否确实停掉了一条
	 */
	stopPreviewAudio(): boolean {
		const audio = this._previewAudio;
		if (!audio) return false;
		this._previewAudio = undefined;
		this._previewTarget = undefined;
		this.silenceAudio(audio);
		this.emitPreviewChange();
		return true;
	}

	/**
	 * 让一条音频立刻静音并不可再自行响起。
	 *
	 * 不能只 `pause()`：`game.playAudio` 的 src 是**异步**挂上去的，而它同时设了
	 * `autoplay = true` 并在 `oncanplay` 里无条件 `audio.play()`。若用户在加载完成前就点了停止，
	 * 单靠 pause 会在 canplay 到达时又把声音放出来。因此这里把 autoplay 关掉、把 oncanplay 摘掉。
	 * 不动 `src`：清 src 会触发 error → 引擎 onError 重试链，反而更糟。
	 */
	private silenceAudio(audio: HTMLAudioElement): void {
		try {
			audio.autoplay = false;
			audio.oncanplay = null;
			audio.pause();
			//回到开头：再次播放时从头开始，而不是从上次的进度继续
			audio.currentTime = 0;
			//从 DOM 里摘掉：引擎只在 onended / onerror 里 remove()，被我们停在半路的那条会一直挂着
			audio.remove();
		} catch (e) {
			//忽略：源还没加载完时 currentTime 可能抛错，不影响已经暂停的事实
		}
	}

	/** 当前试听的定位（技能 / 干员 / 第几条）；没有在播时返回 undefined */
	getPreviewTarget(): { skill: string; name: string; line?: number } | undefined {
		if (!this._previewAudio || !this._previewTarget) return undefined;
		return { ...this._previewTarget };
	}

	/**
	 * 该 (技能, 干员) 的试听是否正在播放（不区分第几条）。
	 *
	 * 只认「登记在案的实例」而不看 `audio.paused`：`game.playAudio` 的 `src` 是异步挂上的，
	 * 点击后到真正开始播放之间 `paused` 恒为 true，用它判断会让图标迟迟不切换。
	 * 结束（`ended`）与出错（`error`）都会在 {@link trackPreview} 里清掉登记，状态不会滞留。
	 */
	isPreviewPlaying(skill: string, name: string): boolean {
		const target = this._previewTarget;
		if (!this._previewAudio || !target) return false;
		return target.skill === skill && target.name === name;
	}

	/**
	 * 订阅「试听状态变化」（开始 / 暂停 / 自然结束都会通知）。
	 *
	 * @returns 取消订阅的函数
	 */
	onPreviewChange(listener: () => void): () => void {
		this._previewListeners.add(listener);
		return () => this._previewListeners.delete(listener);
	}

	private emitPreviewChange(): void {
		for (const listener of this._previewListeners) {
			try {
				listener();
			} catch (e) {
				//订阅方异常不应影响播放链路
				console.warn("[whichWayAudio] 试听状态回调出错：", e);
			}
		}
	}

	/**
	 * 扩展技能组
	 */
	expandSkills(skills: string[]): string[] {
		const result = [...skills];
		for (const skill of skills) {
			const info = lib.skill[skill];
			if (!info) continue;
			//@ts-ignore
			const audio: string = info.audio;
			if (window.whichWaySave.hasSkill(audio)) {
				result.push(this.getReferSkill(audio));
			}
			if (info.derivation) {
				const extraSkills = Array.isArray(info.derivation) ? info.derivation : [info.derivation];
				for (const extraSkill of extraSkills) {
					if (window.whichWaySave.hasSkill(extraSkill)) {
						result.push(this.getReferSkill(extraSkill));
					}
				}
			}
		}
		return result;
	}

	/**
	 * 获取角色的配音语言
	 * @param {string} char 角色名
	 * @param {boolean} [translate=false] 是否翻译
	 * @returns {string} 角色的配音语言
	 */
	getCharacterLang(char: string, translate: boolean = false): string {
		if (char === void 0) throw new Error("char is undefined");

		let lang = this._charLangCache.get(char);
		if (lang === undefined) {
			const custom = audioSave.custom[char];
			if (custom) {
				lang = custom.lang;
			} else {
				const langs = this.getCharacterAvailableLang(char);
				if (!langs.length) lang = "CUSTOM";
				else if (langs.includes(audioSave.default)) lang = audioSave.default;
				else lang = langs[0];
			}
			this._charLangCache.set(char, lang!);
		}

		return translate ? whichWayArknight.getVoiceLangTranslation(lang!)! : lang!;
	}

	/**
	 * 获取角色可用的配音语言
	 * @param {string} char 角色名
	 * @returns {string[]} 角色可用的配音语言
	 */
	getCharacterAvailableLang(char: string): string[] {
		return get.character(char)?.whichWay?.arknight?.avaiableLangs || [];
	}

	/**
	 * 技能的音频是否存在（同步版本，需先 ensureAudioCache）
	 * @param {string} skill 技能名,如果是死亡配音此参数没有意义
	 * @param {string} char 角色名
	 * @param {boolean} [dieAudio=false] 是否是死亡音频
	 */
	exsitAudioSync(skill: string, char: string, dieAudio: boolean = false): boolean {
		if (!this._audioExistCache) return false;
		if (dieAudio) {
			const lang = this.getCharacterLang(char);
			//新命名（`die/{武将名}{i}.mp3`）与旧命名（`die/{武将名}.mp3`）都算「有阵亡配音」
			return this.getExistingDieAudioCount(char, lang) > 0 || this.hasLegacyDieAudio(char, lang);
		}
		const lang = this.getSkillLang(skill, char);
		const base = this.getAudioBaseName(skill, char);
		return this._audioExistCache.has(whichWayFile.compilePath(`audio:${lang}/${base}1.mp3`));
	}

	/**
	 * 对账「引擎要播放的候选音频」与「本地实际存在的文件」，有缺失时在控制台报警。
	 *
	 * ⛔ **只对本扩展语音生效**：本体技能（如 `skill/wfyuyan1.mp3`）与其它扩展的音频不在扩展的
	 * 存在性缓存（`_audioExistCache`）里，让它们参与对账只会被误报成“全部缺失”。
	 * 因此这里先用 `toAudioCacheKey()`（与 `game.playAudio` 熔断钩子共用同一套归一化）
	 * 筛出属于本扩展的候选；一条都筛不出来就直接返回，不做任何对账与打印。
	 *
	 * 排查价值：`info.audio` 里的数量与磁盘文件数应当一致（`applySkillAudio` 已按实际文件数写入）。
	 * 这里报出来就意味着两者对不上（下载不完整、文件被手工删过、语言切换后缓存过期…），
	 * 播放已被 `trimOwnAudioList` 兜住不会循环重试，但听众会听到比预期少的变体。
	 *
	 * @param audioList `game.tryAudio` 收到的候选（各入口一律是 `fileList` 字符串数组）
	 */
	auditEngineAudioList(audioList: unknown): void {
		if (!this._audioExistCache || !Array.isArray(audioList) || !audioList.length) return;
		//只取能映射到扩展缓存的条目；本体技能的 `skill/xxx.mp3` 等一律映射失败 ⇒ 不参与对账
		const own: Array<{ file: string; key: string }> = [];
		for (const file of audioList) {
			const key = this.toAudioCacheKey(file);
			if (key) own.push({ file: file as string, key });
		}
		if (!own.length) return;
		const missing = own.filter(item => !this._audioExistCache!.has(whichWayFile.compilePath(item.key))).map(item => item.file);
		//全部存在是正常情况，不需要提醒
		if (!missing.length) return;
		//同一批候选只报警一次，避免每次触发都刷屏
		const auditKey = own.map(item => item.file).join(",");
		if (this._auditedKeys.has(auditKey)) return;
		this._auditedKeys.add(auditKey);
		console.warn(`[whichWayAudio] 本扩展的 ${own.length} 条候选语音里有 ${missing.length} 条在本地找不到` + `（${missing.length < own.length ? "部分缺失：播放已裁剪为一条确实存在的文件，但配音变体数量与技能配置不一致" : "全部缺失：本次不播放，若该干员应本地配音请检查下载是否完整"}）` + `。候选与缺失项如下：`, { 候选: own.map(item => item.file), 缺失: missing });
	}

	/**
	 * 该 (技能, 干员) 本地**连续存在**的音频文件数（从 1 开始数到第一个缺失为止）。
	 *
	 * 用于写入 `info.audio` 的数量：引擎按这个数量生成候选路径 `{前缀}1.mp3 ... {前缀}N.mp3`，
	 * 只要其中混入缺失文件就会触发 `game.tryAudio` 的无限重试，所以数量必须与磁盘实际文件数一致。
	 */
	getExistingAudioCount(base: string, lang: string): number {
		if (!this._audioExistCache) return 0;
		let count = 0;
		//上限只是防御：正常情况下一个技能的配音不会超过 32 条
		while (count < 32) {
			const name = `${base}${count + 1}.mp3`;
			if (!this._audioExistCache.has(whichWayFile.compilePath(`audio:${lang}/${name}`))) break;
			count++;
		}
		return count;
	}

	/**
	 * 剥离各种前缀，把音频路径归一化成扩展内的相对路径（`WhichWay/...`）。
	 *
	 * 扩展语音在不同入口的写法不同，必须都能归一化到同一形态：
	 * - 技能语音：`ext:WhichWay/audio/{语言}/{技能}{序号}.mp3`（引擎会把 `ext:` 换成 `extension/`）
	 * - 阵亡语音：`whichWayFile.compilePath("audio:...")` 产物，形如 `${lib.assetURL}extension/WhichWay/audio/...`
	 * - 其它扩展改写后可能出现 `../extension/WhichWay/audio/...`
	 *
	 * @returns 归一化后的路径；入参不是字符串或为空时返回 undefined
	 */
	private normalizeOwnPath(file: unknown): string | undefined {
		if (typeof file !== "string" || !file) return undefined;
		let normalized = file;
		//`../extension/WhichWay/...` → `extension/WhichWay/...`
		if (normalized.startsWith("../")) normalized = normalized.slice(3);
		//带资源前缀的形态 → 去掉前缀（lib.assetURL 为空串时跳过，避免"以空前缀开头"恒真）
		const assetURL = lib.assetURL || "";
		if (assetURL && normalized.startsWith(assetURL)) normalized = normalized.slice(assetURL.length);
		//`ext:WhichWay/...` → `WhichWay/...`
		if (normalized.startsWith("ext:")) normalized = normalized.slice(4);
		//`extension/WhichWay/...` → `WhichWay/...`
		if (normalized.startsWith("extension/")) normalized = normalized.slice("extension/".length);
		return normalized;
	}

	/**
	 * 把引擎解析出的音频路径映射成扩展存在性缓存（`_audioExistCache`）使用的键 `audio:{语言}/{文件名}`。
	 *
	 * 对账（`auditEngineAudioList`）靠它判断"这条候选是不是扩展语音"，
	 * 与 `isOwnAudioPath` 共用同一段归一化，避免两处判定漂移造成误报/漏判。
	 *
	 * @returns 扩展缓存键；不是扩展语音（例如本体技能的 `skill/xxx1.mp3`）时返回 undefined
	 */
	toAudioCacheKey(file: unknown): string | undefined {
		const normalized = this.normalizeOwnPath(file);
		if (!normalized || !normalized.startsWith("WhichWay/audio/")) return undefined;
		return "audio:" + normalized.slice("WhichWay/audio/".length);
	}

	/**
	 * 归一化判断：这条播放请求是否属于「扩展自己的音频」。
	 *
	 * 熔断钩子（`game.playAudio` 的 before）用它决定是否接管，因此判定要比 `toAudioCacheKey`
	 * 更宽一点：归一化后只要落在 `WhichWay/` 下即算扩展路径（不限于 `audio/` 子目录）。
	 */
	isOwnAudioPath(path: unknown): boolean {
		return this.normalizeOwnPath(path)?.startsWith("WhichWay/") ?? false;
	}

	/**
	 * 给 `game.playAudio` 的 `onError` 套一层熔断，切断 `game.tryAudio` 的无限重试。
	 *
	 * 背景：`game.tryAudio`（`game/index.js:2569-2613`）里
	 * ```js
	 * const check = () => { if (list.length) return true; if (refresh) { list = audioList.slice(); return true; } return false; };
	 * const play  = () => { ...; return game.playAudio({ path: audio, onCanPlay: () => (refresh = true), onError: play }); };
	 * ```
	 * `refresh` 只由 `onCanPlay` 置真且**永不复位**：一旦成功加载过一次，之后任何一次 `onError`
	 * 都会让 `play()` 把候选列表重新填满再随机播一条 ⇒ **无限循环**（表现为"一句播完又随机播另一句"）。
	 * 候选是否只有一条都无所谓——单条反复失败同样会循环。**唯一出口就是这里**。
	 *
	 * @param path 本次播放的路径（用于诊断）
	 * @param onError 引擎传入的错误回调（`tryAudio` 里就是重试函数 `play`）
	 */
	wrapSkillAudioError(path: string, onError: unknown): (...args: any[]) => void {
		const original = typeof onError === "function" ? (onError as (...args: any[]) => void) : void 0;
		return (...args: any[]) => {
			this.reportSkillAudioError(path, args[0]);
			if (!original) return;
			const used = (this._audioErrorCount.get(original) || 0) + 1;
			this._audioErrorCount.set(original, used);
			//达到上限即熔断：不再调用原始 onError ⇒ 引擎不会发起下一次 play ⇒ 循环终止
			if (used > this.skillAudioErrorRetry) return;
			original(...args);
		};
	}

	/**
	 * 打印扩展语音加载失败的详情（每个路径只打印一次），用于定位"为什么加载失败"。
	 *
	 * `game.playAudio` 的 `audio.onerror` 会先 `audio.remove()` 再回调，但事件对象仍在内存中，
	 * 因此 `evt.target` 上的 `error/currentSrc/readyState/networkState` 都可以读取。
	 */
	reportSkillAudioError(path: string, evt: any): void {
		if (this._reportedAudioError.has(path)) return;
		this._reportedAudioError.add(path);
		const audio = evt?.target as HTMLAudioElement | undefined;
		const code = audio?.error?.code;
		const codeText: Record<number, string> = {
			1: "请求被中断(ABORTED)",
			2: "网络/请求失败(NETWORK)",
			3: "解码失败(DECODE)",
			4: "源不支持(SRC_NOT_SUPPORTED)",
		};
		console.warn(`[whichWayAudio] 扩展语音加载失败，本次触发将静默且不再重试：${path}\n` + `  · 实际请求地址：${audio?.currentSrc || audio?.src || "(未知)"}\n` + `  · MediaError.code：${code ?? "(无)"} ${code != null ? codeText[code] || "" : ""}\n` + `  · readyState=${audio?.readyState ?? "?"} networkState=${audio?.networkState ?? "?"}`);
	}

	/**
	 * 技能的音频是否存在
	 * @param {string} skill 技能名,如果是死亡配音此参数没有意义
	 * @param {string} char 角色名
	 * @param {boolean} [dieAudio=false] 是否是死亡音频
	 * @returns {Promise<boolean>} 音频是否存在
	 */
	async exsitAudio(skill: string, char: string, dieAudio: boolean = false): Promise<boolean> {
		await this.ensureAudioCache();
		return this.exsitAudioSync(skill, char, dieAudio);
	}

	async setCustomAudio(char: string, lang: string): Promise<void> {
		const skills = get.character(char)?.skills || [];
		if (!audioSave.custom[char]) audioSave.custom[char] = { lang: lang, skills: skills };
		else {
			audioSave.custom[char].lang = lang;
			audioSave.custom[char].skills = skills;
		}

		whichWayUtil.saveConfig("audioConfig", audioSave);

		//语言变更 → 清掉该干员相关缓存后重建
		this._charLangCache.delete(char);
		for (const key of [...this._skillLangCache.keys()]) {
			if (key.endsWith(`|${char}`)) this._skillLangCache.delete(key);
		}

		await this.ensureAudioCache();
		for (const skill of this.getAudioSkills(char)) {
			this.applySkillAudio(skill, char);
		}
		this.initDieAudio(get.character(char), char);
	}

	/**
	 * 初始化单个技能的音频（下载完成 / 切换配音语言后调用）
	 */
	async initAudio(skill: string, char: string): Promise<void> {
		await this.ensureAudioCache();
		this.applySkillAudio(skill, char);
	}

	// ============ 阵亡配音（dieAudios 对象形态） ============
	//
	// 与技能侧「按皮肤指定语音条目」同构：
	//   dieAudios: ["行动失败", "部署1"]                              ⇒ { default: [...] }（语法糖）
	//   dieAudios: { default: [...], "char_003_kalts@boc#6": [...] }   ⇒ 按皮肤分组
	// 归一化 / 展开直接复用 normalizeAudio / expandAudioEntries，不另造一套语义。

	/**
	 * 作者写的原始 `dieAudios`。
	 *
	 * 本模块每次初始化都会把 `dieAudios` 改写成引擎原版格式，重复调用时读到的就是**自己写的**
	 * 计数式字符串。因此改写前先备份原值：当前值若与上次写回的一致，就按备份归一化；
	 * 否则视为作者改过配置，重新备份（与技能侧 `_originalAudio` 同一套思路）。
	 */
	private dieConfigOf(char: WhichWayCharacter, name: string): unknown {
		const written = this._writtenDieAudios.get(name);
		const current = char.dieAudios;
		if (written && Array.isArray(current) && current.length === written.length && current.every((value, i) => value === written[i])) {
			return this._originalDieAudios.get(name);
		}
		this._originalDieAudios.set(name, current);
		return current;
	}

	/** 这个字符串是不是本扩展认识的配音标题（`AudioTitle`，或 PRTS 的 `001` 这类索引） */
	private isVoiceTitle(value: string): boolean {
		const schema = whichWayArknight.shcema.audio;
		return schema.name.includes(value) || schema.index.includes(value);
	}

	/**
	 * 是不是引擎给扩展武将补的默认值 `ext:{扩展名}/{武将名}.mp3`（扩展根目录、不在 `audio/` 下）。
	 *
	 * 引擎在加载扩展武将时会给没有阵亡语音的补一条（`init/loading.ts:291-294` /
	 * `game/index.js:6096-6098`）。本扩展的配音都在 `audio/{语言}/die/` 下，所以根目录下的单条
	 * 路径必然是引擎补的默认值，不能当作者配置原样保留。
	 */
	private isExtensionDefaultDieAudio(value: unknown, name?: string): boolean {
		if (typeof value !== "string" || value.includes("/audio/")) return false;
		if (name && (value === `ext:WhichWay/${name}.mp3` || value === `extension/WhichWay/${name}.mp3`)) return true;
		return /^(?:ext:|extension\/)WhichWay\/[^/]+\.mp3$/.test(value);
	}

	/** 是否是「全部由已知标题组成」的数组（可嵌套）——只有这种数组才当标题列表，其余交给引擎 */
	private isVoiceTitleList(list: unknown[]): boolean {
		const flat = list.flat(Infinity) as unknown[];
		return flat.length > 0 && flat.every(value => typeof value === "string" && this.isVoiceTitle(value));
	}

	/**
	 * 归一化作者的 `dieAudios`。
	 *
	 * @returns `{ entries }`：展开后的扁平条目（顺序 = 配置顺序 = 文件序号 = 台词序号）；
	 *   `{ passThrough: true }`：引擎原生形态（显式路径 / `"die:…"` / 借用其它武将 / 其它扩展
	 *   地址 / `false`），原样保留、本模块不接管。
	 */
	private normalizeDieAudio(raw: unknown, name?: string): { entries?: Array<{ title: string; voiceId?: string }>; passThrough?: boolean } {
		//空数组是引擎的初始值（`Character.dieAudios = []`），等同「没配」：走默认的一条
		if (Array.isArray(raw) && !raw.length) return { entries: [{ title: DEFAULT_DIE_VOICE_TITLE }] };
		//引擎给**扩展**武将自动补的默认阵亡语音（`ext:{扩展名}/{武将名}.mp3`，见 init/loading.ts:291
		//与 game/index.js:6097）：不是作者写的，同样等同「没配」，否则会被当成显式路径而跳过接管
		if (Array.isArray(raw) && raw.length === 1 && this.isExtensionDefaultDieAudio(raw[0], name)) {
			return { entries: [{ title: DEFAULT_DIE_VOICE_TITLE }] };
		}
		//显式禁用（false）与引擎原生形态：不接管
		if (raw === false || typeof raw === "string") return { passThrough: true };
		if (Array.isArray(raw) && !this.isVoiceTitleList(raw)) return { passThrough: true };
		if (raw !== void 0 && raw !== null && typeof raw !== "object" && raw !== true && typeof raw !== "number") return { passThrough: true };

		//未配置 / true / 数字：与改动前一致 —— 单条「行动失败」
		//（数字在旧版里同样被覆盖成一条，这里保持一致，不去猜「N 条该用哪些标题」）
		if (raw === void 0 || raw === null || raw === true || typeof raw === "number") {
			return { entries: [{ title: DEFAULT_DIE_VOICE_TITLE }] };
		}

		const normalized = this.normalizeAudio(raw);
		if (!normalized || this.isCountOnlyAudio(normalized)) return { entries: [{ title: DEFAULT_DIE_VOICE_TITLE }] };
		const entries = this.expandAudioEntries(normalized);
		return { entries: entries ?? [{ title: DEFAULT_DIE_VOICE_TITLE }] };
	}

	/** 该武将展开后的阵亡配音标题序列（与 `dieVoicesOf` 等长同序） */
	dieTitlesOf(char: string): string[] {
		const groups = this._dieEntries.get(char);
		if (!groups?.length) return [];
		return groups.flatMap(group => group.titles);
	}

	/** 该武将每一条阵亡配音对应的语音库（`undefined` = 基础语音），与 `dieTitlesOf` 等长同序 */
	dieVoicesOf(char: string): Array<string | undefined> {
		const groups = this._dieEntries.get(char);
		if (!groups?.length) return [];
		const flat: Array<string | undefined> = [];
		for (const group of groups) for (let i = 0; i < group.titles.length; i++) flat.push(group.voiceId);
		return flat;
	}

	/** 本地**连续存在**的阵亡配音文件数（`die/{武将名}1.mp3` 起数到第一个缺失为止） */
	getExistingDieAudioCount(char: string, lang: string): number {
		if (!this._audioExistCache) return 0;
		let count = 0;
		//上限只是防御：正常不会有人配 32 条阵亡语音
		while (count < 32) {
			if (!this._audioExistCache.has(whichWayFile.compilePath(`audio:${lang}/die/${char}${count + 1}.mp3`))) break;
			count++;
		}
		return count;
	}

	/** 旧命名（改动前下载的单条 `die/{武将名}.mp3`）是否存在 */
	private hasLegacyDieAudio(char: string, lang: string): boolean {
		return this._audioExistCache?.has(whichWayFile.compilePath(`audio:${lang}/die/${char}.mp3`)) ?? false;
	}

	/**
	 * 把「按武将名注册的阵亡台词」镜像到实际音频地址上（技能侧 `mirrorSkillLines` 的阵亡版）。
	 *
	 * - `#{武将名}{i}:die` → `#ext:WhichWay/audio/{语言}/die/{武将名}{i}:die`；
	 * - 不带序号的 `#{武将名}:die`（作者写单条台词时的既有写法，如安多恩 / 杰）→ 第 1 条。
	 *
	 * 只补空位、不覆盖：显式写地址键仍然优先，反复调用幂等。
	 */
	private mirrorDieLines(char: string, lang: string, count: number): void {
		const dir = `ext:WhichWay/audio/${lang}/die/`;
		this.copyLine(`#${char}:die`, `#${dir}${char}1:die`);
		for (let i = 1; i <= count; i++) this.copyLine(`#${char}${i}:die`, `#${dir}${char}${i}:die`);
	}

	/**
	 * 阵亡配音的台词兜底：从 `charword_table` 取文本补到 `#ext:…/die/{武将名}{序号}:die`。
	 *
	 * 与技能侧 `fillOnlineLines` 同一套规则：**只补空位、绝不覆盖**；标题与语音库成对取自
	 * 同一份归一化结果；CUSTOM（本扩展原创干员的录音）没有明日方舟文本，直接跳过。
	 */
	private fillDieOnlineLines(char: string, lang: string, count: number, titles: string[], voices: Array<string | undefined>, legacy: boolean = false): void {
		if (!lang || lang === "CUSTOM") return;
		const baseWordkey = this.getVoiceWordkey(char, lang);
		if (!baseWordkey) return;

		const dir = `ext:WhichWay/audio/${lang}/die/`;
		const linesCache = new Map<string, Record<string, string>>();
		const linesOf = (voiceId: string | undefined) => {
			//voiceId 是语音库目录名，本身就是 charword 里的键；没有皮肤时退回干员的
			const key = voiceId ? this.applyLangVariant(voiceId, lang) : baseWordkey;
			let cached = linesCache.get(key);
			if (!cached) {
				cached = whichWayArknight.getVoiceLines(key);
				linesCache.set(key, cached);
			}
			return Object.keys(cached).length ? cached : undefined;
		};

		for (let i = 0; i < count; i++) {
			const title = titles[i] ?? DEFAULT_DIE_VOICE_TITLE;
			const lines = linesOf(voices[i]) ?? linesOf(undefined);
			const text = lines?.[title];
			if (!text) continue;
			//旧命名的显式路径地址不带序号（`#ext:…/die/{武将名}:die`），键也必须跟着地址走
			const key = legacy ? `#${dir}${char}:die` : `#${dir}${char}${i + 1}:die`;
			if (lib.translate[key] === void 0) lib.translate[key] = text;
		}
	}

	/**
	 * 初始化角色死亡音频。
	 *
	 * 作者可以写引擎原生形态（原样保留），也可以写对象形态 / 标题数组（本模块归一化）。
	 * 归一化结果一律归约成**引擎原版格式**写回 `char.dieAudios`：
	 * - 本地有文件 → 计数式 `["ext:WhichWay/audio/{语言}/die:{N}"]`，引擎按 `DieAudio.name`
	 *   （= `player.name`，换肤时是皮肤名）+ 序号拼出 `die/{名字}{i}.mp3`；
	 * - 只有旧命名的单条 `die/{名字}.mp3`（改动前下载的产物）→ 仍写显式路径，避免改名后失效。
	 *
	 * @param char 角色
	 * @param charName 角色注册名（= 引擎的 `player.name`）；缺省取 `char.whichWay.charId`
	 */
	initDieAudio(char: WhichWayCharacter, charName?: string): void {
		if (!char?.whichWay?.charId) return;
		//引擎用 player.name（武将注册名）拼文件名，它与 whichWay.charId 通常相同，但以注册名为准
		const name = charName || char.whichWay.charId;
		const lang = this.getCharacterLang(name);

		const parsed = this.normalizeDieAudio(this.dieConfigOf(char, name), name);
		if (parsed.passThrough) {
			//作者写的是引擎原生形态：原样保留，本模块不接管（也不挂在线播放器）
			this._dieEntries.delete(name);
			if (char.whichWay.dieAudio instanceof whichWayWebPlayDie) char.whichWay.dieAudio = undefined;
			return;
		}

		//旁路表：按皮肤重新分组存档（与技能侧 _skinEntries 同一形态）
		const entries = parsed.entries ?? [{ title: DEFAULT_DIE_VOICE_TITLE }];
		const groups: { skinId: string; voiceId?: string; titles: string[] }[] = [];
		for (const entry of entries) {
			const last = groups[groups.length - 1];
			if (last && last.voiceId === entry.voiceId) last.titles.push(entry.title);
			else groups.push({ skinId: entry.voiceId ?? "default", voiceId: entry.voiceId, titles: [entry.title] });
		}
		this._dieEntries.set(name, groups);

		const titles = entries.map(entry => entry.title);
		const voices = entries.map(entry => entry.voiceId);
		const existCount = this.getExistingDieAudioCount(name, lang);
		const legacyExists = this.hasLegacyDieAudio(name, lang);
		const dir = `ext:WhichWay/audio/${lang}/die/`;

		//阵亡语音必须写成 `ext:` 形态：game.playAudio 只认 blob:/data:/ext:/db:，其余一律前置 `audio/`
		//（game/index.js:2488-2497），写成 compilePath 产物会被拼成 `audio/extension/...` ⇒ 必然 404。
		if (existCount > 0) {
			//本地已有新命名文件：数量取「磁盘实际存在」与「配置条数」的较小值（与技能侧一致）——
			//引擎按这个数量生成候选，混入缺失文件会触发 tryAudio 的重试链
			const count = Math.max(1, Math.min(existCount, titles.length));
			char.dieAudios = [`ext:WhichWay/audio/${lang}/die:${count}`];
			this.mirrorDieLines(name, lang, count);
			this.fillDieOnlineLines(name, lang, count, titles, voices);
		} else if (legacyExists) {
			//旧命名兼容：改动前下载的单条 `die/{名字}.mp3` 仍按显式路径写回（引擎原版格式之一），
			//避免改名后已下载的配音全部失效；重新下载后会落成新命名，下次初始化自动切到计数式
			char.dieAudios = [`${dir}${name}.mp3`];
			this.copyLine(`#${name}:die`, `#${dir}${name}:die`);
			//显式路径的台词键同样不带序号
			this.fillDieOnlineLines(name, lang, 1, titles, voices, true);
		} else {
			//本地没有文件：照配置条数写计数式，播放在线配音；下载后落成 `die/{名字}{i}.mp3`
			const count = Math.max(1, titles.length);
			char.dieAudios = [`ext:WhichWay/audio/${lang}/die:${count}`];
			this.mirrorDieLines(name, lang, count);
			this.fillDieOnlineLines(name, lang, count, titles, voices);
		}
		//记录本次写回的内容，下次调用就能认出「这是我写的」，从而回到作者原始配置
		this._writtenDieAudios.set(name, (char.dieAudios as string[]).slice());

		//武将包自定义的 dieAudio（不是本模块挂的在线播放器）一律保留：
		//模块只对自己挂的那个负责（缺本地语音时挂、有本地语音时清）
		const customDieAudio = !!char.whichWay.dieAudio && !(char.whichWay.dieAudio instanceof whichWayWebPlayDie);
		if (!existCount && !legacyExists) {
			//CUSTOM 是本扩展原创干员的自定义录音，明日方舟那边没有对应音频（与技能侧 applySkillAudio 同口径）
			if (!customDieAudio && lang !== "CUSTOM" && whichWayArknight.inArknightChars(name)) {
				char.whichWay.dieAudio = new whichWayWebPlayDie(char, titles, voices, name);
			}
		} else if (char.whichWay.dieAudio && !customDieAudio) {
			//@ts-ignore
			char.whichWay.dieAudio = undefined;
		}
	}

	/**
	 * 查找引用技能的最终目标技能
	 *
	 * 该方法用于递归查找技能引用链的最终目标技能。当一个技能的 audio 属性引用了另一个技能时，
	 * 会继续查找被引用技能的 audio 属性，直到找到不为字符串类型或为纯数字字符串的技能为止。
	 *
	 * 该方法会检测并处理循环引用情况，如果发现循环引用会输出警告并返回原始技能名。
	 * 结果会被记忆化，避免 262 个干员 × 各自技能重复走同一条引用链。
	 *
	 * @param {string} name - 起始技能名称
	 * @returns {string} 最终目标技能名称
	 */
	getReferSkill(name: string): string {
		const cached = this._referCache.get(name);
		if (cached !== undefined) return cached;
		const result = this._resolveReferSkill(name, new Set());
		this._referCache.set(name, result);
		return result;
	}

	private _resolveReferSkill(name: string, visited: Set<string>, lastName?: string): string {
		if (visited.has(name)) {
			console.warn(`Circular reference detected at skill: ${name}`);
			return name;
		}

		visited.add(name);

		const info = lib.skill[name];
		if (!info || !info.audio) return lastName || name;

		const audio = info.audio;
		if (typeof audio === "string" && !/^\d+$/.test(audio)) {
			return this._resolveReferSkill(audio, visited, name);
		}

		return name;
	}

	/**
	 * 拼接成音频路径
	 * @param {string} uid 角色UID
	 * @param {string} lang 配音语言
	 * @param {string} voiceTitle 音频标题
	 * @param {string} [voiceId] 语音库目录名（来自 `skin_table` 的 `voiceId`）；
	 *   留空表示用干员自己的基础语音。注意**不是** skinId——两者不同，先用
	 *   {@link getVoiceIdBySkinId} 转换。
	 * @returns {string} 音频路径
	 */
	compileVoicePath(uid: string, lang: string, voiceTitle: string, voiceId?: string): string {
		uid = whichWayArknight.shcema.transfer(uid, "character", "whichWayUID") || uid;

		//语言变体后缀与「皮肤语音库」是两个独立维度，可以叠加：
		//`char_2024_chyue` + CN_TOPOLECT → `char_2024_chyue_cn_topolect`
		//`char_003_kalts_boc#6` + CN_TOPOLECT → `char_003_kalts_boc#6_cn_topolect`（若该皮肤有此语言）
		let dirName = voiceId ? this.prtsVoiceDir(voiceId) : uid;
		if (lang === "CN_TOPOLECT") {
			dirName = `${dirName}_cn_topolect`;
		} else if (lang === "ITA") {
			//整个custom组就意大利语搞特殊是何意味
			dirName = `${dirName}_ita`;
		}
		voiceTitle = this.transferVoiceTitle(voiceTitle);
		lang = this.transferLang(lang);
		return `${this.resourceUrl}assets/audio/${lang}/${dirName}/${voiceTitle}.wav`;
	}

	/**
	 * 将配音语言转化为符合PRTS规范的格式
	 * @param {string} lang 配音
	 * @returns {string} 符合PRTS规范的格式
	 */
	transferLang(lang: string): string {
		//torappu.prts.wiki/assets/audio/voice_custom/char_2024_chyue_cn_topolect/cn_005.wav
		if (whichWayArknight.getVoiceLangs().includes(lang)) {
			if (lang === "JP" || lang === "LINKAGE") return "voice";
			else if (this.customVoiceGroup.includes(lang)) {
				return "voice_custom";
			} else if (lang === "CN_MANDARIN") {
				return "voice_cn";
			} else {
				return `voice_${lang.toLowerCase()}`;
			}
		}
		return lang;
	}

	/**
	 * 将音频标题转化为符合PRTS规范的格式
	 * @param {string} voiceTitle 音频标题
	 * @returns {string} 符合PRTS规范的格式
	 */
	transferVoiceTitle(voiceTitle: string): string {
		//PRTS 文件名统一带 cn_ 前缀，纯数字索引（如 001）也要转换
		if (whichWayArknight.shcema.audio.index.includes(voiceTitle)) return `cn_${voiceTitle}`;
		let result = whichWayArknight.shcema.transfer(voiceTitle, "audio", "index");
		if (result === void 0) throw new Error(`voiceTitle ${voiceTitle} is not exist`);
		return `cn_${result}`;
	}
}

export const whichWayAudio = new WhichWayAudio();

await whichWayAudio.init();

onSetDev({
	name: "whichWayAudio_dev",
	fn() {
		//@ts-ignore
		window.whichWayAudio = whichWayAudio;
	},
});

window.whichWay.register("audio", whichWayAudio);

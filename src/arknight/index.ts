import { whichWayFile } from "../file.js";
import { onInit, onSetDev, onConfig, onContent } from "../hooks/index.js";
import { whichWayArknightShcema } from "./shcema.js";
import { whichWayUtil } from "../utill.js";
import { whichWayArknightRedirect } from "./redirect.js";
import { lib, game, ui, get, ai, _status } from "noname";
import { whichWayVersion } from "../version.js";
import { whichWayToast } from "../toast/index.js";

class WhichWayArknight {
	/**
	 * 初始化
	 */
	async init() {
		//更新明日方舟数据
		const t0 = performance.now();
		try {
			await this.autoUpdate();
		} catch (e) {
			//更新失败不能阻断整个扩展的加载：继续尝试加载本地已有数据 / 旧精简缓存
			console.warn("[WhichWay] 明日方舟数据自动更新失败，继续使用本地已有数据", e);
		}
		const tUpd = performance.now() - t0;

		//加载明日方舟数据
		const t1 = performance.now();
		await this.loadArknightData();
		const tLoad = performance.now() - t1;

		const t2 = performance.now();
		await this.loadShcema();
		const tShcema = performance.now() - t2;

		//构造全量明日方舟干员id清单（数据源是 arknightData，必须在 loadArknightData 之后）
		this.buildVaildArkId();

		//arknight 三段总耗时 > 500ms 时才展开折叠明细
		const total = tUpd + tLoad + tShcema;
		if (total > 500) {
			console.groupCollapsed(`%c[WhichWay·arknight] init ${total.toFixed(0)}ms`, "color:#e67e22;");
			console.log(`  autoUpdate:       ${tUpd.toFixed(0)}ms`);
			console.log(`  loadArknightData: ${tLoad.toFixed(0)}ms`);
			console.log(`  loadShcema:       ${tShcema.toFixed(0)}ms`);
			console.groupEnd();
		}

		//为所有扩展角色添加对应的明日方舟角色数据
		onInit({
			name: "arknight_init",
			fn: packs => {
				for (let pack of packs) {
					for (let name in pack.character) {
						this.initCharArknight(pack.character[name]);
					}
				}
			},
			priority: -1145141919810,
		});

		onConfig({
			name: "whichWayNumberOfArknigtChars_add",
			fn() {
				return {
					name: "numberOfArknigtChars",
					options: {
						name: `明日方舟干员数:${Object.keys(whichWayArknight.arknightData.charword_table.charDefaultTypeDict).length}`,
						clear: true,
					},
				};
			},
			priority: 998,
		});
	}

	/**
	 * 加载明日方舟相关数据
	 *
	 * 两级加载（`json/arknight/` 下的全量数据 character_table ≈7.5MB + charword_table ≈8.1MB，
	 * 读盘 + JSON.parse 会长时间占住主线程，是启动耗时的主要来源之一）：
	 *
	 * 1. **快路径**：`json/cache/arknight.json` 存在、结构版本与扩展版本都匹配、
	 *    且本次启动没有重新下载过数据时，直接使用精简缓存（实测约 153KB），
	 *    **完全不触碰 json/arknight/ 下的全量文件**。
	 * 2. **慢路径**（首次启动 / 扩展版本变化 / 精简缓存结构版本变化 / 本次下载过数据）：
	 *    读全量 JSON → 按白名单裁剪（slimArknightData）→ 写回缓存 → 使用裁剪结果。
	 *
	 * @param {string} [path="json:arknight"] json文件的路径
	 */
	async loadArknightData(path: string = "json:arknight/") {
		//@ts-ignore
		if (!this.arknightData) this.arknightData = {};

		if (!this.arknightDataUpdated) {
			const cached = await this.readSlimCache();
			if (cached) {
				Object.assign(this.arknightData, cached);
				return;
			}
		}

		let raw: Record<string, any>;
		try {
			raw = await this.readFullArknightData(path);
		} catch (error) {
			console.warn("[WhichWay] 读取明日方舟全量数据失败，尝试重新下载修复", error);
			let recovered = false;
			try {
				if (await this.updateArknigtData()) {
					whichWayUtil.saveConfig("arknightUpdatePending", false);
					raw = await this.readFullArknightData(path);
					recovered = true;
				}
			} catch (e) {
				console.warn("[WhichWay] 重新下载明日方舟数据后仍无法读取", e);
			}
			if (!recovered) {
				//下载修复也失败时，退回旧精简缓存；连缓存都没有才使用空数据继续加载，
				//避免单个数据文件损坏直接让整个扩展卡在启动阶段
				const cached = await this.readSlimCache();
				if (cached) {
					Object.assign(this.arknightData, cached);
					return;
				}
				console.error("[WhichWay] 明日方舟数据不可用，将以空数据继续加载", error);
				Object.assign(this.arknightData, this.slimArknightData({}));
				return;
			}
		}

		const slim = this.slimArknightData(raw);
		Object.assign(this.arknightData, slim);
		//裁剪完就把整张表丢掉，别让它一直挂在 raw 上
		delete raw.skin_table;

		//写回精简缓存供下次启动使用；写失败只影响下次启动速度，不影响本次运行。
		//skin_table 读取失败时不写出（否则空 skinVoice 会被固化进缓存）
		if (!this.skinTableIncomplete) {
			try {
				await whichWayFile.writeFileAsJson({ schema: this.slimCacheSchema, version: whichWayVersion.ext, data: slim }, "json:cache/", "arknight.json");
			} catch (e) {
				console.warn("[WhichWay] 写入明日方舟精简缓存失败（不影响本次运行）", e);
			}
		} else {
			console.warn("[WhichWay] skin_table 读取失败，本次不写出精简缓存，下次启动重新抽取皮肤语音映射");
		}
	}

	/** 读取并解析 json/arknight 下的全部全量 JSON（不含运行期跳过的大表，skin_table 单独读） */
	private async readFullArknightData(path: string): Promise<Record<string, any>> {
		this.skinTableIncomplete = false;
		//只需要本层的 .json，step 传 0 让扫描只列一次目录（不必递归子目录）
		const { files } = await whichWayFile.getFileTree(path, 0);

		const jsonFiles = files.filter(file => file.name.endsWith(".json") && !this.loadSkipFiles.includes(file.name.replace(".json", "")));
		//各 JSON 相互独立，并行读取（character_table 体积较大，串行读取会明显拖慢启动）
		const jsonDatas = await Promise.all(jsonFiles.map(file => whichWayFile.readFile(file.path)));
		const raw: Record<string, any> = {};
		jsonFiles.forEach((file, i) => {
			raw[file.name.replace(".json", "")] = jsonDatas[i];
		});

		// `skin_table` 在 loadSkipFiles 里（3.8MB，运行期只需要里面 22 条 voiceId），
		// 所以上面那批不会读它。但精简缓存的 `skinVoice` 必须从它抽，漏读就会让
		// 「audio 对象形态指向皮肤语音」整体失效（映射为空 → 查不到 voiceId → 整组被丢弃）。
		// 这里单独读一次，读完立刻只留映射，不把整表塞进内存。
		if (raw.skin_table === void 0) {
			const skinTableFile = files.find(file => file.name === "skin_table.json");
			if (skinTableFile) {
				try {
					raw.skin_table = await whichWayFile.readFile(skinTableFile.path);
				} catch (e) {
					//读不到只影响皮肤语音，不该阻断整个数据加载
					this.skinTableIncomplete = true;
					console.warn("[WhichWay] 读取 skin_table.json 失败，皮肤专属语音将不可用", e);
				}
			}
		}
		return raw;
	}

	/**
	 * 读取精简缓存。
	 *
	 * 不存在 / 解析失败 / 结构版本或扩展版本不匹配时返回 undefined（不抛错，由调用方走慢路径重建）。
	 */
	private async readSlimCache(): Promise<ArknightSlimData | undefined> {
		try {
			const cache: { schema?: number; version?: string; data?: ArknightSlimData } = await whichWayFile.readFile(`json:${this.slimCacheFile}`);
			if (!cache || cache.schema !== this.slimCacheSchema || cache.version !== whichWayVersion.ext || !cache.data) return;
			//旧 bug 可能把一次 skin_table 读取失败固化成了空 skinVoice，这种缓存必须重建
			if (!cache.data.skinVoice || Object.keys(cache.data.skinVoice).length === 0) return;
			return cache.data;
		} catch (e) {
			//首次启动没有缓存文件是正常情况
			return;
		}
	}

	/**
	 * 把 `json/arknight/` 的全量数据裁剪成启动期真正用到的字段。
	 *
	 * ⚠️ 白名单必须与「本文件的实际读取点」严格一致：
	 * 若新增了读取 character_table / charword_table / char_patch_table 其它字段的代码，
	 * 必须同时（1）在此保留该字段、（2）同步 typings/arknight.d.ts 的 *Slim 类型、
	 * （3）把 slimCacheSchema +1 让老缓存失效——否则精简缓存会静默缺字段。
	 *
	 * 白名单依据（全仓核实：除本文件外没有任何位置读取这三张表）：
	 * - character_table[uid]：name（译名匹配）、subProfessionId（isCharacter）、tagList（getTags）、isNotObtainable（isObtainable）、键存在性
	 * - char_patch_table.patchChars[uid]：name、subProfessionId、tagList、isNotObtainable
	 * - charword_table.charDefaultTypeDict：仅 Object.keys().length
	 * - charword_table.voiceLangTypeDict：Object.keys() 与 [lang].name
	 * - charword_table.voiceLangDict[uid].dict：仅真值判断与 Object.keys()
	 * - charword_table.charWords：**台词文本**（`getVoiceLines`），见下
	 */
	slimArknightData(raw: Record<string, any>): ArknightSlimData {
		const rawCharacters: Record<string, ArknightCharacter> = raw.character_table ?? {};
		const character_table: Record<string, ArknightCharacterSlim> = {};
		for (const uid in rawCharacters) {
			const info = rawCharacters[uid];
			character_table[uid] = { name: info.name, subProfessionId: info.subProfessionId, tagList: info.tagList, isNotObtainable: info.isNotObtainable };
		}

		const rawPatchChars: Record<string, ArknightCharacter> | undefined = raw.char_patch_table?.patchChars;
		const patchChars: Record<string, ArknightCharacterSlim> = {};
		for (const uid in rawPatchChars ?? {}) {
			const info = rawPatchChars![uid];
			patchChars[uid] = { name: info.name, subProfessionId: info.subProfessionId, tagList: info.tagList, isNotObtainable: info.isNotObtainable };
		}

		const rawVoice: Partial<ArknightVoice> = raw.charword_table ?? {};

		//只需键存在性
		const charDefaultTypeDict: Record<string, boolean> = {};
		for (const key in rawVoice.charDefaultTypeDict ?? {}) charDefaultTypeDict[key] = true;

		//只需键 + 显示名
		const voiceLangTypeDict: Record<string, { name: string }> = {};
		const rawLangTypes = rawVoice.voiceLangTypeDict ?? {};
		for (const lang in rawLangTypes) voiceLangTypeDict[lang] = { name: rawLangTypes[lang].name };

		//只需「某干员在某语言下是否有台词」这一事实，因此把每个语言的对象压成键
		const voiceLangDict: Record<string, { dict: Record<string, boolean> }> = {};
		for (const uid in rawVoice.voiceLangDict ?? {}) {
			const dict: Record<string, boolean> = {};
			for (const lang in rawVoice.voiceLangDict![uid]?.dict ?? {}) dict[lang] = true;
			voiceLangDict[uid] = { dict };
		}

		const voiceLines = this.slimVoiceLines(rawVoice.charWords);
		const skinVoice = this.slimSkinVoice(raw.skin_table);

		return {
			character_table,
			char_patch_table: { patchChars },
			charword_table: { charDefaultTypeDict, voiceLangTypeDict, voiceLangDict, voiceLines },
			skinVoice,
		};
	}

	/**
	 * 从 `skin_table.charSkins` 抽出「皮肤 → 语音库」映射。
	 *
	 * 只有 22 个皮肤带 `voiceId`（有专属语音），其余皮肤的 `voiceId` 为空、沿用基础语音。
	 * 原始表 2.7MB，这里只留 22 条（约 1.1KB）：
	 * ```
	 * { "char_003_kalts@boc#6": "char_003_kalts_boc#6" }
	 * ```
	 *
	 * 为什么需要这层映射：作者写的是 **skinId**（`@` 分隔），而语音库目录是 **voiceId**
	 * （`_` 分隔），22 个里 22 个都不一样；且存在多对一
	 * （`char_311_mudrok` 的 `#2`/`summer`/`wild`/`ambienceSynesthesia` 四个皮肤共用 `char_311_mudrok#1`）。
	 *
	 * ⚠️ `skin_table` 在 `loadSkipFiles` 里（3.8MB，不能整表并入 `raw` 那批常驻内存），
	 * 但**裁剪阶段又必须用到它**，所以 `loadArknightData` 会单独补读一次、只抽出这份映射后立即释放。
	 * 历史坑：最初漏了这一步，`raw.skin_table` 恒为 `undefined` ⇒ 映射恒为空 ⇒
	 * 「audio 对象形态指向皮肤语音」整体失效（且当时查不到会丢弃整组，表现为技能静音）。
	 *
	 * @param skinTable `skin_table` 原始数据
	 */
	slimSkinVoice(skinTable: Record<string, any> | undefined): Record<string, string> {
		const skinVoice: Record<string, string> = {};
		const charSkins = skinTable?.charSkins as Record<string, { voiceId?: string | null }> | undefined;
		for (const skinId in charSkins ?? {}) {
			const voiceId = charSkins![skinId]?.voiceId;
			//空值表示「这个皮肤没有专属语音」，不收录（查不到就回落到基础语音）
			if (typeof voiceId === "string" && voiceId) skinVoice[skinId] = voiceId;
		}
		return skinVoice;
	}

	/**
	 * 皮肤 id → 语音库目录名（`voiceId`）；没有专属语音的皮肤返回 undefined。
	 *
	 * @param skinId 皮肤 id，如 `char_003_kalts@boc#6`
	 */
	getSkinVoiceId(skinId: string): string | undefined {
		return this.arknightData?.skinVoice?.[skinId];
	}

	/**
	 * 从 `charword_table.charWords` 抽出「台词文本」表。
	 *
	 * 原始结构是按 `charWordId`（`{干员uid}_{语言}_{序号}`）索引的扁平表，共 1.8 万条、约 8.7MB；
	 * 运行时只需要「某个干员的某个配音标题对应哪句台词」，因此压成两级：
	 *
	 * ```ts
	 * { [wordkey]: { [voiceTitle]: voiceText } }
	 * ```
	 *
	 * `wordkey` 取自 `voiceAsset` 的**目录部分**（`char_102_texas/CN_001` → `char_102_texas`），
	 * 这与本地音频目录、PRTS 的路径层级完全一致：方言/意大利语等变体的目录带后缀
	 * （`char_308_swire_CN_TOPOLECT`），它们的文本和普通话版**确实不同**，必须分开存。
	 *
	 * ⚠️ **不按「驶舰之向的干员」过滤**，尽管那样能省约 40% 体积（2.08MB → 1.26MB）：
	 * `packs/index.ts` 静态 import 本模块，所以本模块的 `init()`（含 `loadArknightData`）
	 * 在 `packs` 的 `register()` 之前就跑完了，那时 `window.whichWaySave.allCharacters`
	 * 还是空的 —— 按它过滤会把整张表清空。用「扫源文件名」之类的静态名单又会和
	 * `import.meta.glob` 的收集规则漂移，代价大于收益。约 2MB / 20ms 的启动开销可以接受
	 * （对比这张表全量 8.7MB，以及历史上 16MB 数据 650ms 同步块的问题）。
	 *
	 * @param charWords `charword_table.charWords` 原始表
	 */
	slimVoiceLines(charWords: Record<string, CharWords> | undefined): Record<string, Record<string, string>> {
		const voiceLines: Record<string, Record<string, string>> = {};
		if (!charWords) return voiceLines;
		for (const key in charWords) {
			const word = charWords[key];
			const text = word?.voiceText;
			//没有文本 / 没有标题 / 没有归属的条目直接丢掉（占位数据，补上台词反而会显示成空行）
			if (!text || !word.voiceTitle || !word.charId) continue;
			const asset = word.voiceAsset ?? "";
			const slash = asset.lastIndexOf("/");
			const wordkey = slash > 0 ? asset.slice(0, slash) : word.charId;
			(voiceLines[wordkey] ??= {})[word.voiceTitle] = this.normalizeVoiceText(text);
		}
		return voiceLines;
	}

	/**
	 * 把台词里的明日方舟占位符换成固定文本。
	 *
	 * 游戏原文用 `{@nickname}` 表示「玩家昵称」，`Dr.{@nickname}` 就是「Dr.博士」。
	 * 无名杀没有昵称概念，直接留着会原样显示成大括号，所以要替换掉：
	 * - `Dr.{@nickname}` → `博士`（整个前缀一起去掉，否则会变成「Dr.博士」）
	 * - 其余 `{@nickname}` → `博士`
	 *
	 * 这两条顺序不能反：先处理带 `Dr.` 的，否则 `Dr.` 会被单独留下。
	 *
	 * @param text 原始台词
	 * @returns 替换后的台词
	 */
	normalizeVoiceText(text: string): string {
		//台词来自远程/本地数据文件并最终通过 v-html 渲染，转义 HTML 元字符防止数据被篡改时注入
		return text
			.replace(/Dr\.\{@nickname\}/g, "博士")
			.replace(/\{@nickname\}/g, "博士")
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	/**
	 * 取某个干员（某个音频目录）的全部台词：`{ 配音标题: 台词文本 }`。
	 *
	 * @param wordkey 音频目录名，通常是干员 uid；方言/意大利语等变体带后缀
	 * @returns 没有数据时返回空对象（调用方无需判空）
	 */
	getVoiceLines(wordkey: string): Record<string, string> {
		return this.arknightData?.charword_table?.voiceLines?.[wordkey] ?? {};
	}

	/**
	 * 取某条配音的台词文本。
	 *
	 * @param wordkey 音频目录名（干员 uid / 带语言后缀的变体）
	 * @param voiceTitle 配音标题（如「作战中1」「任命助理」）
	 * @returns 台词文本；查不到返回 undefined
	 */
	getVoiceLine(wordkey: string, voiceTitle: string): string | undefined {
		return this.getVoiceLines(wordkey)[voiceTitle];
	}

	/**
	 * 构建映射表
	 */
	async loadShcema() {
		const {
			character: { whichWayUID: extUID, chineseName: cn, arknightUID: arkUID },
		} = this.shcema;
		const characters = window.whichWaySave.allCharacters;
		const arkData: Record<string, ArknightCharacterSlim> = this.arknightData.character_table;

		//译名 → 干员id 的反查表与具体 key 无关，循环外算好（原先每个 key 都对全部干员重算一遍 map）
		const translations: (string | undefined)[] = characters.map(i => get.translation(i));
		const transToId = new Map<string, string>();
		characters.forEach((i, idx) => {
			const t = this.redirect.transfer(translations[idx]!);
			if (t !== undefined && !transToId.has(t)) transToId.set(t, i);
		});

		for (let key in arkData) {
			const info = arkData[key];
			if (!this.isCharacter(info)) continue;

			//干员id 已与明日方舟 uid 统一：同名的 key 自己就是那个干员，恒等映射即可
			//（旧实现靠干员逐个声明 arkuid 来补这一环，id 统一后声明值恒等于注册名，已无信息量）
			if (window.whichWaySave.hasChar(key)) {
				extUID[key] = key;
				arkUID[key] = key;
				cn.set([key, key], info.name);
				continue;
			}

			//旧式命名干员（id 不是明日方舟 uid）仍按译名反查
			const whichWayUID = transToId.get(info.name);
			if (whichWayUID !== undefined) {
				extUID[whichWayUID] = key;
				arkUID[key] = whichWayUID;
				cn.set([key, whichWayUID], info.name);
			}
		}

		//byd鹰角为什么就不能把升变阿米娅的数据合并到character_table???
		const amiyaData = this.arknightData.char_patch_table.patchChars;
		for (let key in amiyaData) {
			let info = amiyaData[key];
			if (!this.isCharacter(info)) continue;

			//滚到character_table里去
			arkData[key] = info;

			const amiyaName = this.redirect.transfer(key, "amiya");
			if (translations.includes(amiyaName)) {
				const whichWayUID: string = characters[translations.indexOf(amiyaName)]!;

				extUID[whichWayUID] = key;
				arkUID[key] = whichWayUID;
				cn.set([key, whichWayUID], amiyaName);
			}
		}
	}

	/**
	 * 构造 vaildArkId：全量明日方舟干员uid清单。
	 *
	 * 数据源为 `json/arknight/` 下的角色表（经精简缓存加载后的 arknightData）：
	 * - character_table：游戏内正式干员主表
	 * - char_patch_table.patchChars：不在主表里的升变形态（如升变阿米娅）
	 *
	 * 两者都按 isCharacter 过滤（subProfessionId 以 notchar 开头的是敌方/ NPC 占位，
	 * 不是可选干员），并与 addVaildArk 一样保持去重。
	 */
	buildVaildArkId(): void {
		this.vaildArkId = [];
		const tables = [this.arknightData?.character_table, this.arknightData?.char_patch_table?.patchChars];
		for (const table of tables) {
			if (!table) continue;
			for (const uid in table) {
				if (this.isCharacter(table[uid])) this.addVaildArk(uid);
			}
		}
	}

	/**
	 * 是否是明日方舟干员
	 * @param {string} id 明日方舟干员uid
	 * @returns {boolean} id 是否在 vaildArkId 之中
	 */
	isArknght(id: string): boolean {
		return this.vaildArkId.includes(id);
	}

	/**
	 * 添加一个明日方舟干员uid到 vaildArkId（已存在则忽略）
	 * @param {string} id 明日方舟干员uid
	 */
	addVaildArk(id: string): void {
		if (!this.isArknght(id)) this.vaildArkId.push(id);
	}

	/**
	 * 登记「扩展里已经存在」的明日方舟干员uid（由武将包构造流程 addShcema 调用）
	 * @param {string} id 明日方舟干员uid
	 */
	addExsitArk(id: string): void {
		//只登记真正的明日方舟干员，保证 exsitArk ⊆ vaildArkId
		if (this.isArknght(id) && !this.exsitArk.includes(id)) this.exsitArk.push(id);
	}

	/**
	 * 明日方舟干员名 → 明日方舟uid 的反查索引（懒构建，仅构建一次）
	 *
	 * 原先 addShcema 对每个干员都遍历整张 character_table，且循环体内还对全部干员
	 * 反复做 filter/map，规模为 干员数 × 全表大小 × 干员数，是扩展加载的最大热点。
	 *
	 * 全表有 98 组同名干员，其中「阿米娅」三名共用：char_002_amiya 在主表，
	 * char_1001_amiya2 / char_1037_amiya3 由 loadShcema 从 char_patch_table 并进主表。
	 * 反查只服务于旧式命名干员（本体形态一律走 addShcema 的恒等分支），
	 * 因此排除升变形态并保留首个命中者——否则「阿米娅」会被后写入的 char_1037_amiya3 顶掉。
	 */
	private _arkNameIndex: Map<string, string> | null = null;

	private _getArkNameIndex(): Map<string, string> {
		if (!this._arkNameIndex) {
			const index = new Map<string, string>();
			const arkData: Record<string, ArknightCharacterSlim> = this.arknightData.character_table;
			const patchChars = this.arknightData.char_patch_table?.patchChars;
			for (const key in arkData) {
				if (patchChars?.[key]) continue;
				if (!this.isCharacter(arkData[key])) continue;
				const name = arkData[key].name;
				if (name !== undefined && !index.has(name)) index.set(name, key);
			}
			this._arkNameIndex = index;
		}
		return this._arkNameIndex;
	}

	/**
	 * 添加到映射表
	 * @param { string } id 驶舰之向干员id（已与明日方舟 uid 统一）
	 */
	async addShcema(id: string) {
		const {
			character: { whichWayUID: extUID, chineseName: cn, arknightUID: arkUID },
		} = this.shcema;
		const arkData: Record<string, ArknightCharacterSlim> = this.arknightData.character_table;

		//干员id 已与明日方舟 uid 统一：id 本身就在表里（含并入主表的升变形态）就是它自己，恒等映射。
		//旧实现靠干员逐个声明 arkuid 走这一步，声明值恒等于注册名，已无信息量。
		if (this.isCharacter(id)) {
			extUID[id] = id;
			arkUID[id] = id;
			cn.set([id, id], arkData[id].name);
			this.addExsitArk(id);
			return;
		}

		//旧式命名干员（id 不是明日方舟 uid，如 wangmrfz / plot_*）仍按译名 O(1) 反查
		const key = this._getArkNameIndex().get(this.redirect.transfer(get.translation(id)));
		if (key !== undefined) {
			extUID[id] = key;
			arkUID[key] = id;
			cn.set([key, id], arkData[key].name);
			this.addExsitArk(key);
			return;
		}
		console.warn(`角色${id}不存在`);
	}

	/**
	 * 是否是干员
	 * @param { ArknightCharacter | string } info 明日方舟角色信息或明日方舟角色uid
	 * @returns { boolean }
	 */
	isCharacter(info: ArknightCharacterSlim | string): boolean {
		if (typeof info === "string") info = this.arknightData.character_table[info];
		//缺字段一律视为非干员：精简缓存若因白名单变动少了 subProfessionId，
		//这里返回 false 而不是抛错，避免一个缓存问题直接崩掉启动
		if (!info?.subProfessionId) return false;
		return !info.subProfessionId.startsWith("notchar");
	}

	/**
	 * 是否是明日方舟**游戏内可获取**的干员
	 *
	 * 判据是角色表的 `isNotObtainable`（全量 1382 条都带这个布尔，无需推测）。为 `true` 的是
	 * 「有完整干员数据但玩家拿不到」的角色：预备干员系列（`char_5xx_r*` / `char_6xx_c*`）、
	 * 集成战略/活动 NPC（Sharp、Pith、Touch、Stormeye、Raidian、Misery、Mechanist、暮落、郁金香）、
	 * 盟约·辅助干员等，共 29 条。它们与「阿消／洛洛／罗宾／迷迭香」这类正常可获取干员（`false`）
	 * 在数据上仅此一处区别，所以不能靠 `rarity`、`itemObtainApproach`（只是 null）或 id 前缀去猜。
	 *
	 * 字段缺失（读到了旧版精简缓存）一律按**可获取**处理：宁可多列一条待征稿，
	 * 也不要把正常干员悄悄排除在名单外。
	 * @param id 明日方舟干员uid
	 */
	isObtainable(id: string): boolean {
		const info = this.arknightData?.character_table?.[id] ?? this.arknightData?.char_patch_table?.patchChars?.[id];
		return info?.isNotObtainable !== true;
	}

	/**
	 * 判断是否在明日方舟角色列表中
	 * @param {string} name 角色名（驶舰之向角色）
	 * @returns {boolean}
	 */
	inArknightChars(name: string): boolean {
		const chars = window.whichWaySave.allCharacters;
		if (!chars) {
			console.warn("allCharacters is not initialized!");
			return false;
		}
		if (!window.whichWaySave.hasChar(name)) return false;
		return !!this.shcema.transfer(name, "character", "whichWayUID");
	}

	/**
	 * 初始化角色的明日方舟数据（**每个字段都支持自定义**）
	 *
	 * `whichWay.arknight` 里声明过的值一律保留（包括空数组），只补 `undefined` 的字段；
	 * `supportingEquipment` / `linkage` 同理：缺省（`undefined`）时才按明日方舟数据推导。
	 *
	 * @param {WhichWayCharacterInitialized} char 角色数据（`initCharConfig` 之后的初始化态）
	 */
	initCharArknight(char: WhichWayCharacterInitialized) {
		const config = char.whichWay;
		const arknight = (config.arknight ??= {});

		//明日方舟uid：声明优先，缺省时按角色id反查（id 已与明日方舟统一，恒等映射即自身）
		arknight.charId ??= (this.shcema.transfer(config.charId!, "character", "whichWayUID") as string) || "";

		//混合背景开关：顶层 char.mixedBackground 优先，whichWay.mixedBackground 作为兼容别名。
		//显式声明（含显式 false）一律保留；未声明时明日方舟官方角色默认启用，其余角色默认关闭。
		const declaredMixedBackground =
			typeof char.mixedBackground === "boolean" ? char.mixedBackground : typeof config.mixedBackground === "boolean" ? config.mixedBackground : void 0;
		const official = (!!arknight.charId && this.isArknght(arknight.charId)) || (typeof config.charId === "string" && this.isArknght(config.charId));
		const mixedBackground = declaredMixedBackground ?? official;
		char.mixedBackground = mixedBackground;
		config.mixedBackground = mixedBackground;

		//阵营：缺省时按真实势力（reallyGroup）映射
		arknight.camp ??= (this.getCamp(char) as string) ?? "";

		//可用语音语言 / tag：声明了就完全采用声明的列表
		arknight.avaiableLangs ??= this.getAviableLangs(config.charId!) || [];
		arknight.tags ??= this.getTags(config.charId!) || [];

		//这两项同样是"缺省才推导"：显式写 false 也以声明为准
		config.supportingEquipment ??= arknight.tags.includes("支援机器");
		config.linkage ??= arknight.avaiableLangs.includes("LINKAGE");
	}

	/**
	 * 通过索引获取音频信息
	 * @param { number } index - 索引
	 * @returns { { index: string, name: string }}
	 */
	getAudioByIndex(index: number): { index: string; name: string } {
		if (this.shcema.audio.name.length < index) throw new Error(`索引超出范围,最大索引为${this.shcema.audio.name.length - 1}: ${index}`);
		return {
			index: this.shcema.audio.index[index],
			name: this.shcema.audio.name[index],
		};
	}

	/**
	 * 获取所有的配音语言
	 * @returns {string[]}
	 * @param {boolean} lowerCase 是否返回小写
	 */
	getVoiceLangs(lowerCase: boolean = false): string[] {
		let temp = Object.keys(this.arknightData.charword_table.voiceLangTypeDict);
		temp.push("CUSTOM");
		return lowerCase ? temp.map(i => i.toLowerCase()) : temp;
	}

	/**
	 * 获取语言的中文翻译
	 * @param {string} lang 语言
	 * @returns {string | undefined}
	 */
	getVoiceLangTranslation(lang: string): string | undefined {
		if (lang === "CUSTOM") return "本地";
		let langs = this.arknightData.charword_table.voiceLangTypeDict;
		if (!langs[lang]) return;
		return langs[lang].name;
	}

	/**
	 * 通过uid获取角色的标签
	 * @param {string} uid 明日方舟角色uid或驶舰之向角色
	 * @returns {string[] | undefined}
	 */
	getTags(uid: string): string[] | undefined {
		const arkUid = this.shcema.transfer(uid, "character", "whichWayUID") || uid;
		if (arkUid in this.arknightData.character_table) {
			return this.arknightData.character_table[arkUid].tagList || [];
		}
	}

	/**
	 * 获得角色可用的语音语言
	 * @param {string} uid 明日方舟角色uid或驶舰之向角色
	 * @returns {string[] | undefined}
	 */
	getAviableLangs(uid: string): string[] | undefined {
		const { voiceLangDict } = this.arknightData.charword_table;
		const arkUid = this.shcema.transfer(uid, "character", "whichWayUID") || uid;
		if (!voiceLangDict[arkUid]?.dict) return ["CUSTOM"];
		return Object.keys(voiceLangDict[arkUid].dict) || undefined;
	}

	/**
	 * 获得角色在明日方舟中的阵营id
	 * @param {string | Player | WhichWayCharacter} uid 驶舰之向角色或驶舰之向角色的阵营
	 * @returns {ArksCamps | undefined}
	 */
	getCamp(uid: string | Player | WhichWayCharacter): ArksCamps | undefined {
		//@ts-ignore
		if (get.itemtype(uid) === "player") uid = uid.name;

		if (get.is.object(uid)) {
			//@ts-ignore
			let char: WhichWayCharacter = uid;
			if (!char.whichWay) return undefined;
			//@ts-ignore
			return this.shcema.transfer(char.whichWay?.reallyGroup, "group", "arknight");
		} else if (typeof uid === "string") {
			if (window.whichWaySave.hasChar(uid)) {
				const group = whichWayUtil.getCharExtConfig(uid)?.reallyGroup || "";
				//@ts-ignore
				return this.shcema.transfer(group, "group", "arknight");
			}
		}
	}

	/**
	 * 通过uid获取角色的中文名
	 * @param {string} uid 明日方舟角色uid
	 * @returns {string | undefined}
	 */
	getTranslation(uid: string): string | undefined {
		return this.shcema.transfer(uid, "character", "chineseName");
	}

	/**
	 * 自动检测更新明日方舟数据
	 */
	async autoUpdate() {
		//只需要本层的 .json 文件名，step 传 0 让扫描只列一次目录（不必递归子目录）
		const { files } = await whichWayFile.getFileTree("json:arknight/", 0);
		const fileNames = files.map(file => file.name);
		let needUpdate = whichWayUtil.config("arknightUpdatePending") === true;

		if (fileNames.length < 1 || !this.updateFile.every(file => fileNames.includes(file + ".json"))) {
			needUpdate = true;
		} else if (whichWayVersion.extVersionChanged) {
			needUpdate = true;
		}
		if (needUpdate) {
			const ok = await this.updateArknigtData();
			//失败时记一个待重试标记：否则版本号已经被记为“已检查”，下次启动不会再尝试更新
			whichWayUtil.saveConfig("arknightUpdatePending", !ok);
			if (!ok) console.warn("[WhichWay] 明日方舟数据更新未完成，将使用本地已有数据继续加载");
		}
		return true;
	}

	/**
	 * 更新明日方舟数据
	 *
	 * 先下载到临时目录并逐个解析校验，全部成功后才覆盖 json/arknight 正式文件。
	 * 任一文件下载失败或内容不是合法 JSON，本次更新直接放弃，绝不破坏已有数据。
	 */
	async updateArknigtData() {
		const { updateFile, updateUrl } = this;
		const tempDir = "json:cache/arknight-update/";
		const cleanupTemp = async () => {
			for (const file of updateFile) await whichWayFile.removeFile(`${tempDir}${file}.json`);
		};
		whichWayToast.showToast(`[驶舰之向] 正在更新明日方舟数据...`, 3000, "topRight", "whichWayArknightUpdateTitle");
		try {
			const downloaded: Record<string, any> = {};
			for (const file of updateFile) {
				const url = `${updateUrl}${file}.json`;
				const ok = await whichWayFile.download(url, tempDir, `${file}.json`, ({ percent, total, loaded }) => {
					if (percent !== null) {
						if (whichWayUtil.isDeveloperMode()) console.log(`正在下载文件${file}: ${percent}%`);
						whichWayToast.showToast(`正在下载文件${file}: ${percent}%`, 3000, "topRight", "whichWayArknightUpdate");
					} else {
						if (whichWayUtil.isDeveloperMode()) {
							console.log(`正在下载文件 ${file}: ${loaded} bytes`);
						}
						whichWayToast.showToast(`正在下载文件 ${file}: ${Math.floor(loaded / 1024)} KB`, 3000, "topRight", `whichWayArknightUpdate`);
					}
				});
				if (!ok) {
					console.warn(`[WhichWay] 下载 ${file}.json 失败，放弃本次数据更新`);
					whichWayToast.showToast(`[驶舰之向] 下载 ${file}.json 失败，已保留原有数据`, 5000, "topRight", "whichWayArknightUpdateTitle");
					await cleanupTemp();
					return false;
				}
				let parsed: any;
				try {
					parsed = await whichWayFile.readFile(`${tempDir}${file}.json`);
				} catch (e) {
					console.warn(`[WhichWay] ${file}.json 不是合法 JSON，放弃本次数据更新`, e);
					whichWayToast.showToast(`[驶舰之向] ${file}.json 内容损坏，已保留原有数据`, 5000, "topRight", "whichWayArknightUpdateTitle");
					await cleanupTemp();
					return false;
				}
				if (!parsed || typeof parsed !== "object") {
					console.warn(`[WhichWay] ${file}.json 结构异常，放弃本次数据更新`);
					whichWayToast.showToast(`[驶舰之向] ${file}.json 结构异常，已保留原有数据`, 5000, "topRight", "whichWayArknightUpdateTitle");
					await cleanupTemp();
					return false;
				}
				downloaded[file] = parsed;
			}

			//写正式目录前先备份旧文件：写盘阶段失败时回滚，避免新旧文件混合
			const backups: Record<string, any> = {};
			for (const file of updateFile) {
				try {
					backups[file] = await whichWayFile.readFile(`json:arknight/${file}.json`);
				} catch (e) {
					backups[file] = undefined;
				}
			}
			let wroteAny = false;
			let writeError: any;
			try {
				//全部下载且校验通过后才写正式目录
				for (const file of updateFile) {
					await whichWayFile.writeFileAsJson(downloaded[file], "json:arknight/", `${file}.json`);
					wroteAny = true;
				}
			} catch (e) {
				writeError = e;
			}
			if (writeError) {
				let rollbackFailed = false;
				//即使 wroteAny 标记之前当前文件可能已经部分写入，也统一按备份恢复全部文件
				for (const file of updateFile) {
					try {
						if (backups[file] !== undefined) {
							await whichWayFile.writeFileAsJson(backups[file], "json:arknight/", `${file}.json`);
						} else {
							await whichWayFile.removeFile(`json:arknight/${file}.json`);
						}
					} catch (e) {
						rollbackFailed = true;
						console.error(`[WhichWay] 回滚 ${file}.json 失败`, e);
					}
				}
				//回滚成功则旧精简缓存仍可用；回滚失败需强制重建缓存
				this.arknightDataUpdated = rollbackFailed;
				console.warn("[WhichWay] 写入明日方舟数据失败，已尝试回滚", writeError);
				whichWayToast.showToast("[驶舰之向] 明日方舟数据更新失败，已回滚原有数据", 5000, "topRight", "whichWayArknightUpdateTitle");
				await cleanupTemp();
				return false;
			}
			//本次确实写入了新数据，精简缓存必须作废重建
			this.arknightDataUpdated = true;
			//尽量清理临时目录，失败不影响结果
			await cleanupTemp();
			whichWayToast.removeToastById("whichWayArknightUpdate");
			whichWayToast.removeToastById("whichWayArknightUpdateTitle");
			whichWayToast.showToast("[驶舰之向] 明日方舟数据更新完成", 3000, "topRight");
			return true;
		} catch (e) {
			console.warn("[WhichWay] 更新明日方舟数据失败，已保留原有数据", e);
			await cleanupTemp();
			whichWayToast.showToast("[驶舰之向] 明日方舟数据更新失败，已保留原有数据", 5000, "topRight", "whichWayArknightUpdateTitle");
			return false;
		}
	}

	/**
	 * 明日方舟数据（**精简后的**，见 slimArknightData 的白名单与 typings 的 *Slim 类型；
	 * 不是 json/arknight/ 下的全量原始 JSON）
	 */
	arknightData: ArknightSlimData;

	/**
	 * 全量明日方舟干员uid清单（由 buildVaildArkId 在初始化时用 json/arknight 的角色表构造，
	 * 含 char_patch_table 的升变形态，已按 isCharacter 过滤）
	 */
	vaildArkId: string[] = [];

	/**
	 * 扩展里已经存在的明日方舟干员uid（武将包构造时由 addShcema 逐个登记，恒为 vaildArkId 的子集）。
	 *
	 * 用途：`vaildArkId` 与 `exsitArk` 的差集即「明日方舟有、扩展还没做」的干员。
	 */
	exsitArk: string[] = [];

	/**
	 * 精简缓存文件（相对 json: 的路径），与 json/cache/skin.json 同目录、同读写方式
	 */
	private readonly slimCacheFile = "cache/arknight.json";

	/**
	 * 精简缓存的结构版本：白名单字段发生变化时必须 +1，否则老缓存不会被重建
	 * （只靠扩展版本号覆盖不了「改了白名单但没升版本」的情况）
	 */
	private readonly slimCacheSchema = 6;

	/** 本次慢路径读取 skin_table 是否失败；失败时不能写出缺少 skinVoice 的精简缓存 */
	private skinTableIncomplete = false;

	/**
	 * 本次启动是否重新下载过明日方舟数据。
	 *
	 * 置位后 loadArknightData 会强制走慢路径重建精简缓存——否则会出现
	 * 「json/arknight/ 下文件缺失被重新下载、但扩展版本未变 → 读到旧缓存」的错误场景。
	 */
	private arknightDataUpdated = false;

	/**
	 * 启动期不读入内存的数据文件名（仍保留在 updateFile 清单里，自动更新/下载不受影响）。
	 *
	 * - handbook_team_table：全扩展零运行时读取（只出现在本文件的 updateFile 清单中）
	 * - skin_table：皮肤形态表（3.8MB），只有 scripts 下的开发脚本读磁盘上的那份
	 *   （update-portraits / split-illustration 按 portraitId 反查形态），运行时的皮肤数据来自
	 *   json/cache/skin.json，跟这张表没有关系
	 *
	 * 两者都不在精简缓存的裁剪范围内——裁剪只保留 ArknightSlimData 声明的三张表，
	 * 所以往这里加文件名不需要动 slimCacheSchema。
	 */
	private readonly loadSkipFiles: Array<string> = ["handbook_team_table", "skin_table"];

	/**
	 * 需要更新的JSON文件名
	 *
	 * ⚠️ 与 scripts/tools/update-arknight-data.bat 的 FILES 清单是一对镜像，改一边就要改另一边
	 * （那边的头部注释写明了这条约束）。
	 */
	updateFile: Array<string> = ["character_table", "charword_table", "handbook_team_table", "char_patch_table", "skin_table"];

	/**
	 * 更新的JSON文件地址
	 */
	updateUrl: string = "https://torappu.prts.wiki/gamedata/latest/excel/";

	shcema = whichWayArknightShcema;

	redirect = whichWayArknightRedirect;
}

export const whichWayArknight = new WhichWayArknight();

await whichWayArknight.init();

onSetDev({
	name: "whichWayArknight",
	fn: () => {
		//@ts-ignore
		window.whichWayArknight = whichWayArknight;
	},
});

window.whichWay.register("arknight", whichWayArknight);

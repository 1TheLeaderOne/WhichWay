import { lib, game, ui, get, ai, _status } from "noname";
import { onSetDev, onContent } from "./hooks/index.js";
import { whichWayToast } from "./toast/index.ts";
import { whichWayUtil } from "./utill.js";

/** 「经典形象」的皮肤名（定义在 `skin/portraitPos.ts`，这里只需要它的字面量，不能反向 import 皮肤模块） */
const CLASSIC_SKIN = "经典形象";

/** 皮肤目录里认作图片的扩展名 */
const skinFileExts = ["png", "jpg", "jpeg", "webp", "gif", "bmp"];

class WhichWayFile {
	/**
	 * 驶舰之向扩展根目录
	 */
	extDir = `${lib.assetURL}extension/WhichWay/`;

	/**
	 * 路径映射
	 * @type {Record<string,string>}
	 */
	pathShceme = {
		"noname:": "",
		"video:":`${this.extDir}vedio/`,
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
		"skill:":`${this.extDir}image/skill/`
	};

	/**
	 * 同 `compilePath`，但结果是可以直接塞进 CSS / `<img src>` 的**绝对地址**（补上 `lib.assetURL`）。
	 *
	 * 已经带 `lib.assetURL` / 协议 / 根路径的结果会原样返回，不会重复补前缀。
	 * @param { string } path
	 * @returns { string }
	 */
	compileAbsolutePath(path) {
		path = this.compilePath(path);
		if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(path)) return path;
		return `${lib.assetURL}${path}`;
	}

	/**
	 * 把一个「图片路径」变成真正能加载的地址。三种来源三种写法，混用就画不出来：
	 * - 本扩展的皮肤配置存的是**完整路径**（`illustration/skin/{id}/{文件}`，已含 `lib.assetURL`）；
	 * - 本体武将的 `img` 是**相对路径**（`image/character/…`），要补 `lib.assetURL`；
	 * - 其它扩展的武将常常直接写 `img: "xxx.png"`，那是相对它自己的扩展目录的，补上扩展名即可。
	 * @param { string } src
	 * @returns { string }
	 */
	toCssUrl(src) {
		if (typeof src !== "string" || src.length === 0) return "";
		//已经是绝对地址 / data: / blob:
		if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(src)) return src;
		//引擎自己的 URI scheme（`ext:` / `db:` / `mode:` …）由引擎自己展开，这里原样交回去
		if (/^(?:ext|db|mode|img|character):/i.test(src)) return src;
		//引擎的相对路径：相对 `lib.assetURL`
		if (/^(?:image|audio|video|extension|font|layout|theme)\//.test(src)) return `${lib.assetURL}${src}`;
		//其余（其它扩展武将常见的 `xxx.png`）相对本扩展目录
		return this.compilePath(`ext:WhichWay/${src}`);
	}

	/**
	 * 编译路径
	 * @param { string } path 路径
	 *
	 * @returns { string }
	 */
	compilePath(path) {
		for (let key in this.pathShceme) {
			if (path.startsWith(key)) path = path.replace(key, this.pathShceme[key]);
		}
		return path;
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
		const { files } = await this.getFileTree("illu:character/", 0);
		/** @type {Record<string, string>} */
		const index = {};
		for (const file of files) {
			const ext = this.getFileExtension(file.name).toLowerCase();
			if (ext !== "png" && ext !== "jpg" && ext !== "jpeg") continue;
			const name = this.removeExt(file.name);
			//png 优先：已经记到 png 就不会被 jpg 覆盖
			if (index[name] === "png") continue;
			index[name] = ext;
		}
		this.characterPortraitExt = index;
		return index;
	}

	/**
	 * 获取干员立绘文件名（png 优先，无 png 用 jpg）
	 * @param { string } name 干员id
	 *
	 * @returns { string }
	 */
	getCharacterPortraitFile(name) {
		return `${name}.${this.characterPortraitExt[name] ?? "jpg"}`;
	}

	/**
	 * 获取干员立绘完整路径（png 优先，无 png 用 jpg）
	 * @param { string } name 干员id
	 *
	 * @returns { string }
	 */
	getCharacterPortraitPath(name) {
		return this.compilePath(`illu:character/${this.getCharacterPortraitFile(name)}`);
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
	async initSkinFileIndex(skinData) {
		const { folders } = await this.getFileTree("skin:", 1);
		/** @type {Record<string, Record<string, string>>} */
		const index = {};
		/** 扩展名优先级：同名的 png 优先于 jpg，其余格式排最后 */
		/** @param {string} ext */
		const rank = ext => (ext === "png" ? 0 : ext === "jpg" ? 1 : ext === "jpeg" ? 2 : 3);

		for (const folder of folders) {
			const charId = folder.name;
			/** @type {Record<string, string>} */
			const skins = {};
			/** @type {Record<string, number>} */
			const ranks = {};
			//递归深度 1 时子目录会带自己的直接文件；扁平的旧目录（容器里直接放图）同样收
			const files = folder.files.concat(...(folder.folders || []).map(sub => sub.files));
			for (const file of files) {
				const ext = this.getFileExtension(file.name).toLowerCase();
				if (!skinFileExts.includes(ext)) continue;
				const name = this.removeExt(file.name);
				if (name in skins && ranks[name] <= rank(ext)) continue;
				skins[name] = file.name;
				ranks[name] = rank(ext);
			}
			index[charId] = skins;

			if (!skinData) continue;
			//皮肤数据的「经典形象」由 onInit 补，这里是重建，先把它原样留下，免得重建一次就把它冲掉
			const classic = skinData[charId]?.skins?.[CLASSIC_SKIN];
			/** @type {Record<string, { name: string; path: string }>} */
			const entries = {};
			if (classic) entries[CLASSIC_SKIN] = classic;
			for (const name in skins) {
				entries[name] = {
					name: skins[name],
					path: this.compilePath(`skin:${charId}/${skins[name]}`),
				};
			}
			skinData[charId] = { name: charId, skins: entries };
		}

		this.skinFileIndex = index;
		return index;
	}

	/**
	 * 皮肤目录里**真实存在**的文件名（带扩展名）
	 * @param { string } charId 干员id
	 * @param { string } skinName 皮肤名或文件名（带不带扩展名都行）
	 * @returns { string | undefined }
	 */
	getSkinFileName(charId, skinName) {
		if (typeof charId !== "string" || typeof skinName !== "string") return;
		const skins = this.skinFileIndex[charId];
		if (!skins) return;
		return skins[this.removeExt(skinName)];
	}

	/**
	 * 获取是什么平台
	 * @returns {"browser" | "cordova" | "node"}
	 */
	detectPlatform() {
		let platform = "browser";
		//@ts-ignore
		if (window !== void 0 && window.cordova) platform = "cordova";
		else if (typeof process !== "undefined" && process.versions && process.versions.node) platform = "node";
		//@ts-ignore
		return platform;
	}

	/**
	 * 复制文件
	 * @param {string} source - 源文件完整路径（含文件名）
	 * @param {string} target - 目标位置（可以是目录路径或完整文件路径）
	 * @returns {Promise<void>}
	 */
	async copyFile(source, target) {
		// 编译路径
		source = this.compilePath(source);
		target = this.compilePath(target);

		const data = await game.promises.readFile(source);

		let targetDir, targetName;

		if (target.endsWith("/")) {
			targetDir = target;
			targetName = source.slice(source.lastIndexOf("/") + 1);
		} else {
			targetDir = target.slice(0, target.lastIndexOf("/") + 1);
			targetName = target.slice(target.lastIndexOf("/") + 1);
		}

		await game.promises.writeFile(data, targetDir, targetName);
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
	async download(url, dir, filename, onprogress) {
		if (typeof game.download !== "function") {
			// throw new Error(`Download function ( game.download ) not available in current environment (${this.detectPlatform()}) .`);
			console.warn(`[WhichWayFile] Download function ( game.download ) not available in current environment (${this.detectPlatform()}) .`);
			return false;
		}

		dir = this.compilePath(dir);
		if (!filename) {
			const idx = url.lastIndexOf("/");
			if (idx === -1) throw new Error("Invalid URL");
			filename = url.slice(idx + 1).split("?")[0];
		}
		const fullPath = dir + filename;

		const isCordova = this.detectPlatform() === "cordova";

		// node端提前获取文件大小
		let totalSize = null;
		if (!isCordova && onprogress) {
			try {
				totalSize = await this.getFileSize(url);
			} catch (err) {
				console.warn("Failed to get file size:", err);
				totalSize = null;
			}
		}

		// 统一格式
		const wrappedOnProgress = onprogress
			? (loaded, totalFromCordova) => {
					const total = isCordova ? totalFromCordova : totalSize;
					const percent = total ? Math.min(99, Math.floor((loaded / total) * 100)) : null;
					onprogress({ loaded, total, percent });
				}
			: undefined;

		return new Promise(resolve => {
			let settled = false;
			const done = ok => {
				if (settled) return;
				settled = true;
				resolve(ok);
			};
			try {
				//@ts-ignore
				game.download(
					url,
					fullPath,
					() => done(true),
					err => {
						//引擎部分实现（如 init/node.js 的 createWriteStream 失败）会无参调用 onerror
						console.warn(`Failed to download "${url}": ${err?.message ?? err ?? "unknown error"}`);
						done(false);
					},
					undefined, // dev
					wrappedOnProgress
				);
			} catch (e) {
				console.warn(`Failed to download "${url}": ${e?.message ?? e}`);
				done(false);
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
	async isLikelyAudioFile(path) {
		path = this.compilePath(path);
		try {
			const data = await game.promises.readFile(path);
			if (typeof data === "string") {
				return data.startsWith("ID3");
			}
			let bytes;
			if (data instanceof Uint8Array) bytes = data;
			else if (data instanceof ArrayBuffer) bytes = new Uint8Array(data);
			else if (ArrayBuffer.isView(data)) bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
			else return false;
			if (!bytes.length) return false;
			//ID3 / MPEG frame sync / RIFF-WAVE / OggS
			if (bytes.length >= 3 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
			if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return true;
			if (bytes.length >= 4 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return true;
			if (bytes.length >= 4 && bytes[0] === 0x4f && bytes[1] === 0x67 && bytes[2] === 0x67 && bytes[3] === 0x53) return true;
			//M4A / MP4 容器
			if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return true;
			//未知格式一律拒绝，避免把 "Not Found" 之类的纯文本 / 错误页当音频
			return false;
		} catch (e) {
			console.warn(`[WhichWayFile] 校验下载文件失败：${path}`, e);
			return false;
		}
	}

	/** 删除单个文件（失败只告警，不打断调用方） */
	async removeFile(path) {
		path = this.compilePath(path);
		try {
			await game.promises.removeFile(path);
		} catch (e) {
			console.warn(`[WhichWayFile] 删除文件失败：${path}`, e);
		}
	}

	/**
	 * 生成一个下载的进度提示函数（用于donwload的onprocess参数）
	 * @param {Object} info 下载信息
	 * @param {string} file 文件名
	 * @param {string} toastID 进度提示toast的ID
	 */
	generateProgress(info, file, toastID) {
		const { loaded, total, percent } = info;
		if (percent !== null) {
			if (whichWayUtil.isDeveloperMode()) console.log(`正在下载文件${file}: ${percent}%`);
			whichWayToast.showToast(`正在下载文件${file}: ${percent}%`, 3000, "topRight", toastID);
		} else {
			if (whichWayUtil.isDeveloperMode()) {
				console.log(`正在下载文件 ${file}: ${loaded} bytes`);
			}
			whichWayToast.showToast(`正在下载文件 ${file}: ${Math.floor(loaded / 1024)} KB`, 3000, "topRight", toastID);
		}
	}

	/**
	 * 通过 HEAD 请求获取远程文件大小 (只有node环境才能用)
	 * @param {string} url
	 * @returns {Promise<number|null>}
	 */
	async getFileSize(url) {
		if (this.detectPlatform() !== "node") {
			console.warn(`[WhichWayFile] getFileSize is not supported in ${this.detectPlatform()} environment`);
			return null;
		}
		return new Promise((resolve, reject) => {
			const protocol = url.startsWith("https") ? require("https") : require("http");
			const req = protocol.request(url, { method: "HEAD", headers: { "User-Agent": "AppleWebkit" } }, res => {
				res.resume();
				const len = res.headers["content-length"];
				resolve(len ? parseInt(len, 10) : null);
			});
			req.setTimeout?.(5000, () => req.destroy(new Error("HEAD request timeout")));
			req.on("error", reject);
			req.end();
		});
	}

	/**
	 * 判断文件是否存在
	 * @param { string } path 路径
	 * @param {"file" | "folder" | "any"} [type = "any"] 检查类型
	 *
	 * @returns {Promise<boolean>}
	 */
	async exsitFile(path, type = "any") {
		path = this.compilePath(path);
		if (type === "file") {
			return (await game.promises.checkFile(path)) > 0;
		} else if (type === "folder") {
			return (await game.promises.checkDir(path)) > 0;
		} else {
			return (await game.promises.checkFile(path)) > 0 || (await game.promises.checkDir(path)) > 0;
		}
	}

	/**
	 * 创建文件夹
	 * @param { string } path 路径
	 *
	 * @returns {Promise<void>}
	 */
	async createFolder(path) {
		path = this.compilePath(path);
		return await game.promises.createDir(path);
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
	async getFileTree(path, step = 3) {
		path = this.compilePath(path);

		try {
			return await this.scanDir(path, step);
		} catch (e) {
			//@ts-ignore
			console.warn(`[WhichWayFile] Failed to get file list of "${path}": ${e.message}`);
			return { files: [], folders: [] };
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
	async scanDir(path, step) {
		//路径拼接必须确保斜杠分隔：顶层 path 以 "/" 结尾（如 "audio/"），
		//而递归传入的 folderPath 没有尾部斜杠，直接用 path + name 会把
		//目录名和文件名粘连（如 audio/BGM + Sammis = audio/BGMSammis）。
		const joinPath = (base, child) => (base.endsWith("/") ? base + child : base + "/" + child);

		//注意：game.promises.getFileList 返回的是数组 [folders, files]，不是对象
		const [folderNames, fileNames] = await game.promises.getFileList(path);

		/** @type {FileItem[]} */
		const files = fileNames.map(name => ({
			name,
			path: joinPath(path, name),
		}));

		/** @type {FolderItem[]} */
		const folders = [];
		if (folderNames.length === 0 || step <= 0) return { files, folders };

		//子文件夹并发扫描，并用固定窗口限流。
		//原先用 Promise.all 把 250+ 个并发请求同时砸到 fs server / Node 单线程上，
		//反而比串行慢得多（实测 290 个干员从 <1s 退到 1.5s）：
		//fs server 处理 getFileList 是 readdir + N 次 stat，单次耗时主要在 IO 阻塞，
		//适量并发（16）能铺满带宽，过多则相互抢占 fs 句柄与 CPU。
		const limit = 16;
		let cursor = 0;
		/** @type {Array<{ files: FileItem[], folders: FolderItem[] }>} */
		const subtrees = new Array(folderNames.length);
		const workers = Array.from({ length: Math.min(limit, folderNames.length) }, async () => {
			while (true) {
				const idx = cursor++;
				if (idx >= folderNames.length) return;
				try {
					subtrees[idx] = await this.scanDir(joinPath(path, folderNames[idx]), step - 1);
				} catch (e) {
					//单个子目录失败只降级该目录，不丢弃其它已正常扫描的结果
					console.warn(`[WhichWayFile] Failed to scan subdirectory "${folderNames[idx]}": ${e?.message ?? e}`);
					subtrees[idx] = { files: [], folders: [] };
				}
			}
		});
		await Promise.all(workers);

		//按列举顺序落位，保证 folders 顺序稳定（并发完成顺序不确定）
		for (let i = 0; i < folderNames.length; i++) {
			folders.push({
				name: folderNames[i],
				path: joinPath(path, folderNames[i]),
				files: subtrees[i].files,
				folders: subtrees[i].folders,
			});
		}

		return { files, folders };
	}

	/**
	 * 单层目录扫描：仅返回直接子目录名，不递归。
	 * 用于类似"src:packs/character/"这种只需要目录列表、不需要递归进入子目录的场景，
	 * 比 getFileTree 省一半以上的 IPC。
	 * @param {string} path
	 * @returns {Promise<string[]>}
	 */
	async listDirNames(path) {
		path = this.compilePath(path);
		//注意：game.promises.getFileList 返回的是数组 [folders, files]，不是对象
		const [folders] = await game.promises.getFileList(path);
		return folders;
	}

	/**
	 * 读取文件内容,会自动解析json文件
	 * @param {string} path 文件路径
	 */
	async readFile(path) {
		path = this.compilePath(path);
		//手动识别类型
		const type = this.getFileExtension(path);
		if (["json", "txt"].includes(type)) {
			const result = await game.promises.readFileAsText(path);
			return type == "json" ? JSON.parse(result) : result;
		}
		return await game.promises.readFile(path);
	}

	/**
	 * 获取要读取的文件的扩展名
	 * @param {string} path 路径
	 *
	 * @returns {string}
	 */
	getFileExtension(path) {
		const index = path.lastIndexOf(".");
		if (index == -1) {
			console.warn(`"${path}" has no file extension`);
			return "";
		}
		return path.slice(index + 1);
	}

	/**
	 * 写入Json文件
	 * @param {any} obj 内容
	 * @param {string} path 文件路径
	 * @param {string} [name] 文件名
	 */
	writeFileAsJson(obj, path, name) {
		path = this.compilePath(path);
		try {
			const jsonString = JSON.stringify(obj, null, 2);
			return game.promises.writeFile(jsonString, path, name);
		} catch (error) {
			return Promise.reject(new Error(`Failed to serialize object to JSON: ${error}`));
		}
	}

	/**
	 * 移除文件扩展名
	 * @param {string} str 文件名
	 *
	 * @returns {string}
	 */
	removeExt(str) {
		const index = str.lastIndexOf(".");
		if (index == -1) {
			return str;
		}
		return str.slice(0, index);
	}

	/**
	 * 加载CSS文件
	 * @param {string} path 文件路径
	 */
	loadCSS(path) {
		path = this.compilePath(path);
		const link = document.createElement("link");
		link.rel = "stylesheet";
		link.href = path;
		document.head.appendChild(link);
	}

	/**
	 * 自动加载扩展内的css文件
	 */
	async autoLoadCSS() {
		//只需要本层的 .css 文件，step 传 0 让扫描只列一次目录（不必递归子目录）
		const { files } = await this.getFileTree("css:", 0);
		const loaded = [];
		files.forEach(file => {
			if (file.name.endsWith(".css")) {
				this.loadCSS(file.path);
				loaded.push(file.name);
			}
		});

		if (whichWayUtil.isDeveloperMode()) console.log(`[WhichWayFile] Auto loaded CSS files: ${loaded.join(", ")}`);
	}
}

export const whichWayFile = new WhichWayFile();

onSetDev({
	name: "WhichWayFile_dev",
	fn: () => {
		//@ts-ignore
		window.whichWayFile = whichWayFile;
	},
});

window.whichWay.register("file", whichWayFile);

import { spineWhichWay as spine } from "../../lib/spine-player.js";
import { lib, game, ui, get, ai, _status } from "noname";
import { whichWayUtil } from "../utill.js";
import { whichWayToast } from "../toast/index.ts";
import { onSetDev } from "../hooks/index.js";
import { whichWayFile } from "../file.js";
import { whichWaySkin } from "./index.ts";

// ============ unpackPremultipliedAlpha 支持 ============
// 与千幻聆音同方案：为需要「预乘 alpha 上传」的动皮纹理，在 texImage2D 上传前临时打开
// gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL（上传后复位）。适合美术导出为 straight-alpha 但按
// premultiplied 混合（premultipliedAlpha=true）渲染的 Spine 素材，可消除半透明黑边/发暗。
const WW_UNPACK_MARK = "__whichWayUnpackPremultiply";

/** 幂等 patch spine.webgl.GLTexture.update：按 image 标记决定是否预乘上传 */
function patchSpineGLTextureUnpackOnce() {
	const glt = spine?.webgl?.GLTexture;
	if (!glt || !glt.prototype || glt.prototype.update.__whichWayUnpackPatched) return;
	const orig = glt.prototype.update;
	glt.prototype.update = function (useMipMaps) {
		const gl = this.context && this.context.gl;
		let opened = false;
		const img = this._image;
		if (gl && gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL != null && img && img[WW_UNPACK_MARK]) {
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
			opened = true;
		}
		try {
			return orig.call(this, useMipMaps);
		} finally {
			if (opened && gl && gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL != null) {
				gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
			}
		}
	};
	glt.prototype.update.__whichWayUnpackPatched = true;
}
patchSpineGLTextureUnpackOnce();

/**
 * 为该 SpinePlayer 的 AssetManager 包一层 textureLoader：资源图片加载前打上「预乘上传」标记。
 * SpinePlayer 构造（render()）已发起异步加载，图片 onload 一定晚于本函数的同步执行，故安全。
 */
function wrapSpinePlayerUnpack(player) {
	if (!player || !player.assetManager) return;
	const unpack = !!player.config?.unpackPremultipliedAlpha;
	const am = player.assetManager;
	const orig = am.textureLoader;
	if (typeof orig !== "function") return;
	if (orig.__whichWayUnpackWrapped) return;
	am.textureLoader = function (image) {
		try {
			if (image) {
				if (unpack) image[WW_UNPACK_MARK] = true;
				else delete image[WW_UNPACK_MARK];
			}
		} catch (e) {
			/* ImageBitmap / 不可扩展对象等 */
		}
		return orig(image);
	};
	am.textureLoader.__whichWayUnpackWrapped = true;
}

/**
 * 解析动皮容器的**宿主元素**（容器最终要挂进去、并与之等大的那个元素）。
 *
 * 之所以不直接用 `target`：
 * - `loadDyc` 的 target 可能是 Player 对象（`node.avatar` 才是头像）；
 * - 也可能是 `div.player` 这类元素（调用方直接传了玩家节点，而头像在它内部）；
 * 实测出现过容器落在 `div.player`（120x180）里头像只有 114x174 的情况，
 * 容器于是永远比头像大一圈。
 *
 * @param {any} target loadDyc / updateDyc 收到的目标（Player 或元素）
 * @param {HTMLElement} container 动皮容器
 * @returns {HTMLElement|null} 宿主元素
 */
function resolveHost(target, container) {
	if (!target) return container?.parentElement ?? null;
	const avatar = target.node?.avatar ?? target.querySelector?.(".avatar");
	if (avatar) return avatar;
	if (target.nodeType === 1) return target;
	return container?.parentElement ?? null;
}

/**
 * 宿主元素 → 稳定槽位键。
 *
 * `spineCache` 的结构是 `dynamicName → 槽位 → { from, host, action… }`。槽位键**必须只由宿主元素决定**：
 * 早先的写法是「Player 目标用 `playerid`、元素目标用 `className`」，而 `resolveHost()` 会把两者都解析到
 * 同一个 `.avatar` 上 ⇒ 同一个头像被登记成两条互不相识的槽位，`updateDyc` 的快路径各找各的槽位，
 * 于是同一个 `.avatar` 里会被 append 出两个 `.sjzxDycWrapper`（画面上两份动皮叠着动）。
 *
 * 用 WeakMap 而不是 `dataset`：不污染 DOM，节点被回收时映射自动失效。
 * @type {WeakMap<object, string>}
 */
const slotIds = new WeakMap();
let slotSeq = 0;

/** @param {any} node 宿主元素（或退化的 target） @returns {string|null} 槽位键 */
function slotIdOf(node) {
	if (!node || typeof node !== "object") return null;
	let id = slotIds.get(node);
	if (!id) {
		id = `dycSlot_${++slotSeq}`;
		slotIds.set(node, id);
	}
	return id;
}

/**
 * 宿主是否要求「完整展示」动皮（目前只有武将卡 `.charDyc[data-dyc-fit="contain"]`）。
 *
 * 场上头像按配置里的 `scale/x/y` 取景（那套参数是给 120×180 头像框调的头像裁切）；
 * 武将卡则要像官方静态皮肤那样把整张动皮透明贴出来，所以按骨骼真实包围盒等比缩放，
 * 不再沿用头像的取景参数。
 *
 * @param {any} node 候选宿主元素
 * @returns {boolean}
 */
function isContainDycHost(node) {
	return !!(node?.dataset && node.dataset.dycFit === "contain");
}

/** 武将卡动皮完整展示时的安全边距比例（上下左右各留 4%，内容最大占宿主 92%） */
const CONTAIN_DYC_MARGIN = 0.04;

/**
 * 量取动皮在**真实动画姿态**下的完整包围盒（配置里 `action` 指定的动作取并集）。
 *
 * 不能直接用 setup pose 包围盒：有些素材（例如阿米娅「溶溶月」）在 setup 姿态下
 * 有未参与动作的槽位/骨骼躺在极远处，包围盒会宽出一倍以上，按它缩放会把人物缩得很小。
 * 这里用独立的 AnimationState 在动作时间轴上采样 `getBounds`，取并集后再缩放，人物才能
 * 在卡面上占满可用区域，同时保证各随机动作都不会被画布裁掉。
 *
 * 只读写传入的 player.skeleton，结束时恢复 setup pose 与原始变换；
 * 返回的尺寸在单位变换下量得，与容器像素 / 页面缩放无关。
 *
 * @param {any} player Spine 实例
 * @param {any} options 动皮配置（读取 `action`）
 * @returns {{x:number,y:number,width:number,height:number}|null}
 */
function measureContainDycBounds(player, options) {
	const skeleton = player?.skeleton;
	const skeletonData = skeleton?.data;
	if (!skeleton || !skeletonData) return null;
	const actionOption = options?.action;
	const actionNames = Array.isArray(actionOption) ? actionOption : actionOption ? [actionOption] : [];
	const animations = actionNames.map(name => skeletonData.findAnimation?.(name)).filter(Boolean);
	if (!animations.length) return null;

	const backup = { x: skeleton.x, y: skeleton.y, scaleX: skeleton.scaleX, scaleY: skeleton.scaleY };
	skeleton.x = 0;
	skeleton.y = 0;
	skeleton.scaleX = 1;
	skeleton.scaleY = 1;

	const state = new spine.AnimationState(new spine.AnimationStateData(skeletonData));
	const offset = new spine.Vector2();
	const size = new spine.Vector2();
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	try {
		for (const animation of animations) {
			const duration = Math.max(0, animation.duration || 0);
			//短动作至少 8 段，长动作最多 16 段（约 1.5 秒一个采样点），避免每次开卡都长时间遍历网格
			const steps = Math.min(16, Math.max(8, Math.ceil(duration / 1.5)));
			for (let i = 0; i <= steps; i++) {
				const time = (duration * i) / steps;
				skeleton.setToSetupPose();
				state.clearTracks();
				const entry = state.setAnimation(0, animation.name, false);
				entry.trackTime = time;
				state.apply(skeleton);
				skeleton.updateWorldTransform();
				skeleton.getBounds(offset, size);
				if (size.x > 0 && size.y > 0 && Number.isFinite(offset.x) && Number.isFinite(offset.y)) {
					minX = Math.min(minX, offset.x);
					minY = Math.min(minY, offset.y);
					maxX = Math.max(maxX, offset.x + size.x);
					maxY = Math.max(maxY, offset.y + size.y);
				}
			}
		}
	} finally {
		skeleton.setToSetupPose();
	}
	if (!(maxX > minX && maxY > minY)) {
		skeleton.x = backup.x;
		skeleton.y = backup.y;
		skeleton.scaleX = backup.scaleX;
		skeleton.scaleY = backup.scaleY;
		return null;
	}
	return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

const dycSave = window.whichWaySave.dycSave;

/** 「经典形象」的皮肤名（与 `skin/portraitPos.ts` 的 `DEFAULT_SKIN_NAME` 同值，避免反向 import） */
const CLASSIC_SKIN_NAME = "经典形象";

/**
 * 动皮开关的**外部判据**（由 `skinSync.ts` 注入）。
 *
 * 为什么用注入而不是直接 import：`skinSync` 要读本文件的 `isStandaloneDynamicSkin` / `getStaticSkinName`，
 * 反过来本文件又要读「这个皮肤是不是被千幻切成了静皮」—— 直接互相 import 就成环了。
 * 同步层在 `installSkinSync()` 里把 `isDynamicDisabled` 交过来，本文件只认这一个函数。
 * @type {((char: string, skinId: string) => boolean) | null}
 */
let dynamicDisabledProbe = null;

/** @param {(char: string, skinId: string) => boolean} probe */
export function setDynamicDisabledProbe(probe) {
	dynamicDisabledProbe = typeof probe === "function" ? probe : null;
}


class SpineWorker {
	backgroundPath = `${lib.assetURL}extension/WhichWay/dynamicSkin/background/`;

	spineCache = new Map();

	eventListenersMap = new WeakMap();

	/**
	 * 当前正在进行的动皮拖拽会话（同一时间只允许一个）：
	 * `{ player, parent, domElement }`。重复点「动皮拖拽」时先按它收尾，
	 * 免得又叠一套按钮与监听（旧实现每点一次就多一个「关闭拖拽」按钮）。
	 * @type {{player: any, parent: HTMLElement, domElement: HTMLElement} | null}
	 */
	dragSession = null;

	get banSkin() {
		if (lib.config.banSkinSJZX === void 0) lib.config.banSkinSJZX = {};
		return lib.config.banSkinSJZX;
	}

	/**
	 * 切换动皮开启与关闭
	 *
	 * 登录后写两处：本扩展的 `banSkinSJZX` 与千幻的 `qhly_skinset.djtoggle`（同步层负责镜像，
	 * 见 `skinSync.ts` 的 `game.saveConfig` 钩子）。本函数只写自己那份，镜像交给同步层 ——
	 * 这样「在千幻里点静皮」与「在本扩展里关动皮」走的是同一条落库路径，不会出现两套真值。
	 * @param {String | Player} name 玩家名
	 * @param {String} skinName 皮肤名
	 */
	toggleDycSkin(name, skinName) {
		//@ts-ignore
		if (get.itemtype(name) === "player") name = name.name;
		if (typeof name !== "string") throw new Error("参数name必须是 String 或 Player！");
		if (typeof skinName !== "string") throw new Error("参数skinName必须是 String！");

		if (spineWorker.banSkin?.[name]?.[skinName]) spineWorker.banSkin[name][skinName] = false;
		else {
			if (!spineWorker.banSkin[name]) spineWorker.banSkin[name] = {};
			spineWorker.banSkin[name][skinName] = true;
		}

		game.saveConfig("banSkinSJZX", spineWorker.banSkin);

		return spineWorker.banSkin;
	}

	/**
	 * 判断指定角色和皮肤的动态皮肤是否启用
	 * @param {String | Player} name 玩家名
	 * @param {String} skinName 皮肤名
	 * @returns {boolean}
	 */
	isEnabledSkin(name, skinName) {
		//@ts-ignore
		if (get.itemtype(name) === "player") name = name.name;
		//@ts-ignore
		if (this.banSkin?.[name]?.[skinName]) return false;
		//千幻那边把这张皮肤切成「静皮」了也算关掉（两边是同一个意思，见 skinSync.ts 的 isDynamicDisabled）
		if (dynamicDisabledProbe?.(name, skinName) === true) return false;
		return true;
	}

	/**
	 * 获取指定角色和皮肤的动态皮肤数据
	 * @param {string} charName - 角色名称
	 * @param {string} skinName - 皮肤名称
	 * @param {boolean} [noGetAll=false] - 当charName或skinName未定义时，是否返回所有资产数据
	 * @returns {Object|undefined} 找到的皮肤数据对象，未找到时返回undefined
	 */
	getSkinData(charName, skinName, noGetAll) {
		let assets = dycSave.assets;
		if (charName === void 0 || skinName === void 0) return noGetAll ? assets : undefined;
		for (let name in assets) {
			if (charName !== name) continue;
			for (let assetsSkinName in assets[name]) {
				if (assetsSkinName !== skinName) continue;
				return assets[name][assetsSkinName];
			}
		}
		if (whichWayUtil.isDeveloperMode()) console.warn(`[WhichWaySpineWork]未找到角色 ${charName} 的皮肤 ${skinName} !`);
		return undefined;
	}

	getUrl(name, skinName, file, fileExtension) {
		const fileExtensionMap = {
			j: "json",
			a: "atlas",
			s: "skel",
		};
		if (fileExtension.length === 1 && fileExtensionMap[fileExtension]) fileExtension = fileExtensionMap[fileExtension];
		return `${lib.assetURL}extension/WhichWay/dynamicSkin/illust/${name}/${skinName}/${file}.${fileExtension}`;
	}

	dispose(player) {
		if (player.disposed) return;
		player.disposed = true;

		//取消 onRemoved 注册的全局 MutationObserver，避免旧实例卸载后仍被监听
		if (typeof player.__whichWayCancelOnRemoved === "function") {
			try {
				player.__whichWayCancelOnRemoved();
			} catch (e) {
				//忽略取消失败
			}
			player.__whichWayCancelOnRemoved = null;
		}

		//正在拖的就是这个实例：先把拖拽会话收掉。换肤/关动皮都会走到 dispose，
		//不收的话 document 上的 mousemove/mouseup 会一直挂着，下次拖回来的还是上一份已销毁的骨骼
		if (spineWorker.dragSession?.player === player) spineWorker.stopDraggingDyc(player);

		//移除缓存中的记录
		//
		//⚠️ 两处曾经的错误，都会导致「换回原皮肤时拿到一个已销毁的实例」：
		//① `cache.get(...)` 可能拿到 `undefined`（这张动皮已经清过了），`Object.keys(undefined)` 直接抛；
		//② 判据写的是 `info.from === player.container`，但 `from` 存的是**宿主 Player / 元素**
		//   （见 `loadDyc` 里 `dycSkin[slot]["from"] = target`），`container` 是本扩展建的 spine 容器 DOM
		//   —— 两者永远不相等，缓存条目不删，`dynamicName` 一直残留。
		//正确做法：按实例自己反查它属于哪个槽位（缓存结构是 `dynamicName → 槽位 → { from, host, action… }`）。
		let cache = this.spineCache;
		let dycSave = cache.get(player.config.dynamicName);
		if (dycSave) {
			for (let key in dycSave) {
				let info = dycSave[key];
				if (!info || typeof info !== "object") continue;
				//摘掉「值 === 本实例」的那些 action 条目
				let touched = false;
				for (let action in info) {
					if (action === "from" || action === "host") continue;
					if (info[action] === player) {
						delete info[action];
						touched = true;
					}
				}
				//只有确实摘掉了本实例，才复位宿主上的标记。
				//同一 `dynamicName` 下可能同时挂着玩家头像与武将卡面两条槽位，关掉其中一个
				//不该把另一个还在用的宿主标记清掉 —— 否则它下次 load 会再挂一个 observer，旧的还不退订。
				if (touched) {
					const from = info.from;
					const host = info.host || from;
					if (from && typeof from === "object" && from.dycSJZX === player) delete from.dycSJZX;
					if (host && typeof host === "object") {
						if (host.dycSJZX === player) delete host.dycSJZX;
						//`removeAdded_<dynamicName>` 是「已挂过 onRemoved」的标记，不清掉的话
						//重新 load 时 `loadDyc` 会以为已经挂过而跳过注册 ——
						//新实例于是再也不会随元素卸载自动回收。
						if (host.dataset && player.config.dynamicName) {
							delete host.dataset[`removeAdded_${player.config.dynamicName}`];
						}
					}
				}
				//该宿主条目里已经没有 action 实例了 ⇒ 整条删掉（只留 `from` / `host` 没有意义）
				let hasInstance = false;
				for (let action in info) {
					if (action === "from" || action === "host") continue;
					hasInstance = true;
				}
				if (!hasInstance) delete dycSave[key];
			}
			if (Object.keys(dycSave).length === 0) cache.delete(player.config.dynamicName);
		}

		window.removeEventListener("resize", player.drawFrame);

		const container = player.parent;

		player.stopRendering();

		if (player.cancelId) {
			clearTimeout(player.cancelId);
		}

		//动作层（`playAction`）在实例上挂了收尾定时器，到点会读 `spineCache[dynamicName][槽位][action].parent`。
		//上面已经把这条缓存删掉了 ⇒ 回调里必然拿到 `undefined` 再读 `.parent`，抛的是 setTimeout 里的未捕获异常。
		if (player.timer) {
			clearTimeout(player.timer);
			player.timer = null;
		}

		if (player.animationState) {
			player.animationState.clearTracks();
			player.animationState.clearListeners();

			let entry = player.animationState.getCurrent(0);
			if (entry) {
				player.animationState.disposeNext(entry);
				player.animationState.setEmptyAnimation(0, 0);
			}

			player.animationState = null;
		}

		if (player.skeleton) player.skeleton = null;

		if (player.skeletonData) player.skeletonData = null;

		if (player.sceneRenderer) {
			player.sceneRenderer.dispose();
			player.sceneRenderer = null;
		}

		if (player.assetManager) player.assetManager.dispose();

		if (player.context && player.context.gl) {
			const gl = player.context.gl;
			gl.getExtension("WEBGL_lose_context")?.loseContext();
			player.context = null;
		}

		//断开尺寸监听（容器被移除后不必再贴合）
		container?.__whichWayResizeObserver?.disconnect?.();

		if (container) container.remove();
	}

	/**
	 * 拆掉某张动皮的**所有**实例（同一 `dynamicName` 的所有槽位、所有动作层）。
	 *
	 * 「关闭动皮」是全局语义：同一角色同一皮肤不该在某一处还能动。`updateDyc` 的清理循环按
	 * `cacheKey === dynamicName` 跳过了当前皮肤自己那一桶（那是为了复用），所以关动皮时若只
	 * 依赖那圈循环，同名槽位里已经挂出去的实例（玩家头像、武将卡面…）会残留。
	 *
	 * @param {string} dynamicName `${角色}_${皮肤}`
	 * @returns {number} 实际拆掉的实例数
	 */
	disposeDyc(dynamicName) {
		const bucket = this.spineCache.get(dynamicName);
		if (!bucket) return 0;

		//先收集再销毁：`dispose()` 会同步改写 `spineCache`，边遍历边删会漏
		const victims = [];
		for (const slot in bucket) {
			const info = bucket[slot];
			if (!info || typeof info !== "object") continue;
			for (const action in info) {
				if (action === "from" || action === "host") continue;
				const instance = info[action];
				if (!instance || instance instanceof HTMLElement) continue;
				if (instance.disposed) continue;
				victims.push(instance);
			}
		}
		for (const instance of victims) {
			try {
				this.dispose(instance);
			} catch (error) {
				console.error("[WhichWay] 关闭动皮失败", error);
			}
		}

		//兜底：只有桶里确实没有活实例了才删桶，避免把仍在渲染的实例变成无句柄孤儿
		const left = this.spineCache.get(dynamicName);
		if (left) {
			let alive = false;
			for (const slot in left) {
				const info = left[slot];
				if (!info || typeof info !== "object") continue;
				for (const action in info) {
					if (action === "from" || action === "host") continue;
					const instance = info[action];
					if (instance && !instance.disposed) alive = true;
				}
			}
			if (!alive) this.spineCache.delete(dynamicName);
		}

		return victims.length;
	}

	loadDyc(charName, skinName, target, config, force = false) {
		let data = dycSave.assets;
		let dynamicName = `${charName}_${skinName}`;

		if (!force && this.banSkin?.[charName]?.[skinName] === true) return;
		//千幻切成静皮了：`updateDyc` 会拦，但 `loadDyc` 也可能被别处直接调用，这里再兜一次
		if (!force && dynamicDisabledProbe?.(charName, skinName) === true) return;

		dycSave.startFit = {
			dycLoaded: false,
			decadeUIFit: false,
			parent: target,
			container: undefined,
		};
		let startFit = new Proxy(dycSave.startFit, {
			set(target, key, newValue, receiver) {
				target[key] = newValue;
				if (target.dycLoaded && target.decadeUIFit) {
					if (whichWayUtil.isDeveloperMode()) console.log("【驶舰之向】:已调整动态皮肤：", target.container);
					//这里拿到的 startFit.parent 是 updateDyc 的 target（可能是 Player），
					//统一交给 resolveHost 解析成真正的宿主元素
					fit(target.container, resolveHost(target.parent, target.container));
					//@ts-ignore
					delete dycSave.startFit;
				}
				return true;
			},
		});
		if (data[charName] && data[charName][skinName]) {
			let options = data[charName][skinName];
			let urlSkel, urlAtlas;
			const container = ui.create.div(".sjzxDycWrapper", target);
			container.id = "sjzxDycWrapper-animation";
			container.hide();

			//@ts-ignore
			dycSave.startFit.container = container;

			//武将卡要透明底直接展示动皮，不铺场景背景图；场上头像仍保留 `.bg`
			if (!isContainDycHost(target)) {
				let bgUrl = this.backgroundPath + options.background.split("/").pop();
				const bg = ui.create.div(".bg", container);
				bg.style.backgroundImage = `url("${bgUrl}")`;
			}
			if (options.name) {
				if (options.json) urlSkel = this.getUrl(charName, skinName, options.name.split("/").pop(), "j");
				else urlSkel = this.getUrl(charName, skinName, options.name.split("/").pop(), "s");
				urlAtlas = this.getUrl(charName, skinName, options.name.split("/").pop(), "a");
			}

			let loadedPlayer = null;
			let loadFailed = false;
			const cleanupFailedLoad = p => {
				try {
					if (p && !p.disposed) spineWorker.dispose(p);
				} catch (e) {
					console.error("[WhichWay] 清理加载失败的动皮失败", e);
				}
				try {
					const bucket = spineWorker.spineCache.get(dynamicName);
					if (bucket) {
						for (const key in bucket) {
							const info = bucket[key];
							if (!info || typeof info !== "object") continue;
							let has = false;
							for (const action in info) {
								if (action !== "from" && action !== "host" && info[action] === p) has = true;
							}
							if (has) delete bucket[key];
						}
						if (Object.keys(bucket).length === 0) spineWorker.spineCache.delete(dynamicName);
					}
				} catch (e) {
					console.error("[WhichWay] 清理动皮缓存失败", e);
				}
				try {
					if (typeof p?.__whichWayCancelOnRemoved === "function") {
						p.__whichWayCancelOnRemoved();
						p.__whichWayCancelOnRemoved = null;
					}
					container?.__whichWayResizeObserver?.disconnect?.();
					container?.remove?.();
				} catch (e) {
					console.error("[WhichWay] 清理动皮容器失败", e);
				}
			};

			if (!config)
				config = {
					dynamicName: dynamicName,
					skelUrl: urlSkel,
					//@ts-ignore
					jsonUrl: urlSkel.endsWith(".json") ? urlSkel : undefined,
					atlasUrl: urlAtlas,
					showControls: false,
					//强制预览（开发面板）不把配置里的动作名交给 spine-player 做严格校验：旧素材常写出骨骼中不存在的动作名，
					//校验的 showError 会触发失败清理。这里先不传列表，加载成功后由 playRandomAnimation 按真实骨骼过滤 options.action。
					animations: force ? undefined : Array.isArray(options.action) ? options.action : [options.action],
					weighting: Array.isArray(options.weighting) ? options.weighting : [options.weighting],
					alpha: true,
					backgroundColor: "#00000000",
					debug: {
						bones: false,
						regions: false,
						meshes: false,
						boundingBoxes: false,
						paths: false,
						skins: false,
						attachments: false,
						hulls: false,
					},
				showLoading: false,
				premultipliedAlpha: options.alpha || false,
				unpackPremultipliedAlpha: !!options.unpackPremultipliedAlpha,
				preserveDrawingBuffer: true,
					viewport: {
						x: 0,
						y: 0,
						width: target.clientWidth,
						height: target.clientHeight,
						padLeft: 0,
						padRight: 0,
						padTop: 0,
						padBottom: 0,
					},
					originalOptions: options,
					container: target,
					error: function (reason) {
						console.error(reason);
						loadFailed = true;
						if (loadedPlayer) cleanupFailedLoad(loadedPlayer);
					},
					success: function (player) {
						if (loadFailed) return;
						//先把动画挂上：`animationState` 一旦没有 current entry，spine-player 的 `drawFrame()`
						//就会每帧在 `getCurrent(0).animation` 上抛错，控制台表现为 `xxx.js.map 404` 刷屏
						//（引擎 `util/error.ts` 的报错处理会去拉同源 js 的 sourcemap）。
						try {
							//把配置里的 `action` 一并传过去：`weighting` 是与它逐项对齐的，
							//而 `playRandomAnimation` 之前只拿全量动画随机，导致 `action` 根本不生效
							spineWorker.playRandomAnimation(player.skeleton, player.animationState, player.config.weighting, false, force ? options.action : player.config.animations);
						} catch (error) {
							console.error("[WhichWay] 播放动皮动画失败", error);
						}
						try {
							spineWorker.setSkeletonPosition(player, player.config.originalOptions);
						} catch (error) {
							console.error("[WhichWay] 动皮定位失败", error);
						}
						startFit.dycLoaded = true;
						container.show();
					},
				};

			//@ts-ignore
			const player = new spine.SpinePlayer(container, config);
			loadedPlayer = player;
			wrapSpinePlayerUnpack(player);
			if (loadFailed) {
				cleanupFailedLoad(player);
				return player;
			}

			//供 fit() 重算骨骼位置
			container.__whichWaySpinePlayer = player;

			//宿主元素解析：Player 与「元素」两种 target 最终都落到同一个头像节点上，
			//所以槽位键必须**只由宿主决定**（见 slotIdOf 的注释），否则同一头像会被登记成
			//`playerid` 与 `"avatar"` 两条互不相识的槽位 —— `updateDyc` 的快路径各找各的，
			//同一个 `.avatar` 里就会 append 出两个 `.sjzxDycWrapper`。
			const host = resolveHost(target, container);
			const slot = slotIdOf(host) ?? slotIdOf(target);

			let cache = spineWorker.spineCache;
			if (!cache.get(dynamicName)) cache.set(dynamicName, {});
			let dycSkin = cache.get(dynamicName);
			if (!dycSkin[slot]) dycSkin[slot] = {};
			dycSkin[slot]["default"] = player;
			//`from` 保留原始 target：`dispose()` 复位 `dycSJZX`、`updateDyc` 比对「是不是同一个宿主」都要用
			dycSkin[slot]["from"] = target;
			//宿主单独记一份：元素路径的 target 就是宿主本身，Player 路径则要靠它才能与元素路径对上
			dycSkin[slot]["host"] = host ?? target;
			target.dycSJZX = player;
			if (host && host !== target) host.dycSJZX = player;

			//卸载回收：挂在宿主上 —— 两条路径合一，不会各挂一个 observer
			//
			//⚠️ `onRemoved` 只被 patch 到 `HTMLDivElement.prototype` 上（见 `nonameEx/jsExt/HTMLDivElementExt.js`），
			//`document.body` 之类不是 div 的宿主没有这个方法 —— 直接调会抛，`loadDyc` 在 async 调用链里
			//一抛就整条链路中断。退化成「不注册卸载回调」，其余照旧。
			const watchNode = host ?? target;
			const added = `removeAdded_${dynamicName}`;
			if (watchNode?.dataset && typeof watchNode.onRemoved === "function" && watchNode.dataset[added] !== "true") {
				watchNode.dataset[added] = "true";
				const cancelOnRemoved = watchNode.onRemoved(() => {
					const bucket = cache.get(dynamicName);
					const entry = bucket?.[slot];
					if (entry) {
						for (const key in entry) {
							//`from` / `host` 是 Player / 元素本身，不是 spine 实例，不能 dispose
							if (key === "from" || key === "host") continue;
							if (get.is.object(entry[key])) spineWorker.dispose(entry[key]);
						}
					}
					if (cache.get(dynamicName)) delete cache.get(dynamicName)[slot];
					if (cache.get(dynamicName) && Object.keys(cache.get(dynamicName)).length === 0) cache.delete(dynamicName);
				});
				if (typeof cancelOnRemoved === "function") player.__whichWayCancelOnRemoved = cancelOnRemoved;
			}

			if (get.itemtype(target) === "player") {
				target.node.avatar.appendChild(container);
				target.node.avatar.style.overflow = "hidden";
				setTimeout(() => {
					startFit.decadeUIFit = true;
				}, 1000);
			}

			//宿主解析 → 搬进宿主 → 贴合，并在之后布局/缩放变动时补贴合。
			//
			//这里刻意不再依赖 `get.itemtype(target) === "player"` 这类判定：
			//`ui.create.div(cls, target)` 对 Player / 元素的落点并不确定，实测出现过容器落在
			//div.player（120x180）里、而头像只有 114x174 的情况 —— 容器于是永远大一圈。
			//统一由 resolveHost() 解析出 avatar 并把容器搬进去，保证「包含块」「量到的尺寸」
			//「实际摆放位置」三者是同一个元素。
			if (host && container.parentElement !== host) host.appendChild(container);
			container.__whichWayFitTarget = target;
			container.__whichWayFitHost = host;
			if (host) {
				fit(container, host);
				//布局 / 界面缩放常在这之后才稳定（UI 扩展也会在这段时间改尺寸），补几次贴合
				[600, 1500].forEach(ms => {
					setTimeout(() => {
						const current = container.__whichWayFitHost;
						if (container.isConnected && current?.isConnected) fit(container, current);
					}, ms);
				});
				if (typeof ResizeObserver !== "undefined") {
					const observer = new ResizeObserver(() => {
						const current = container.__whichWayFitHost;
						if (current?.isConnected) fit(container, current);
					});
					observer.observe(host);
					container.__whichWayResizeObserver = observer;
				}
			}
			return player;
		} else console.error(`no skin data ${charName} ${skinName}`);

		/**
		 * 让动皮容器贴合父元素：渲染尺寸与父元素**完全一致**（放大 time 倍再用 zoom 缩回，保证画质）。
		 *
		 * 原先这里把容器尺寸按 "2:3" 比例调整、并只把父元素尺寸当**下限**，
		 * 于是 114×174 的 avatar 会得到 120×180 的容器而溢出父元素边界。
		 *
		 * 父元素尺寸变化时由 ResizeObserver 再次调用，所以对同一尺寸做了幂等处理。
		 *
		 * @param {HTMLElement} container 动皮容器（.sjzxDycWrapper）
		 * @param {HTMLElement} parent 父元素（avatar / 立绘等）
		 * @param {HTMLElement} host 宿主元素（avatar / 立绘等）
		 */
		function fit(container, host) {
			if (!container?.isConnected || !host?.isConnected) return;

			const width = host.clientWidth;
			const height = host.clientHeight;
			if (!width || !height) return;

			const sizeKey = `${width}x${height}`;
			if (container.dataset.dycFitSize !== sizeKey) {
				container.dataset.dycFitSize = sizeKey;

				//容器是 absolute：宿主若是 static，它会以更外层的定位元素为包含块，
				//left:0 与百分比都会算到那个盒子上。顺手把宿主变成包含块（已是定位元素就跳过）。
				if (getComputedStyle(host).position === "static") host.style.position = "relative";

				//容器尺寸 = 宿主尺寸，一一对应（宿主自己的圆角 / overflow 照旧生效）
				const oldTransition = container.style.transition;
				container.style.transition = "none";
				container.style.width = `${width}px`;
				container.style.height = `${height}px`;
				container.style.zoom = "";
				container.style.left = "0";
				container.style.top = "0";
				void container.offsetWidth;
				container.style.transition = oldTransition;

				//画布：CSS 尺寸铺满容器；**渲染缓冲**交给 enableSupersampling 处理。
				//不能在这里直接写 canvas.width —— 库的渲染循环每帧都会调用
				//`SceneRenderer.resize(ResizeMode.Expand)` 把它重置成 CSS 尺寸，
				//所以"只写一次缓冲"会被下一帧覆盖（这正是之前超采样不生效的原因）。
				const spinePlayer = container.__whichWaySpinePlayer;
				const canvas = spinePlayer?.canvas;
				if (canvas?.style) {
					canvas.style.width = "100%";
					canvas.style.height = "100%";
				}
				if (spinePlayer) {
					//按当前容器尺寸更新超采样系数，并立刻应用一次（不等下一帧）
					spineWorker.enableSupersampling(spinePlayer);
				}
				//尺寸变了：骨骼按新的容器尺寸重新摆位（骨骼坐标与画布缓冲无关）
				if (spinePlayer?.skeleton) spineWorker.setSkeletonPosition(spinePlayer, spinePlayer.config.originalOptions);
			}

			//回读校验：容器实际渲染尺寸必须等于宿主尺寸，不一致就下一帧重试（最多 3 次）。
			//这样无论夹在中间的是布局未稳定、UI 扩展改尺寸还是挂错宿主，最终状态都必然对齐。
			const rect = container.getBoundingClientRect();
			//无名杀会按「界面缩放」给 body 整体套 transform: scale(documentZoom)：
			//getBoundingClientRect 返回的是缩放后的视觉尺寸，而 clientWidth / 我们写入的 px 是布局尺寸。
			//不除回 documentZoom 的话，只要界面缩放不是 100%，这里就会误判「没对齐」并空转 3 次重试。
			const documentZoom = game.documentZoom || 1;
			const renderedWidth = rect.width / documentZoom;
			const renderedHeight = rect.height / documentZoom;
			const aligned = Math.abs(renderedWidth - width) < 1 && Math.abs(renderedHeight - height) < 1;
			if (whichWayUtil.isDeveloperMode()) {
				const canvas = container.__whichWaySpinePlayer?.canvas;
				console.log(
					`[whichWayDyc] fit host=${host.className || host.tagName} ${width}x${height}` +
						` -> container ${Math.round(rect.width)}x${Math.round(rect.height)}` +
						(canvas ? `, buffer ${canvas.width}x${canvas.height}` : "") +
						(aligned ? "" : " (retry)")
				);
			}
			if (!aligned) {
				const tries = (container.__whichWayFitTries || 0) + 1;
				container.__whichWayFitTries = tries;
				if (tries <= 3) {
					requestAnimationFrame(() => {
						const current = container.__whichWayFitHost;
						if (container.isConnected && current?.isConnected) fit(container, current);
					});
				}
			} else {
				container.__whichWayFitTries = 0;
			}
		}
	}

	/**
	 * 播放完当前动画后，随机播放另一个动画
	 *
	 * ⚠️ **必须在配置的动画列表里选**，不能拿 `skeleton.data.animations` 全量随机。
	 * 全量随机会让配置文件里的 `action` 完全失效：
	 * - `plot_keluxiermrfz` 配了 `action: ["Introduce"]`，但骨骼里还有 `Idle`，
	 *   于是实际播的是 `Idle`（控制台 `current anim: Idle` 可以证实），配置形同虚设；
	 * - 反过来，配置里写了骨骼中**不存在**的动画（旧版 `["Idle", "Special", "Interact"]`）时，
	 *   全量随机反倒「碰巧能用」，掩盖了配置错误，只在 spine-player 的校验里留一条 error。
	 *
	 * 现在的规则：
	 * - 传了 `actions`（配置的 `action` 列表）⇒ **只**在它里面选，且先按骨骼实际存在的动画过滤，
	 *   防止配置写错时 `setAnimation` 拿到不存在的名字（那条路径不会抛错，只会静默不播）；
	 * - 没传 `actions` ⇒ 退回全量动画（兼容旧调用）；
	 * - `weighting` 与最终候选列表**逐项对齐**：长度不符就全部记 1，而不是把错位的权重套上去。
	 *
	 * @param {*} skeleton - Spine 骨骼实例
	 * @param {*} animationState - AnimationState 实例
	 * @param {number[]} weighting - 权重（与 `actions` 一一对应）
	 * @param {boolean} [loop=false] - 是否循环播放
	 * @param {string[]} [actions] - 允许播放的动画名（= 动皮配置里的 `action`）
	 */
	playRandomAnimation(skeleton, animationState, weighting, loop = false, actions) {
		animationState.addListener({
			complete: () => {
				play(skeleton, animationState, weighting, loop, actions);
			},
		});

		play(skeleton, animationState, weighting, loop, actions);

		/**
		 * 随机播放一个动画
		 * @param {*} skeleton
		 * @param {*} animationState
		 * @param {number[]} weighting - 权重
		 * @param {boolean} [loop=false]
		 * @param {string[]} [actions] - 允许播放的动画名
		 */
		function play(skeleton, animationState, weighting, loop = false, actions) {
			const available = skeleton.data.animations.map(anim => anim.name);

			/**
			 * 候选动画与对应权重：配置写了就只认配置，并按骨骼实际存在的过滤。
			 * `actions` 与 `weighting` 按下标一一对应，所以过滤时要同步取权重。
			 */
			let candidates = [];
			let weights = [];
			const wanted = Array.isArray(actions) ? actions : null;
			/**
			 * 权重清洗：动皮配置里**没写** `weighting` 时，`config.weighting` 会是 `[undefined]`，
			 * 而 `whichWayUtil.scaleToIntegerRatio()` 内部会对每项做 `x.toString()`，
			 * 直接抛 `Cannot read properties of undefined (reading 'toString')`。
			 * 一旦 `play()` 在 `setAnimation` 之前抛错，`animationState` 就永远没有 current entry，
			 * 之后 spine-player 每帧 `drawFrame()` 都会在 `getCurrent(0).animation` 上再抛一次
			 * ⇒ 控制台被 `xxx.js.map 404` 刷屏（引擎的报错处理会去拉 sourcemap）。
			 */
			const toWeight = value => {
				const weight = Number(value);
				return Number.isFinite(weight) && weight > 0 ? weight : 1;
			};
			if (wanted && wanted.length > 0) {
				for (let i = 0; i < wanted.length; i++) {
					const name = wanted[i];
					if (!available.includes(name)) continue;
					candidates.push(name);
					weights.push(toWeight(Array.isArray(weighting) ? weighting[i] : 1));
				}
			}
			//配置全都没命中（写错名字）或压根没配 ⇒ 退回全量，保证至少能播点什么
			if (candidates.length === 0) {
				candidates = available;
				weights = Array.isArray(weighting) && weighting.length === candidates.length ? weighting.map(toWeight) : candidates.map(() => 1);
			}

			//骨骼里一个动画都没有：设空动画兜底，否则 `getCurrent(0)` 恒为 null，spine-player 每帧抛错
			if (candidates.length === 0) {
				animationState.setEmptyAnimation(0, 0);
				return;
			}

			//加权随机
			let ratio;
			try {
				ratio = whichWayUtil.scaleToIntegerRatio(weights);
			} catch (error) {
				ratio = weights.map(() => 1);
			}
			let population = [];
			for (let i = 0; i < candidates.length; i++) {
				let animWeight = ratio[i];
				let animation = candidates[i];
				population.push(...new Array(animWeight).fill(animation));
			}

			const selectedAnim = population.randomGet();

			//只有一个候选时强制循环：单帧/单动作素材不循环就停在最后一帧，观感上是「卡住不动」
			if (candidates.length === 1) {
				animationState.setAnimation(0, selectedAnim, true);
			} else {
				animationState.setAnimation(0, selectedAnim, loop);
			}

			//最终兜底：只要 `getCurrent(0)` 或它的 `animation` 还空着，spine-player 的 `drawFrame()` 就会每帧抛错
			const current = animationState.getCurrent(0);
			if (!current || !current.animation) {
				animationState.setEmptyAnimation(0, 0);
			}
		}
	}

	/**
	 * 取动皮容器的目标尺寸（= 父元素的真实尺寸，也是动皮配置里 x/y/scale 的基准空间）。
	 *
	 * 优先用 `fit()` 记录下来的尺寸 —— 容器的 `clientWidth` 在画布超采样等场景下不一定可信；
	 * 还没有记录时（容器刚创建、尚未 fit）退回 `clientWidth` / 设计基准 120x180。
	 *
	 * @param {HTMLElement} container 动皮容器
	 * @returns {[number, number]} 宽高
	 */
	getDycFitSize(container) {
		const [width, height] = (container?.dataset?.dycFitSize || "").split("x").map(Number);
		if (width > 0 && height > 0) return [width, height];
		return [container?.clientWidth || 120, container?.clientHeight || 180];
	}

	/**
	 * 给动皮开启超采样（画布缓冲放大），像素更多、观感不变。
	 *
	 * 两个关键点（都由 lib/spine-player.js 的行为决定）：
	 * 1. `SceneRenderer.resize()` 每次都会 `canvas.width = canvas.clientWidth` 重置缓冲，
	 *    而渲染循环**每帧**都会调用 `resize(ResizeMode.Expand)` ⇒ 缓冲必须在 resize 里放大，
	 *    在外面写一次会被下一帧覆盖；
	 * 2. `SpinePlayer.drawFrame()` 用 `zoom = 视口宽 / scale(视口, 缓冲)` 设相机，缓冲放大 k 倍
	 *    会让 zoom 变成 1/k（画面被放大裁切）⇒ 把相机视口也同步为缓冲尺寸即可：zoom 与视口宽
	 *    之积保持不变，画面几何就与不放大时**完全一致**，区别只有缓冲像素更多 ⇒ 更清晰。
	 *    ⚠️ 不要在 `begin()` 里把 zoom 乘回 k：加载遮罩每帧都会调用 `begin()` 且从不重置 zoom，
	 *    连乘会让 zoom 指数放大，最终相机矩阵在 Float32 下退化并抛 `non-invertible matrix`。
	 *
	 * @param {any} player SpinePlayer
	 */
	enableSupersampling(player) {
		const renderer = player?.sceneRenderer;
		if (!renderer) return;

		if (renderer.__whichWaySupersampled) {
			renderer.resize(spine.webgl?.ResizeMode?.Expand ?? 1);
			return;
		}
		renderer.__whichWaySupersampled = true;

		const rawResize = renderer.resize;

		renderer.resize = function (mode) {
			rawResize.call(this, mode);

			const canvas = this.canvas;
			const cssWidth = canvas.clientWidth;
			const cssHeight = canvas.clientHeight;
			//未布局（display:none / 尚未挂上 DOM）时保持库的设置，等下一帧再说
			if (!cssWidth || !cssHeight) return;

			//density：至少跟得上屏幕像素密度；小容器保证短边 >= 360 缓冲像素；最多 4 倍
			const density = Math.min(4, Math.max(window.devicePixelRatio || 1, 360 / Math.min(cssWidth, cssHeight)));
			player.__whichWayDensity = density;
			const bufferWidth = Math.round(cssWidth * density);
			const bufferHeight = Math.round(cssHeight * density);
			if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
				canvas.width = bufferWidth;
				canvas.height = bufferHeight;
			}
			//rawResize 会把相机视口与 GL viewport 设成 CSS 尺寸，这里每帧都要改回缓冲尺寸。
			//相机视口必须同步为缓冲尺寸：drawFrame 算出的 zoom 与缓冲尺寸成反比，二者相乘后
			//投影宽度仍等于原视口宽，画面几何不变。不要改成在 begin() 里累乘 zoom ——
			//LoadingScreen 在资源加载期间每帧都会调用 begin() 且不重置 zoom，连乘会指数放大，
			//最终在 Float32 下让相机矩阵退化并抛 non-invertible matrix。
			this.context.gl.viewport(0, 0, canvas.width, canvas.height);
			this.camera?.setViewport?.(canvas.width, canvas.height);
		};

		renderer.resize(spine.webgl?.ResizeMode?.Expand ?? 1);
	}

	setSkeletonPosition(player, options, noFix) {
		const parent = player.dom.parentNode;
		const [width, height] = spineWorker.getDycFitSize(parent);
		const host = parent?.parentElement;

		//武将卡动皮：按骨骼包围盒等比缩进宿主区域并水平 / 垂直居中，透明完整展示。
		//头像仍然走下面的配置取景（scale/x/y），两边互不影响。
		if (isContainDycHost(host) && player.skeleton) {
			const skeleton = player.skeleton;
			let bounds = player.__whichWayContainBounds;
			if (!bounds) {
				try {
					//按配置里的动作逐帧采样取并集（setup 姿态可能包含未使用的超大槽位，不能直接用）
					bounds = measureContainDycBounds(player, options);
				} catch (error) {
					console.error("[WhichWay] 计算动皮完整包围盒失败，回退到配置取景", error);
					bounds = null;
				}
				if (bounds) player.__whichWayContainBounds = bounds;
			}
			if (bounds) {
				const availableWidth = width * (1 - CONTAIN_DYC_MARGIN * 2);
				const availableHeight = height * (1 - CONTAIN_DYC_MARGIN * 2);
				const scale = Math.min(availableWidth / bounds.width, availableHeight / bounds.height);
				skeleton.scaleX = scale;
				skeleton.scaleY = scale;
				//水平、垂直都居中（宿主已放大到 60%×100%，四周只留 CONTAIN_DYC_MARGIN 安全边距）
				skeleton.x = width / 2 - (bounds.x + bounds.width / 2) * scale;
				skeleton.y = height / 2 - (bounds.y + bounds.height / 2) * scale;
				return;
			}
		}

		//骨骼坐标活在**容器尺寸**空间里：超采样只增加画布缓冲像素，
		//相机 zoom 与视口宽按「缓冲 / 显示」同步（见 enableSupersampling），
		//所以这里不需要、也不能再乘缓冲比例。
		let index = [width / 120, height / 180];

		if (noFix) index = [1, 1];

		player.skeleton.scaleX = options.scale * index[0];
		player.skeleton.scaleY = options.scale * index[1];
		player.skeleton.x = width * options.x[1] + options.x[0];
		player.skeleton.y = height * options.y[1] + options.y[0];
	}

	playAction(player, action, duration = 3000) {
		let char = player.parent.parentNode;
		let dynamicName = player.config.dynamicName;
		//槽位键与 `loadDyc` 同口径（由宿主元素决定）。
		//旧写法取 `char.playerid`：Player 目标恰好能对上，元素目标（武将卡面等）根本没有 `playerid`,
		//动作层会写进一个和主图层对不上的槽位里。
		let slot = slotIdOf(resolveHost(char, null)) ?? slotIdOf(char);
		let cache = spineWorker.spineCache;

		//缓存结构是 spineCache.get(dynamicName)[slot][action]，这里中间多写了一层 [dynamicName] ⇒ 取到 undefined，
		// clearTimeout 永远不执行，同一动作连播两次就会叠两个计时器，先那个把后一次的画面提前收掉。
		if (cache.get(dynamicName)?.[slot]?.[action]?.timer) {
			clearTimeout(cache.get(dynamicName)[slot][action].timer);
		}

		const actions = ["chuchang", "gongji", "teshu", "default"];
		if (!actions.includes(action)) console.warn(`${action}不是合法的动作！`);
		let actionConfig = player.config.originalOptions[action];
		if (!actionConfig) {
			console.warn(`${action}没有对应的动作配置！`);
			whichWayToast.showToast(`${action}没有对应的动作配置！`);
			//下面建 SpinePlayer 时要读 actionConfig.action/alpha/speed，没有配置就只能到此为止；
			//原来只 warn 不返回，会在这里抛 TypeError，还把立绘层 display 置了 none 却没人恢复。
			return;
		}

		player.dom.style.display = "none";
		let data = player.config;
		/** @type { HTMLElement } */
		let wrapper = player.dom.parentNode;
		//@ts-ignore
		wrapper.style.zIndex = 100;
		if (!cache.get(dynamicName)) cache.set(dynamicName, {});
		const dycSkin = cache.get(dynamicName);
		if (!dycSkin[slot]) dycSkin[slot] = {};
		if (!dycSkin[slot][action]) {
			let container = ui.create.div(".sjzxDycOutWrapper", wrapper);
			container.classList.add(`${action}`);
			const rect = container.getBoundingClientRect();
			container.style.display = "none";
			//@ts-ignore
			const actionPlayer = new spine.SpinePlayer(container, {
				skelUrl: data.skelUrl,
				jsonUrl: data.jsonUrl,
				atlasUrl: data.atlasUrl,
				showControls: false,
				animations: Array.isArray(actionConfig.action) ? actionConfig.action : [actionConfig.action],
				alpha: true,
				backgroundColor: "#00000000",
				debug: {
					bones: false,
					regions: false,
					meshes: false,
					boundingBoxes: false,
					paths: false,
					skins: false,
					attachments: false,
					hulls: false,
				},
				showLoading: false,
				premultipliedAlpha: actionConfig.alpha || false,
				unpackPremultipliedAlpha: !!(data.originalOptions && data.originalOptions.unpackPremultipliedAlpha),
				preserveDrawingBuffer: true,
				viewport: {
					x: 0,
					y: 0,
					width: rect.width,
					height: rect.height,
					padLeft: 0,
					padRight: 0,
					padTop: 0,
					padBottom: 0,
				},
				originalOptions: actionConfig,
				error: function (reason) {
					console.error("spine animation load error", reason);
				},
				success: function (player) {
					const transferNum = str => parseFloat(str.match(/-?\d*\.?\d+/)?.[0] || "0");

					let char = player.parent.parentNode.parentNode;
					let options = player.config.originalOptions;
					let docStyle = getComputedStyle(document.body);
					let style = getComputedStyle(char);

					player.skeleton.x = transferNum(docStyle.width) - transferNum(style.right) - transferNum(style.width) / 2;
					player.skeleton.y = transferNum(style.bottom);

					player.skeleton.scaleX = options.scale;
					player.skeleton.scaleY = options.scale;

					player.speed = actionConfig.speed || 1;

					player.dom.parentNode.style.display = "";
				},
			});
			wrapSpinePlayerUnpack(actionPlayer);
			//动作层（出场 / 攻击 / 特殊）同样开超采样：density 由渲染循环按实际 CSS 尺寸
			//自适应，大画布只会取 devicePixelRatio，不会无谓地把缓冲放大 4 倍
			spineWorker.enableSupersampling(actionPlayer);
			dycSkin[slot][action] = actionPlayer;
		} else {
			dycSkin[slot][action].parent.style.display = "";
		}

		if (duration) {
			dycSkin[slot][action]["timer"] = setTimeout(() => {
				let container = dycSkin[slot][action].parent;
				player.dom.style.display = "";
				container.style.display = "none";
				wrapper.style.zIndex = "";
			}, duration);
		}
	}

	/**
	 * 某个动皮是否**本身就是一个完整的皮肤**（而不是挂在另一个皮肤上的附加形态）。
	 *
	 * 动皮里有一类「同名的另一种形态」：`时遗2`、`于万千宇宙之中2`、`远行前的野餐`、`悠悠假日`…
	 * 它们只是同一个皮肤的另一套动作数据，本身没有对应的静皮。把它们当成独立皮肤交给千幻，
	 * 千幻就会按「静皮名 = 皮肤名」硬算路径，从而多出两个同名/空图的卡片（见 `getDynamicSkinEntries`）。
	 *
	 * 判据：与它**同一次选择**的那套静皮是否就在同一个皮肤目录里 ——
	 * 名字完全一致，或者是「皮肤名 + 数字」（`时遗` → `时遗2`）。不靠写死的列表，新增干员自动适用。
	 * @param {string} charName
	 * @param {string} skinName
	 * @returns {boolean}
	 */
	isStandaloneDynamicSkin(charName, skinName) {
		if (!skinName) return false;
		const skins = whichWaySkin.getCharacterSkin(charName) || {};
		if (skins[skinName]) return true;
		const base = skinName.replace(/\d+$/, "");
		return base !== skinName && base.length > 0 && skins[base] !== undefined;
	}

	/**
	 * 该皮肤对应的**静皮**文件名（带扩展名）。
	 *
	 * 静皮目录里的文件名不一定等于皮肤名（`夏卉 FA075.png`、`远行前的野餐.png`），
	 * 而动皮数据用的是短名 ⇒ 必须查目录索引，不能拼 `{皮肤名}.png`。
	 * 返回 undefined 表示「这个动皮没有对应的静皮文件」。
	 * @param {string} charName
	 * @param {string} skinName
	 * @returns {string | undefined}
	 */
	getStaticSkinFileName(charName, skinName) {
		if (!charName || !skinName) return;
		const skins = whichWaySkin.getCharacterSkin(charName) || {};
		//「经典形象」的图在立绘目录里，不在皮肤目录
		if (skinName === CLASSIC_SKIN_NAME) return whichWayFile.getCharacterPortraitFile(charName);
		let base = skinName;
		//1) 名字完全一致（`夏卉 FA075`、`幽冥秘辛`…）
		if (skins[base]) return whichWayFile.getSkinFileName(charName, base);
		//2) 皮肤名是「短名 + 后缀」（`夏卉` / `夏卉 FA075`、`万重山` / `万重山 HD79`…）：
		//   取最短的那张，这样同一张皮肤在动皮里叫 `夏卉`、在静皮里叫 `夏卉 FA075` 时也能对上
		const candidates = Object.keys(skins).filter(name => name !== CLASSIC_SKIN_NAME && name.startsWith(base));
		if (candidates.length > 0) {
			candidates.sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
			return whichWayFile.getSkinFileName(charName, candidates[0]);
		}
		//3) 反方向：静皮名是动皮名的前缀（动皮名带了多余后缀）
		const shortened = base.replace(/(?:\s|_|\d).*$/, "");
		if (shortened && shortened !== base && skins[shortened]) return whichWayFile.getSkinFileName(charName, shortened);
		return;
	}

	/**
	 * 上面那张「同名/前缀」静皮对应的**动皮数据里怎么称呼它**（返回动皮数据里的键）。
	 *
	 * 交给千幻的额外皮肤清单里必须带这个短名，而不是文件名（见 `getStaticSkinName`）。
	 * @param {string} charName
	 * @param {string} skinName 动皮名
	 * @returns {string | undefined}
	 */
	getStaticSkinKey(charName, skinName) {
		if (!charName || !skinName) return;
		const skins = whichWaySkin.getCharacterSkin(charName) || {};
		if (skinName === CLASSIC_SKIN_NAME) return skinName;
		if (skins[skinName]) return skinName;
		const candidates = Object.keys(skins).filter(name => name !== CLASSIC_SKIN_NAME && name.startsWith(skinName));
		if (candidates.length > 0) {
			candidates.sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
			return candidates[0];
		}
		const shortened = skinName.replace(/(?:\s|_|\d).*$/, "");
		if (shortened && shortened !== skinName && skins[shortened]) return shortened;
		return;
	}

	/**
	 * 动皮对应的静皮**在千幻里应该叫什么**（不带扩展名）。
	 *
	 * 千幻判断「这个动皮有没有同名静皮」用的是**去掉扩展名的名字**（`qhly_getSkinModels` 里
	 * `dyskin = 动皮名 + '.jpg'` 再去比），所以额外皮肤的名字必须与动皮名一致，
	 * 只是**文件**可以是别的名字（`夏卉` ↔ `夏卉 FA075.png`）。若把文件名当名字交出去，
	 * 千幻仍然认为「动皮没有静皮」，又会自己补一张 `夏卉.jpg` —— 这正是「同名显示两个」的来源。
	 * @param {string} charName
	 * @param {string} skinName 动皮名
	 * @returns {string | undefined}
	 */
	getStaticSkinName(charName, skinName) {
		const key = this.getStaticSkinKey(charName, skinName);
		if (!key) return;
		//「经典形象」在千幻里用立绘文件名区分（立绘目录而不是皮肤目录）
		if (key === CLASSIC_SKIN_NAME) return whichWayFile.removeExt(whichWayFile.getCharacterPortraitFile(charName));
		return key;
	}

	/**
	 * **资产目录名 → 动皮名**的反查。
	 *
	 * 为什么需要：「皮肤切换」选动皮时写的是 `skin.skinName + '.jpg'`（`skinSwitch/js/modules/dynamic.js:507`），
	 * 而本扩展的动皮条目里**没有 `skinName` 字段**（只有 `name`，那是素材目录名，如
	 * `dyn_illust_char_1012_skadi2_boc4`）。千幻小窗那边回落成 `skins[name].skinName || name`
	 * （`skinSwitch/js/modules/qhly-open-small.js:211`），于是传出去的可能是纯素材名。
	 * 若不反查，这个值会被当成皮肤名写进 `qhly_skinset.skin` 与本体存档，拼出的图必然 404。
	 *
	 * @param {string} charName 干员id
	 * @param {string} assetName 素材目录名（不带扩展名）
	 * @returns {string | undefined} 对应的动皮名（皮肤名）；对不上时返回 undefined
	 */
	getSkinNameByAssetName(charName, assetName) {
		if (!charName || !assetName) return;
		const skins = (dycSave.assets || {})[charName];
		if (!skins) return;
		for (const skinName in skins) {
			if (skins[skinName]?.name === assetName) return skinName;
		}
		return;
	}

	/**
	 * 该动皮是否**必须**有对应静皮：只有此时才可以按「静皮名 = 皮肤名」交给千幻。
	 * @param {string} charName
	 * @param {string} skinName
	 * @returns {boolean}
	 */
	hasStaticSkin(charName, skinName) {
		if (skinName === CLASSIC_SKIN_NAME) return true;
		return this.getStaticSkinFileName(charName, skinName) !== undefined;
	}

	/**
	 * 交给千幻作为「额外皮肤」的列表：**动皮对应的那张静皮**，且每张静皮只给一次。
	 *
	 * 为什么必须由本扩展提供：
	 * - 千幻按「皮肤名 + 扩展名」自己拼路径（`skin.standard + 武将id + "/" + 皮肤名 + ext`），
	 *   而本扩展的静皮在 `illustration/skin/{id}/` 下、且文件名常常不是皮肤名（`夏卉 FA075.png`），
	 *   千幻自己扫不到，于是动皮在千幻里**没有图**；
	 * - 千幻会在「有动皮、但没有同名静皮」时自己补一张 `皮肤名 + '.jpg'`（`qhly_getSkinModels`），
	 *   而本扩展的静皮是 png ⇒ 同一张皮肤出现「png + jpg」两个卡片。
	 *
	 * ⚠️ `skinName` 必须是**动皮名**（`夏卉`），不是文件名：千幻按名字判断「有没有静皮」，
	 * 名字对不上它就还会补一张 jpg（于是又变成两张）。文件本身可以由千幻的 `ext` 参数换成真实扩展名，
	 * 取不到再由 `qianhuan.js` 的 `getSkinExt` 兜底（`夏卉` → `夏卉 FA075.png`）。
	 * @returns {{ name: string, skinName: string }[]}
	 */
	getDynamicSkinEntries() {
		const assets = dycSave.assets || {};
		const list = [];
		for (const charName in assets) {
			if (window.whichWaySave?.hasChar?.(charName) !== true) continue;
			const added = new Set();
			for (const skinName in assets[charName]) {
				//与具体形态无关：`时遗` / `时遗2` 共用同一张静皮
				if (!this.isStandaloneDynamicSkin(charName, skinName)) continue;
				const staticName = this.getStaticSkinName(charName, skinName);
				if (!staticName || added.has(staticName)) continue;
				added.add(staticName);
				list.push({ name: charName, skinName: staticName });
			}
		}
		return list;
	}

	async updateDyc(name, target, action = "default") {
		if (!spineWorker.needEnable()) return;
		//双将模式禁用动皮：avatarBackground 的 ensureDynamicSkin 也会走到这里，必须在这里统一拦截
		if (whichWaySkin.isDoubleCharacterMode?.()) return;

		let skin = window.whichWaySave.skinConfig[name] || "经典形象.1145141919810";
		let skinName = whichWayFile.removeExt(skin);
		return this.updateDycBySkin(name, skinName, target, action, false);
	}

	/**
	 * 按显式皮肤名更新动皮。
	 *
	 * `force` 为 true 时忽略全局动皮开关与单皮肤禁用：只给「武将卡立绘调整」面板强制预览动皮用，
	 * 普通游戏内渲染仍由 `updateDyc` 走原有门控。
	 */
	async updateDycBySkin(name, skinName, target, action = "default", force = false) {
		let dynamicName = `${name}_${skinName}`;

		let cache = spineWorker.spineCache;

		//当前 target 对应的宿主与槽位（与 `loadDyc` 写缓存时同一套口径）
		const host = resolveHost(target, null);
		const slot = slotIdOf(host) ?? slotIdOf(target);

		//停止并移除 target 上**其它皮肤**的动皮
		//
		//⚠️ 这里必须只处理「真正的 spine 实例」，不能把 `info` 的每个键都当实例：
		//`info` 里除了 `default` / `gongji` / `chuchang` 等 action 键，还有 `from`（宿主 Player 或元素）
		//与 `host`（宿主元素）。旧写法直接 `for (let action in info) { let player = info[action]; ... }`，
		//遍历到 `from` 时 `player` 是个 Player 对象、没有 `.parent` ⇒ `player.parent.style.display`
		//抛 TypeError，`updateDyc` 是 async，异常变成未捕获的 rejection，**后面的换肤逻辑全部不执行** ——
		//表现就是「换了皮肤，动皮还在」。顺带清了残留容器，避免 `display:none` 被别处重置后复现。
		cache.forEach((obj, cacheKey) => {
			//当前皮肤自己的动皮不能删：下面还要复用它（`cache.has(dynamicName)` 那条快路径）
			if (cacheKey === dynamicName) return;
			for (let key in obj) {
				let info = obj[key];
				if (!info || typeof info !== "object") continue;
				//按宿主的身份比对，而不是 `info.from === target`：
				//Player 与「元素」两种 target 指向同一个头像时，`from` 里存的可能是另一种形态。
				if ((info.host || info.from) !== (host ?? target)) continue;
				for (let action in info) {
					if (action === "from" || action === "host") continue;
					let instance = info[action];
					if (!instance || instance instanceof HTMLElement) continue;
					//已经销毁过的跳过（`dispose` 里会把自己从 cache 摘掉，遍历中可能撞到）
					if (instance.disposed) continue;
					try {
						spineWorker.dispose(instance);
					} catch (error) {
						console.error("[WhichWay] 停用旧动皮失败", error);
					}
				}
			}
		});

		//关闭动皮 / 被千幻切成静皮：**整桶拆掉**，不只是当前 target 这一份。
		//「这个角色这张皮肤关掉了」是全局语义，任何一处（玩家头像、武将卡面…）都不该还在动。
		//⚠️ 这里不能只 `return`：上面的清理循环按 `cacheKey === dynamicName` 跳过了同名桶
		//（那是给下面的快路径复用留的），早退会把同名槽位里已经挂出去的实例全部漏掉 ——
		//表现正是「武将卡里关了动皮，场上头像还在动」。
		if (!force && (this.banSkin?.[name]?.[skinName] === true || dynamicDisabledProbe?.(name, skinName) === true)) {
			spineWorker.disposeDyc(dynamicName);
			return;
		}

		//快路径：这张动皮已经加载过 ⇒ 复用，把它从 `display:none` 里放回来
		//⚠️ 必须判 `disposed` 与 `parent` 是否还在：`dispose()` 会 `container.remove()`，
		//之后 `instance.parent` 可能是 `null`，直接 `.parent.style.display` 会抛错，
		//而 `updateDyc` 是 async —— 一抛就整条换肤链路中断（又是「换了皮肤没反应」）。
		if (cache.has(dynamicName)) {
			const instance = slot ? cache.get(dynamicName)?.[slot]?.[action] : undefined;
			if (instance && !instance.disposed && instance.parent) {
				instance.parent.style.display = "";
				return;
			}
			//缓存里的实例已失效（被 dispose 过）⇒ 把这条缓存清掉，走下面的重新加载
			if (slot && cache.get(dynamicName)) delete cache.get(dynamicName)[slot];
			if (cache.get(dynamicName) && Object.keys(cache.get(dynamicName)).length === 0) cache.delete(dynamicName);
		}

		if (skinName) {
			if (spineWorker.getSkinData(name, skinName)) {
				spineWorker.loadDyc(name, skinName, target, undefined, force);
			}
		}
	}

	/**
	 * 找出某个目标当前正挂着的**活着的**动皮实例。
	 *
	 * `dycSJZX` 会同时挂在 Player 与宿主元素上（`loadDyc` 两条路径合一），而不同调用方手上
	 * 拿到的可能是 Player、头像元素，甚至就是实例本身；`dispose()` 会把两处标记摘掉，
	 * 所以「有标记且没 disposed」就是「正在播」。
	 *
	 * @param {any} target Player / 头像元素 / spine 实例
	 * @returns {any|undefined}
	 */
	resolveDycPlayer(target) {
		if (!target || typeof target !== "object") return;
		//实例本身就递进来了
		if (target.dom && target.skeleton) return target.disposed ? undefined : target;
		//Player 或元素：实例挂在它自己、或它的两个头像元素上
		for (const owner of [target, target.node?.avatar, target.node?.avatar2]) {
			const dyc = owner?.dycSJZX;
			if (dyc && !dyc.disposed) return dyc;
		}
		return undefined;
	}

	draggingDyc(target) {
		if (!spineWorker.needEnable()) return;

		if (!whichWayUtil.config("enableWhichWayDynamicSkin")) {
			whichWayToast.showToast("请先开启动态皮肤功能");
			return;
		}

		//动皮优先：无论调用方传的是 Player、头像元素还是实例，都解析成当前正在播的那一份
		const player = this.resolveDycPlayer(target);
		if (!player) {
			whichWayToast.showToast("当前没有正在播放的动皮（该干员/皮肤没有动皮，或还没加载完）", 3000);
			return;
		}

		//重复点按不再叠第二套按钮与监听：同一份只提示，换了一份先把上一份收干净
		if (spineWorker.dragSession && !spineWorker.dragSession.player.disposed) {
			if (spineWorker.dragSession.player === player) {
				whichWayToast.showToast("动皮拖拽已经在运行（左上角「关闭拖拽」可退出）", 2500);
				return;
			}
			spineWorker.stopDraggingDyc(spineWorker.dragSession.player);
		}

		whichWayToast.showToast("已开启动皮拖拽");

		//文本复制
		const copyBtn = document.createElement("button");
		copyBtn.id = "copySketeonPostionBtnSJZX";
		copyBtn.textContent = "复制信息";

		document.body.appendChild(copyBtn);

		copyBtn.addEventListener("click", () => {
			let context = [];
			const position = dycSave?.skeletonPostion;
			//x / y 与 setSkeletonPosition 的公式一致：x = 容器宽 * x[1] + x[0]
			if (position?.x) context.push(`x:[${position.x[0] ?? 0},${position.x[1].toFixed(2)}],`);
			if (position?.y) context.push(`y:[${position.y[0] ?? 0},${position.y[1].toFixed(2)}],`);
			if (position?.scale !== undefined) context.push(`scale:${position.scale.toFixed(2)},`);
			if (context.length > 0) {
				navigator.clipboard
					.writeText(context.join("\n"))
					.then(() => {
						whichWayToast.showToast("复制成功", 1500, "bottomRight", "skeletonPositionCopySJZX");
					})
					.catch(err => {
						console.error("复制失败: ", err);
					});
			} else whichWayToast.showToast("没有可复制的信息!", 1500);
		});

		//关闭拖拽
		const btn = document.createElement("button");
		btn.id = "toggleDragBtnSJZX";
		btn.textContent = "关闭拖拽";

		document.body.appendChild(btn);

		// 按钮点击事件
		btn.addEventListener("click", () => {
			btn.remove();
			copyBtn.remove();
			spineWorker.stopDraggingDyc(player);
		});

		/** @type {HTMLElement} **/
		const parent = player.parent;
		parent.style.pointerEvents = "all";
		parent.style.cursor = "move";

		const skeleton = player.skeleton;
		const domElement = player.dom;

		let isDragging = false;
		let lastX = 0,
			lastY = 0;

		const minScale = 0.001;
		const maxScale = 10;
		const scaleStep = 0.01;

		let lastLogTime = 0;
		const logInterval = 200;

		/**
		 * 屏幕位移 → 骨骼坐标：1 CSS 像素位移 = 1 骨骼单位。
		 * 相机 `zoom` 与相机视口宽的乘积 = 容器宽（见 enableSupersampling），所以两者是 1:1。
		 * 注意不能用 `canvas.width / rect.width`：那是「缓冲 / 显示」比例（= 超采样系数），
		 * 会把拖拽幅度放大 density 倍。
		 */
		const toSkeletonDelta = (dx, dy) => [dx, dy];

		/**
		 * 把当前骨骼状态换算成动皮配置里的参数，与 `setSkeletonPosition` 的公式严格互逆：
		 *   x = 宽 * x[1] + x[0]                ⇒ x[1] = skeleton.x / 宽，x[0] = 0
		 *   scaleX = scale * (宽 / 120)          ⇒ scale = skeleton.scaleX / (宽 / 120)
		 * 尺寸取与运行时同一个来源（getDycFitSize），所以拖出来的参数就是实际生效的参数
		 * （骨骼坐标就在容器尺寸空间里，与画布缓冲无关，不需要按缓冲比例换算）。
		 */
		const saveParams = () => {
			const [width, height] = spineWorker.getDycFitSize(parent);
			//骨骼一旦被污染成 NaN，就别把坏值写进配置（finite 兜底）
			const finite = (value, fallback = 0) => (Number.isFinite(value) ? value : fallback);
			if (!dycSave.skeletonPostion) dycSave.skeletonPostion = {};
			const position = dycSave.skeletonPostion;
			position.x = [0, width ? finite(skeleton.x / width) : 0];
			position.y = [0, height ? finite(skeleton.y / height) : 0];
			position.scale = width ? finite(skeleton.scaleX / (width / 120), 1) : finite(skeleton.scaleX, 1);
			return position;
		};

		const onMouseDown = e => {
			isDragging = true;
			lastX = e.clientX;
			lastY = e.clientY;
		};

		const onMouseMove = e => {
			if (!isDragging) return;

			const [dx, dy] = toSkeletonDelta(e.clientX - lastX, e.clientY - lastY);
			skeleton.x += dx;
			skeleton.y += dy;

			lastX = e.clientX;
			lastY = e.clientY;

			const now = Date.now();
			if (now - lastLogTime > logInterval) {
				const position = saveParams();
				whichWayToast.showToast(
					`骨骼位置: x=[${position.x[0]},${position.x[1].toFixed(2)}], y=[${position.y[0]},${position.y[1].toFixed(2)}]`,
					true,
					"topLeft",
					"dragging_xAndy"
				);
				lastLogTime = now;
			}
		};

		const onMouseUp = () => {
			isDragging = false;
		};

		const onWheel = e => {
			e.preventDefault();

			const delta = e.deltaY;
			let newScale = skeleton.scaleX;

			if (delta < 0) {
				newScale += scaleStep;
			} else {
				newScale -= scaleStep;
			}

			newScale = Math.max(minScale, Math.min(maxScale, newScale));

			skeleton.scaleX = skeleton.scaleY = newScale;

			const position = saveParams();
			whichWayToast.showToast(`当前骨骼缩放: scale=${position.scale.toFixed(2)}`, true, "topLeft", "dragging_scale");
		};

		//拖拽期间吃掉点击：引擎的「点开玩家菜单」绑在 `.player` 上，不拦的话调完位置一松手就弹菜单
		const onClickCapture = event => {
			event.stopPropagation();
			event.preventDefault();
		};
		parent.addEventListener("click", onClickCapture, true);

		spineWorker.eventListenersMap.set(domElement, { onMouseDown, onMouseMove, onMouseUp, onWheel, onClickCapture });
		spineWorker.dragSession = { player: player, parent: parent, domElement: domElement };

		domElement.addEventListener("mousedown", onMouseDown);
		document.addEventListener("mousemove", onMouseMove);
		document.addEventListener("mouseup", onMouseUp);
		domElement.addEventListener("wheel", onWheel, { passive: false }); // 注意：passive: false 才能调用 preventDefault
	}

	stopDraggingDyc(player) {
		if (!player) return;
		const parent = player.parent;
		if (parent) {
			//CSS 里 `.sjzxDycWrapper` 本来就是 `pointer-events: none`：写回 "" 才回到 CSS 口径，
			//不要写 "none"（那是内联覆盖，之后改 CSS 就不生效了）
			parent.style.pointerEvents = "";
			parent.style.cursor = "";
		}

		const domElement = player.dom;

		const listeners = domElement ? spineWorker.eventListenersMap.get(domElement) : undefined;
		if (listeners) {
			const { onMouseDown, onMouseMove, onMouseUp, onWheel, onClickCapture } = listeners;

			domElement.removeEventListener("mousedown", onMouseDown);
			document.removeEventListener("mousemove", onMouseMove);
			document.removeEventListener("mouseup", onMouseUp);
			domElement.removeEventListener("wheel", onWheel);
			if (onClickCapture && parent) parent.removeEventListener("click", onClickCapture, true);
		}

		if (domElement) spineWorker.eventListenersMap.delete(domElement);
		if (spineWorker.dragSession?.player === player) spineWorker.dragSession = null;

		//浮动按钮也在这里统一收：换肤/关动皮会从 dispose() 走到这里，不能只靠按钮自己的 click 去删
		//（否则拖拽中途换一次皮肤，左上角那两个按钮就永远留在画面上，再点一次还会叠第二对）
		for (const id of ["copySketeonPostionBtnSJZX", "toggleDragBtnSJZX"]) document.getElementById(id)?.remove();

		//只撤本功能自己那两条 HUD：`dragging_` 前缀是两边共用的（皮肤拖拽用 `dragging_portrait_*`），
		//按前缀整片删会顺手把对方正在显示的读数（含「已跳过动皮」提示）一起撤掉
		whichWayToast.removeToastById("dragging_xAndy");
		whichWayToast.removeToastById("dragging_scale");
	}

	/**
	 * 判断是否需要启用驶舰之向的动皮
	 * @returns {Boolean}
	 */
	needEnable() {
		let mode = whichWayUtil.config("WhichWayDynamicSkinSwitch") || "sjzx";
		switch (mode) {
			case "sjzx":
				return whichWayUtil.config("enableWhichWayDynamicSkin") || whichWayUtil.config("enableWhichWayDynamicSkin") === undefined;
			case "piqie": {
				let lack = [];
				if (!lib.extensionPack["皮肤切换"]) lack.push("皮肤切换");
				if (!lib.extensionPack["千幻聆音"]) lack.push("千幻聆音");
				if (!lib.extensionPack["十周年UI"]) lack.push("十周年UI");
				return lack.length === 0;
			}
		}
		return false;
	}
}

export const spineWorker = new SpineWorker();

onSetDev({
	name: "whichWaySpineWorker_dev",
	fn() {
		//@ts-ignore
		window.spineWorker = spineWorker;
	},
});

window.whichWay.register("spineWorker", spineWorker);

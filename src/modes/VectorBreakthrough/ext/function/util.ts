import { lib, ui, _status } from "noname";
import { whichWayToast } from "../../../../toast/index.js";

/**
 * 矢量突破的工具函数（旧版 `ext/function/util.js` 移植）。
 *
 * 旧版通过已移除的旧扩展工具对象判断扩展是否开启、是否下雪；本次移植：
 * - `enabledSJZX()` 恒为 true（本扩展已加载，不存在“扩展未开启”的旧分支）；
 * - 旧版下雪特效由 `createSnow()` 的轻量 canvas 下雪替代。
 */
class UtilRosetta {
	/**
	 * 获取帮助文档（txt），以浮层形式显示。
	 *
	 * @param name 模式名称（帮助文件名，如 `vbt` → `help/vbt.txt`）
	 */
	getHelpDoc(name: string): false | void {
		if (_status.RosettaHelp) return false;
		_status.RosettaHelp = true;
		const oReq = new XMLHttpRequest();

		oReq.addEventListener("load", function () {
			const layer = ui.create.div(ui.window, ".updateContentRosetta");
			ui.create.div(layer, ".updateContentCloseRosetta", () => {
				delete _status.RosettaHelp;
				layer.remove();
			});
			ui.create.div(layer, {
				width: "100%",
				height: "100%",
				innerHTML: '<pre style="color:rgb(255, 174, 185); font-size:25px; line-height:20px; text-shadow: 0 0 2px black;white-space: pre-wrap;">' + this.responseText + "</pre>",
			});
		});

		oReq.addEventListener("error", err => {
			delete _status.RosettaHelp;
			console.error("获取玩法帮助失败", err);
			whichWayToast.showToast("获取玩法帮助失败");
		});

		oReq.open("GET", lib.assetURL + "extension/WhichWay/mode/VectorBreakthrough/help/" + name + ".txt");
		oReq.send();
		return;
	}

	/**
	 * 设置菜单样式：把菜单 / 系统栏 / 弹窗层提到启动页之上。
	 *
	 * @param noSystem 为 true 时不提升系统栏
	 */
	setMenuStyle(noSystem?: boolean): void {
		if (!noSystem) ui.system.classList.add("RosettaZIndex");
		ui.menuContainer.classList.add("RosettaZIndex");

		const popupContainer = document.querySelector(".popup-container");
		popupContainer?.classList.add("RosettaZIndex");
	}

	/**
	 * 是否加载了驶舰之向。
	 *
	 * 旧版读取旧扩展名下的 enable 配置；现版本代码本身就在本扩展内运行，
	 * 恒为 true（保留该方法是为了让旧调用点的语义不变）。
	 *
	 * @returns 恒为 true
	 */
	enabledSJZX(): boolean {
		return true;
	}

	/**
	 * 从 CSS `url(...)` 中抽取图片名（不含扩展名）。
	 *
	 * @param urlString 图片 url
	 * @returns 图片名；解析失败返回 null
	 */
	extractFilename(urlString: string): string | null {
		const match = urlString.match(/url\(["']?(.*?)["']?\)/);
		if (!match) return null;

		const fullPath = match[1];
		const filename = fullPath.match(/\/([^\/]+)\.jpg/);
		return filename ? filename[1] : null;
	}

	/**
	 * 适配十周年UI：修正动画 canvas 丢失后的重建逻辑。
	 */
	adaptationDecadeUI(): void {
		const decadeUI = (window as any).decadeUI;
		if (typeof decadeUI === "undefined") return;
		decadeUI.animate.check = function (this: any) {
			if (!ui.arena) return false;
			if (this.updates == undefined) this.updates = [];
			//还需要检查下 canvas 这个玩意是不是已经坠机了
			if (this.canvas == undefined || !document.getElementById("decadeUI-canvas-arena")) {
				this.canvas = ui.arena.appendChild(document.createElement("canvas"));
				this.canvas.id = "decadeUI-canvas-arena";
			}
			return true;
		};
	}
}

export const utilRosetta = new UtilRosetta();

/**
 * 轻量下雪特效（替代旧版启动页的下雪调用）。
 *
 * 旧实现来自已移除的旧扩展工具对象，这里用一张覆盖父容器的 canvas 重画等量雪花：
 * 只在启动页显示，父容器被移除后自动停帧（下一帧检测不到 canvas 即清理 resize 监听）。
 *
 * @param target 雪花层要覆盖的容器（旧版是 `.BG-Rosetta`）
 * @param num 雪花数量
 */
export function createSnow(target: HTMLElement, num = 200): void {
	const canvas = document.createElement("canvas");
	canvas.className = "vbtSnowCanvas";
	Object.assign(canvas.style, {
		position: "absolute",
		left: "0",
		top: "0",
		width: "100%",
		height: "100%",
		pointerEvents: "none",
		zIndex: "21",
	});
	target.appendChild(canvas);
	const ctx = canvas.getContext("2d");
	if (!ctx) return;

	const count = Math.max(0, Math.floor(num));
	const flakes = Array.from({ length: count }, () => ({
		x: Math.random(),
		y: Math.random(),
		r: 1 + Math.random() * 2,
		speed: 0.0005 + Math.random() * 0.0015,
		drift: (Math.random() - 0.5) * 0.0005,
	}));

	let width = 0;
	let height = 0;
	const resize = () => {
		width = canvas.clientWidth;
		height = canvas.clientHeight;
		canvas.width = width;
		canvas.height = height;
	};
	resize();
	window.addEventListener("resize", resize);

	const frame = () => {
		if (!canvas.isConnected) {
			window.removeEventListener("resize", resize);
			return;
		}
		if (!width || !height) resize();
		ctx.clearRect(0, 0, width, height);
		ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
		for (const flake of flakes) {
			flake.y += flake.speed;
			flake.x += flake.drift;
			if (flake.y > 1) flake.y = -0.02;
			if (flake.x > 1) flake.x = 0;
			if (flake.x < 0) flake.x = 1;
			ctx.beginPath();
			ctx.arc(flake.x * width, flake.y * height, flake.r, 0, Math.PI * 2);
			ctx.fill();
		}
		requestAnimationFrame(frame);
	};
	requestAnimationFrame(frame);
}

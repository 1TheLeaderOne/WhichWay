import { game, ui } from "noname";
import { whichWayUtil } from "../../../../utill.js";

/**
 * 矢量突破启动页的 UI 工具（旧版 `ext/function/ui.js` 移植）。
 *
 * 旧文件命名空间是 `UIRosetta`；类名、CSS 类名都保持原样，样式表仍由
 * `src/modes/VectorBreakthrough/index.ts` 里的 `lib.init.css` 注入（`mode/VectorBreakthrough/css`）。
 */
/** 延迟加载：元素 → 原始 background-image（避免 2600 张立绘同时请求） */
const deferredImageSource = new WeakMap<HTMLElement, string>();

/** 延迟加载共用的 IntersectionObserver（懒创建） */
let deferredImageObserver: IntersectionObserver | null = null;

export class UIRosetta {
	/**
	 * 获取启动页根节点（`.BG-Rosetta`）。
	 *
	 * @returns 启动页根节点；启动页未创建时为 null
	 */
	static getUI(): HTMLElement | null {
		return document.querySelector(".BG-Rosetta") as HTMLElement | null;
	}

	/**
	 * 创建启动页左上角的「返回 / 主页」系统按钮。
	 *
	 * @param target 按钮要添加到的目标元素
	 */
	static createSystem(target: HTMLElement): void {
		const systemContainer = ui.create.div(".RosettaSystem", target);
		const back = ui.create.div(".button-Rosetta", systemContainer);
		back.classList.add("imgBack");
		const home = ui.create.div(".button-Rosetta", systemContainer);
		home.classList.add("imgHome");

		back.onclick = () => {
			// game.saveConfig("mode",undefined);
			game.reload();
		};
		home.onclick = () => {
			if (!ui.menuContainer.classList.contains("RosettaZIndex")) {
				ui.menuContainer.classList.add("RosettaZIndex");
				ui.menuContainer.style.zIndex = "21";
				const popupContainer = document.querySelector(".popup-container");
				popupContainer?.classList.add("RosettaZIndex");
			}
			ui.click.configMenu();
		};
	}

	/**
	 * 限制图片大小：撑满父容器并保持裁剪。
	 *
	 * @param target 要限制的图片元素
	 * @returns 目标元素的 classList
	 */
	static limitImg(target: HTMLElement): DOMTokenList {
		target.classList.add("limitImageRosetta");
		return target.classList;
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
	static createInteractiveButton(
		className: string | HTMLElement,
		onClickCallback: (checked: boolean) => void,
		preFuc?: (checkbox: HTMLInputElement) => boolean | void,
		style?: Partial<CSSStyleDeclaration>
	): HTMLInputElement | null {
		const container = className instanceof HTMLElement ? className : document.querySelector(className);
		if (!container) {
			console.error("指定的容器未找到");
			return null;
		}

		const checkbox = document.createElement("input");
		checkbox.type = "checkbox";
		Object.assign(checkbox.style, {
			width: "25px",
			height: "25px",
			cursor: "pointer",
			...style,
		});

		if (preFuc) {
			const result = preFuc(checkbox);
			if (result === false) {
				container.appendChild(checkbox);
				return checkbox;
			}
		}

		checkbox.addEventListener("change", () => {
			if (typeof onClickCallback === "function") {
				onClickCallback(checkbox.checked);
			}
		});

		container.appendChild(checkbox);
		return checkbox;
	}

	/**
	 * 创建一个通用容器。
	 *
	 * @param extraClass 容器将添加的额外类名
	 * @param target 容器将被添加到的目标元素
	 * @returns 创建的容器元素
	 */
	static createGeneralContainer(extraClass: string | string[], target?: HTMLElement): HTMLElement {
		const container = ui.create.div(".generalContainerRosetta", target);
		const classList = Array.isArray(extraClass) ? extraClass : [extraClass];
		for (const name of classList) {
			container.classList.add(name);
		}
		return container;
	}

	/**
	 * 为指定元素添加鼠标悬停效果，默认效果是让背景变绿。
	 *
	 * @param className 要添加悬停效果的元素的选择器或元素本身
	 * @param enter 鼠标进入时的回调
	 * @param leave 鼠标离开时的回调
	 */
	static addHover(className: string | HTMLElement, enter?: (event: MouseEvent, element: HTMLElement) => void, leave?: (event: MouseEvent, element: HTMLElement) => void): void {
		const element = className instanceof HTMLElement ? className : (document.querySelector(className) as HTMLElement | null);
		if (!element) {
			console.error("指定的元素未找到");
			return;
		}

		if (!enter && leave) {
			console.warn("警告：缺少 enter 回调函数，可能存在bug");
		}
		if (enter && !leave) {
			console.warn("警告：缺少 leave 回调函数，可能存在bug");
		}

		if (!enter) {
			enter = () => {
				element.style.backgroundColor = "green";
			};
		}
		if (!leave) {
			leave = () => {
				element.style.backgroundColor = "";
			};
		}

		element.addEventListener("mouseenter", event => {
			enter(event, element);
		});
		element.addEventListener("mouseleave", event => {
			leave(event, element);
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
	static createButton(str: string, onclick: (event: MouseEvent) => void, hoverFilter?: () => boolean, target?: HTMLElement): HTMLElement {
		const button = ui.create.div(".buttonRosetta");
		const text = ui.create.div(".text", button);
		text.innerHTML = str;

		button.onclick = onclick;
		if (hoverFilter) {
			UIRosetta.addHover(button, () => {
				if (hoverFilter()) button.classList.add("hoverRosetta");
			}, () => {
				button.classList.remove("hoverRosetta");
			});
		}

		if (target) target.appendChild(button);
		return button;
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
	static deferCharacterImages(root: ParentNode | null | undefined, rootMargin = "400px"): void {
		if (!root) return;
		const cards = Array.from(root.querySelectorAll<HTMLElement>(".character"));
		if (!cards.length) return;

		let observer = deferredImageObserver;
		if (!observer) {
			observer = new IntersectionObserver(
				entries => {
					for (const entry of entries) {
						if (!entry.isIntersecting) continue;
						const element = entry.target as HTMLElement;
						const background = deferredImageSource.get(element);
						if (background) {
							element.style.backgroundImage = background;
							deferredImageSource.delete(element);
						}
						observer?.unobserve(element);
					}
				},
				{ rootMargin }
			);
			deferredImageObserver = observer;
		}

		for (const card of cards) {
			const background = card.style.backgroundImage;
			if (!background || deferredImageSource.has(card)) continue;
			deferredImageSource.set(card, background);
			card.style.backgroundImage = "";
			observer.observe(card);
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
	static updateDecadeUI(): void {
		if (!whichWayUtil.config("enable", "十周年UI")) return;
		const uiAny = ui as any;
		if (uiAny.skillControl && !ui.arena.contains(uiAny.skillControl)) ui.arena.appendChild(uiAny.skillControl);
		if (uiAny.handcardNumber && !ui.arena.contains(uiAny.handcardNumber)) ui.arena.appendChild(uiAny.handcardNumber);
		game.updateRoundNumber();
	}
}

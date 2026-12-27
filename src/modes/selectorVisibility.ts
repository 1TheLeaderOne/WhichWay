import { lib } from "noname";
import { getHiddenModeSelectorIds } from "./framework.js";

/**
 * 隐藏「大典内模式」在所有普通模式选择入口里的显示。
 *
 * 不能简单把它们从 `lib.config.all.mode` 删掉：引擎靠这份清单识别已安装的模式，
 * 而且其它按模式区分的设置/战绩列表还要继续显示它们。所以这里只处理「选择入口」：
 *  - 引擎默认启动页 `#splash > div[link="<id>"]`：link 是 DOM 属性，CSS 直接隐藏；
 *  - 开始菜单左侧模式按钮（node.mode）、暂停时弹出的快捷模式菜单（node.link）：
 *    id 挂在 JS 属性上，CSS 选不中，用 MutationObserver 在新节点加入时隐藏；
 *  - 收藏模式快捷栏（ui.favmodelist）：节点没有 id，按显示名匹配；
 *  - 驶舰之向轮播：buildLaunchPadItems 里直接过滤（见 launchPad/data.ts）。
 */

const STYLE_ID = "whichway-hide-submodes-style";
const HIDDEN_ATTR = "data-whichway-hidden-mode";
const CANDIDATE_SELECTOR = ".menubutton, .underlinenode, .new-menubutton, #splash > div[link]";

let installed = false;
let hiddenIds = new Set<string>();
let hiddenNames = new Set<string>();

function quoteId(id: string): string {
	return id.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

function injectStyle(ids: string[]): void {
	if (document.getElementById(STYLE_ID)) return;
	const rules: string[] = [];
	for (const id of ids) {
		rules.push(`#splash > div[link="${quoteId(id)}"] { display: none !important; }`);
		// 新版 Vue 菜单（备用实现）里的按钮带 mode 属性
		rules.push(`.new-menu .left.pane .new-menubutton[mode="${quoteId(id)}"] { display: none !important; }`);
	}
	const style = document.createElement("style");
	style.id = STYLE_ID;
	style.textContent = rules.join("\n");
	document.head.appendChild(style);
}

function hideElement(el: Element): void {
	const node = el as HTMLElement;
	if (node.hasAttribute(HIDDEN_ATTR)) return;
	node.setAttribute(HIDDEN_ATTR, "1");
	node.style.setProperty("display", "none", "important");
	// 快捷模式菜单按行（.newgame）每行 3 个；整行都被隐藏时把空行也藏掉
	const row = node.closest(".newgame");
	if (row) collapseEmptyRow(row);
}

function collapseEmptyRow(row: Element): void {
	const kids = Array.from(row.children);
	if (!kids.length) return;
	if (kids.every(kid => (kid as HTMLElement).style.display === "none" || kid.hasAttribute(HIDDEN_ATTR))) {
		(row as HTMLElement).style.setProperty("display", "none", "important");
	}
}

function checkElement(el: Element): void {
	const node = el as any;
	const classList: DOMTokenList | undefined = node.classList;
	if (!classList) return;
	// 开始菜单左侧：.menubutton.large（node.mode）
	if (classList.contains("menubutton") && hiddenIds.has(node.mode)) {
		hideElement(el);
		return;
	}
	// 暂停时弹出的快捷模式菜单：.newgame > .underlinenode（node.link）
	if (classList.contains("underlinenode") && hiddenIds.has(node.link) && node.closest(".newgame")) {
		hideElement(el);
		return;
	}
	// 新版 Vue 菜单（备用实现）：mode 是 DOM 属性
	if (classList.contains("new-menubutton") && hiddenIds.has(el.getAttribute("mode"))) {
		hideElement(el);
		return;
	}
	// 启动页（CSS 已覆盖，这里兜底）
	if (el.hasAttribute("link") && hiddenIds.has(el.getAttribute("link"))) {
		hideElement(el);
		return;
	}
	// 收藏模式快捷栏：菜单数据里没有 id 属性，只能按显示名比对
	if (classList.contains("menubutton") && node.closest(".favmodelist")) {
		const text = (el.textContent || "").trim();
		if (text && hiddenNames.has(text)) hideElement(el);
	}
}

function scan(root: Element): void {
	try {
		if (root.matches?.(CANDIDATE_SELECTOR)) checkElement(root);
		root.querySelectorAll?.(CANDIDATE_SELECTOR).forEach(checkElement);
	} catch (e) {
		console.warn("[WhichWay] 隐藏子模式入口时出错", e);
	}
}

/**
 * 安装模式选择入口的隐藏逻辑（幂等）。
 * 在 WhichWay 所有模式注册完成后调用。
 */
export function installModeSelectorVisibility(): void {
	if (installed) return;
	const ids = getHiddenModeSelectorIds();
	if (!ids.length) return;
	installed = true;
	hiddenIds = new Set(ids);
	hiddenNames = new Set(
		ids
			.map(id => {
				try {
					return String(lib.translate?.[id] ?? "").trim();
				} catch {
					return "";
				}
			})
			.filter(Boolean)
	);

	injectStyle(ids);
	if (document.body) scan(document.body);

	const observer = new MutationObserver(records => {
		for (const record of records) {
			for (const added of Array.from(record.addedNodes)) {
				if (added.nodeType === 1) scan(added as Element);
			}
		}
	});
	observer.observe(document.documentElement, { childList: true, subtree: true });
	console.info(`[WhichWay] 模式选择入口已隐藏子模式：${ids.join("、")}`);
}

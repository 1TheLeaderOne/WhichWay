import { createApp } from "vue";
import { whichWayFile } from "../file.js";
import { onContent, onSetDev } from "../hooks/index.js";
import { upDataContentCurrent } from "./updateContentCurrent.js";
import UpdateNotice from "./updateNotice.vue";
import { whichWayVersion } from "../version.js";

class WhichWayUpdateLog {
    async init(){
        this.updateLog = await whichWayFile.readFile("src:updateLog/updateContent.txt");

        onContent({
            name: "WhichWayUpdateLog_showUpdateNotice",
            fn: () => {
                if(whichWayVersion.extVersionChanged){
                    this.showUpdateNotice();
                }
            }
        })
    }

	currentLog = upDataContentCurrent;

    /**
     * @type {string}
     */
	updateLog;

	/**
	 * 创建更新提示的 DOM 对象
	 * @param {Object} [info] - 更新信息数据
	 * @param {Function} [onClose] - 关闭回调函数
	 * @returns {HTMLElement} 渲染好的 DOM 元素
	 */
	createUpdateNotice(info = this.currentLog,onClose = () => {}) {
		const container = document.createElement("div");
		container.className = "update-notice-wrapper";

		let closed = false;
		let app;
		const close = () => {
			if (closed) return;
			closed = true;
			try {
				app?.unmount();
			} catch (e) {
				//忽略重复卸载
			}
			if (container.parentNode) {
				container.parentNode.removeChild(container);
			}
			if (typeof onClose === "function") onClose();
		};
		app = createApp(UpdateNotice, {
			info,
			onClose: close,
		});

		app.mount(container);

		const dom = container.firstElementChild;
		//供 showUpdateNotice 的遮罩点击/外部关闭复用同一套 unmount 流程
		dom.__wwCloseNotice = close;
		return dom;
	}

	/**
	 * 快速显示更新提示（自动添加到 body）
	 * @param {Object} [info] - 更新信息数据
	 * @param {Function} [onClose] - 关闭回调
	 * @returns {Object} { dom, close } - DOM 元素和关闭方法
	 */
	showUpdateNotice(info = this.currentLog, onClose = () => {}) {
		const overlay = document.createElement("div");
        overlay.classList.add("whichWayUpdateNoticeOverlay");
		overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
			transition: opacity 0.3s;
		`;

		let dissolved = false;
		const dissolve = () => {
			if (dissolved) return;
			dissolved = true;
			overlay.style.opacity = "0";
			setTimeout(() => {
				if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
			}, 300);
		};

		const dom = this.createUpdateNotice(info, () => {
			dissolve();
			if (typeof onClose === "function") onClose();
		});
		overlay.appendChild(dom);
		document.body.appendChild(overlay);

		const close = () => {
			const handle = dom.__wwCloseNotice;
			if (typeof handle === "function") handle();
			else dissolve();
		};

		overlay.addEventListener("click", e => {
			if (e.target === overlay) close();
		});

		return { dom, close, overlay };
	}
}

export const whichWayUpdateLog = new WhichWayUpdateLog();

await whichWayUpdateLog.init();

onSetDev({
	name: "WhichWayUpdateLog_setDev",
	fn: () => {
		//@ts-ignore
		window.whichWayUpdateLog = whichWayUpdateLog;
	},
});

window.whichWay.register("updateLog", whichWayUpdateLog);

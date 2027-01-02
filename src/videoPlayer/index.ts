import { whichWayFile } from "../file";
import { onSetDev } from "../hooks";
import { ui } from "noname";

declare type VideoPlayerOption = {
	container?: HTMLElement;
	/** 只支持webm格式,不需要后缀,并且默认在video下 */
	src: string;
	/** 自动播放,默认为true */
	autoplay?: boolean;
	loop?: boolean;
	muted?: boolean;
	fit?: "contain" | "cover";
	width?: string;
	height?: string;
	autoremove?: boolean;
	onEnded?: () => Promise<void>;	
}

export class VideoPlayer {
	private config: Required<VideoPlayerOption>;

	private viedo: HTMLVideoElement;

	/** 收尾只允许执行一次，避免 error / abort / play rejection 重复触发 onEnded */
	private finished = false;

	constructor(options:VideoPlayerOption){
		this.config = {
			container: options.container || ui.create.div(".whichWay-auto-video-player",document.body),
			src: options.src,
			autoplay: options.autoplay ?? true,
			loop: options.loop ?? false,
			muted: options.muted ?? false,
			fit: options.fit ?? "cover",
			autoremove: options.autoremove ?? true,
			width: options.width ?? "100%",
			height: options.height ?? "100%",
			onEnded: options.onEnded || (() => Promise.resolve())
		}

		this.init();
	}

	/**
	 * 正常结束或加载/播放失败时统一收尾。
	 *
	 * 调用方经常用 onEnded 恢复对局（例如先 game.pause2 再等视频结束 game.resume2），
	 * 所以无论 ended 还是 error / abort / play() rejection 都必须执行一次，且不能重复执行。
	 */
	private async finish(): Promise<void> {
		if (this.finished) return;
		this.finished = true;
		try {
			await this.config.onEnded();
		} catch (e) {
			console.error("[WhichWayVideoPlayer] onEnded 回调执行失败", e);
		} finally {
			if (this.config.autoremove) {
				try {
					this.viedo.remove();
					if (this.config.container.classList.contains("whichWay-auto-video-player")) {
						this.config.container.remove();
					}
				} catch (e) {
					console.warn("[WhichWayVideoPlayer] 清理视频容器失败", e);
				}
			}
		}
	}

	private init(){
		this.viedo = document.createElement("video");
		this.viedo.src = whichWayFile.compilePath(`video:${whichWayFile.removeExt(this.config.src)}.webm`);
		this.viedo.autoplay = this.config.autoplay;
		this.viedo.loop = this.config.loop;
		this.viedo.muted = this.config.muted;

		this.viedo.style.objectFit = this.config.fit;
		this.viedo.style.width = this.config.width;
		this.viedo.style.height = this.config.height;

		this.config.container.appendChild(this.viedo);

		const finish = () => void this.finish();
		this.viedo.addEventListener("ended", finish, { once: true });
		//资源缺失、解码失败、加载中断等都不能让对局停在暂停状态
		this.viedo.addEventListener("error", finish, { once: true });
		this.viedo.addEventListener("abort", finish, { once: true });

		if (this.config.autoplay) {
			try {
				const playResult = this.viedo.play();
				if (playResult && typeof playResult.catch === "function") {
					playResult.catch(() => finish());
				}
			} catch (e) {
				finish();
			}
		}
	}
}

onSetDev({
	name: "WhichWayVideoPlayer_dev",
	fn() {
		if (typeof window !== "undefined") {
			(window as any).VideoPlayer = VideoPlayer;
		}
	},
});

window.whichWay.register("VideoPlayer", VideoPlayer);

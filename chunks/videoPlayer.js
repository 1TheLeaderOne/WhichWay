import { whichWayFile as t } from "./file.js";
import { onSetDev as h } from "./hooks.js";
import { ui as n } from "noname";
class o {
  config;
  viedo;
  /** 收尾只允许执行一次，避免 error / abort / play rejection 重复触发 onEnded */
  finished = !1;
  constructor(i) {
    this.config = {
      container: i.container || n.create.div(".whichWay-auto-video-player", document.body),
      src: i.src,
      autoplay: i.autoplay ?? !0,
      loop: i.loop ?? !1,
      muted: i.muted ?? !1,
      fit: i.fit ?? "cover",
      autoremove: i.autoremove ?? !0,
      width: i.width ?? "100%",
      height: i.height ?? "100%",
      onEnded: i.onEnded || (() => Promise.resolve())
    }, this.init();
  }
  /**
   * 正常结束或加载/播放失败时统一收尾。
   *
   * 调用方经常用 onEnded 恢复对局（例如先 game.pause2 再等视频结束 game.resume2），
   * 所以无论 ended 还是 error / abort / play() rejection 都必须执行一次，且不能重复执行。
   */
  async finish() {
    if (!this.finished) {
      this.finished = !0;
      try {
        await this.config.onEnded();
      } catch (i) {
        console.error("[WhichWayVideoPlayer] onEnded 回调执行失败", i);
      } finally {
        if (this.config.autoremove)
          try {
            this.viedo.remove(), this.config.container.classList.contains("whichWay-auto-video-player") && this.config.container.remove();
          } catch (i) {
            console.warn("[WhichWayVideoPlayer] 清理视频容器失败", i);
          }
      }
    }
  }
  init() {
    this.viedo = document.createElement("video"), this.viedo.src = t.compilePath(`video:${t.removeExt(this.config.src)}.webm`), this.viedo.autoplay = this.config.autoplay, this.viedo.loop = this.config.loop, this.viedo.muted = this.config.muted, this.viedo.style.objectFit = this.config.fit, this.viedo.style.width = this.config.width, this.viedo.style.height = this.config.height, this.config.container.appendChild(this.viedo);
    const i = () => {
      this.finish();
    };
    if (this.viedo.addEventListener("ended", i, { once: !0 }), this.viedo.addEventListener("error", i, { once: !0 }), this.viedo.addEventListener("abort", i, { once: !0 }), this.config.autoplay)
      try {
        const e = this.viedo.play();
        e && typeof e.catch == "function" && e.catch(() => i());
      } catch {
        i();
      }
  }
}
h({
  name: "WhichWayVideoPlayer_dev",
  fn() {
    typeof window < "u" && (window.VideoPlayer = o);
  }
});
window.whichWay.register("VideoPlayer", o);
export {
  o as VideoPlayer
};

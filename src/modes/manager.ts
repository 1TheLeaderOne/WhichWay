import { whichWayUtil } from "../utill.js";
import { WHICHWAY_MODE_METAS, type WhichWayModeMeta } from "./framework.js";

/**
 * 模式管理器（旧版 `mode/utill/modeManager.ts` 的等价物）。
 *
 * 旧版用它统一拿「模式信息表」与「上次/当前模式」，泰拉大典界面读的就是这两个东西；
 * 现在模式清单以 `WHICHWAY_MODE_METAS` 为唯一来源，这里只做只读视图 + 记录上次选择。
 *
 * 记录写进扩展配置（`extension_WhichWay_lastMode` / `extension_WhichWay_currentMode`），
 * 与旧版的 `whitherHelm.saveConfig` 语义一致：换局/重启后回到上次玩的模式。
 */
class ModeManager {
	/** 模式信息表：id → 元信息（名称 / 描述 / 封面） */
	get modeInfo(): Record<string, WhichWayModeMeta> {
		const result: Record<string, WhichWayModeMeta> = {};
		for (const meta of WHICHWAY_MODE_METAS) result[meta.id] = meta;
		return result;
	}

	/** 模式 id 列表（顺序即展示顺序） */
	getModeList(): string[] {
		return WHICHWAY_MODE_METAS.map(meta => meta.id);
	}

	/** 取某个模式的元信息 */
	getModeMeta(id: string): WhichWayModeMeta | undefined {
		return this.modeInfo[id];
	}

	/** 上一次选择的模式 */
	get lastMode(): string | undefined {
		const value = whichWayUtil.config("lastMode");
		return typeof value === "string" && value ? value : undefined;
	}
	set lastMode(value: string | undefined) {
		whichWayUtil.saveConfig("lastMode", value);
	}

	/** 当前模式（没有记录时回落到上次） */
	get currentMode(): string | undefined {
		const value = whichWayUtil.config("currentMode");
		if (typeof value === "string" && value) return value;
		return this.lastMode;
	}
	set currentMode(value: string | undefined) {
		whichWayUtil.saveConfig("currentMode", value);
	}
}

export const modeManager = new ModeManager();

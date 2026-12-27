/**
 * packs/base/achievement.ts —— 与具体干员无关的成就（胜场类）
 *
 * 对象存储：key 为成就 id，value 为其余字段；加载时若 value 中没有 id 则用 key 补上 id。
 * 由 WhichWayCharacterPack.init()（packs/base/index.ts）批量调用 addAchievement 注册。
 */
import type { AchievementInput } from "../../achievement/registry.ts";
import { identityRecordCount } from "../../achievement/settlement.ts";

/** value 形态：允许自带 id，没有时由 key 回填 */
export type StoredAchievement = Omit<AchievementInput, "id"> & { id?: string };

/** 与具体干员无关的成就（key = 成就 id） */
export const achievements: Record<string, StoredAchievement> = {
	lose120mrfz: {
		name: "千锤百炼的棋手",
		image: "ext:WhichWay/image/gloryroad/lose120_mrfz.png",
		condition: "在身份局以任意身份累计失败120场",
		char: false,
		order: 3,
		check(result: any) {
			return identityRecordCount("lose") >= 120;
		},
	},
	win100mrfz: {
		name: "百日的思索与决策",
		image: "ext:WhichWay/image/gloryroad/win100_mrfz.png",
		condition: "在身份局以任意身份累计获得100场胜利",
		char: false,
		order: 4,
		check(result: any) {
			return identityRecordCount("win") >= 100;
		},
	},
};

export default achievements;

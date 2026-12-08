import { lib } from "noname";

/**
 * 旧版 `hurdles.js` 的 1:1 移植（未被 main/function 引用，保留导出以保持旧模块形状）。
 *
 * 旧代码在模块顶层直接展开 `lib.characterSort.yijiang.yijiang_2022`；
 * 现版本一将成名 2022~2024 的排序表在 `newjiang` 包下（`yijiang` 包只到 2017 年），
 * 因此这里改走 `newjiang`，并对缺失的子表做空数组兜底，避免模块求值期抛错。
 */

/**
 * 读取某个武将包下的排序子表。
 *
 * @param pack 武将包名（`lib.characterSort` 的键）
 * @param sub 子表名
 * @returns 子表内的武将 id 数组；表不存在时返回空数组
 */
function sortKeys(pack: string, sub: string): string[] {
	const list = (lib.characterSort as Record<string, any>)[pack]?.[sub];
	return Array.isArray(list) ? [...list] : [];
}

const normal = [
	[...Object.keys(lib.characterPack.standard ?? {})],
	[...sortKeys("shenhua", "shenhua_lin"), ...sortKeys("shenhua", "shenhua_feng"), ...sortKeys("shenhua", "shenhua_huo"), ...sortKeys("shenhua", "shenhua_shan")],
	[...Object.keys(lib.characterPack.sp ?? {})],
	[...sortKeys("extra", "extra_feng"), ...sortKeys("extra", "extra_lin"), ...sortKeys("extra", "extra_huo"), ...sortKeys("extra", "extra_shan")],
	[...sortKeys("newjiang", "yijiang_2022"), ...sortKeys("newjiang", "yijiang_2023"), ...sortKeys("newjiang", "yijiang_2024")],
	//dc_zhouxuān 的 ā 带声调，不是笔误：lib.character 的键就是这个（译名「周宣」），改成 dc_zhouxuan 反而查不到；
	//boss_zhaoyun（高达一号）同样是真实 id，与 function.ts 的 getDataHurdles 保持一致
	["boss_zhaoyun", "wu_zhugeliang", "wu_luxun", "wu_guanyu", "yue_caiwenji", "yue_xiaoqiao", "yue_daqiao", "dc_zhouxuān", "star_caoren", "chenshi", "dc_huangwudie", "dc_tengfanglan", "dc_simashi"],
	["midiexiangRosetta"],
];

export const getNormal = function () {
	return normal;
};

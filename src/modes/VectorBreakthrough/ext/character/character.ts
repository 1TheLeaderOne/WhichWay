import { whichWayFile } from "../../../../file.js";

/**
 * 矢量突破 BOSS 角色（罗塞塔）。
 *
 * 旧版立绘走两条路径（桌面/Node 端一张扩展内图片、浏览器端一张 db 图片）。现版本统一由引擎按 `char.img` 取图，
 * 因此这里只保留一条路径：
 *   1. 优先现版本干员立绘 `image/illustration/character/{id}.png|jpg`（whichWayFile 启动期建立的目录索引）；
 *   2. 索引里没有（这两位是模式专属 BOSS，不在干员名册里）回落 VBT 自带的
 *      `mode/VectorBreakthrough/image/character/{id}.jpg`。
 *
 * `Character` 的传统数组格式里第 5 项是“垃圾桶”，`img:` 前缀会被引擎解析为角色图片路径。
 */
const characterx: Record<string, any[]> = {
	midiexiangRosetta: ["female", "shen", 8, ["lichangRosetta", "tousheRosetta", "liushiRosetta", "zuduanRosetta", "benghuiRosetta"], ["forbidai"]],
	spmidiexiangRosetta: ["female", "shen", 8, ["splichangRosetta", "tousheRosetta", "liushiRosetta", "zuduanRosetta", "benghuiRosetta"], ["forbidai"]],
};

for (const name in characterx) {
	const portrait = whichWayFile.characterPortraitExt[name]
		? whichWayFile.getCharacterPortraitPath(name)
		: `${whichWayFile.extDir}mode/VectorBreakthrough/image/character/${name}.jpg`;
	characterx[name][4].push(`img:${portrait}`);
}

export const character = characterx;

import { game } from "noname";

/**
 * 危机合约专用 Player 扩展方法。
 *
 * 旧版通过 importModeConfig 的 element.player 注入（旧引擎会把它们装到 Player 原型上），
 * 现引擎的 loadMode 只把 element.player 合进 lib.element.player，不会自动装到原型；
 * 因此本文件仍按旧结构导出，由 index.ts 的 init 负责装到 lib.element.Player.prototype。
 */
export const contractCustomPlayer = {
	/**
	 * 死亡结算后：检查胜负，并让源石风暴跟上座次变化。
	 */
	dieAfter(source?: any) {
		game.checkResult();
		const typhoon = game.typhoon;
		typhoon.update();
		if (typhoon.currentPlayer === this) {
			typhoon.next();
		}
	},

	/**
	 * 该角色是否处于【活性源石风暴】影响范围内。
	 */
	influencedTyphoon(): boolean {
		if (!game.typhoon) return false;
		return game.typhoon.influence.includes(this);
	},

	/**
	 * 是否与目标同阵营（缺省以玩家自身为参照）。
	 */
	isSide(target: any = game.me): boolean {
		return target.side === this.side;
	},
};

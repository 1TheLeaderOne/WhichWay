import { lib, get, Get } from "noname";

/**
 * 对 noname 原生 `get` 的扩展类，其中的方法会被注入 `Get.prototype`（见 `nonameEx/index.js`）。
 */
export class GetExt extends Get {
	/**
	 * 获取当前处于什么阶段
	 * @param event 传入指定事件，默认当前事件
	 * @returns 当前阶段
	 */
	currentPhase(event?: GameEvent): string | undefined {
		return (event ?? get.event())?.getParent("phase", true, true)?.currentPhase;
	}

	/**
	 * 返回牌的点数；点数未知或无法取得时返回 `undefined`。
	 *
	 * 与本体 {@link get.number} 的取值一致（含 `cardnumber` 的技能修正），只把 `"unsure"`
	 * 与 `null` 统一收敛成 `undefined`，调用方无需再区分「点数未知」与「取不到点数」。
	 * @param card 牌对象
	 * @param player 传入 `false` 时跳过 `cardnumber` 的技能修正
	 * @returns 点数；点数未知或无法取得时为 `undefined`
	 */
	cardNumber(card: Card | VCard, player?: false | Player): number | undefined {
		const number = get.number(card, player);
		return typeof number === "number" ? number : undefined;
	}

	/**
	 * 获取此牌的目标数。
	 * 未收录的牌名、或 `notarget` 的牌返回 0；`selectTarget` 为 -1 时返回 Infinity（`toself` 则为 1）。
	 * @param card 牌对象或牌名
	 * @returns 可选择的最大目标数
	 */
	targetCounts(card: VCard | string | undefined): number {
		let name: string | undefined = typeof card === "string" ? card : card?.name;
		if (card === undefined) return 0;

		const info = lib.card[name as string];
		//name 可能是非法牌名（比如未收录的自定义牌），lib.card[name] 取到 undefined 时
		//下面读 info.notarget 会直接抛 TypeError，把整段判定带崩。
		if (!info) return 0;
		if (info.notarget) {
			return 0;
		}
		if (info.selectTarget !== undefined) {
			if (Array.isArray(info.selectTarget)) {
				//Math.max 收到数组参数会先把数组转成 "1,2" 这样的字符串 ⇒ 恒返回 NaN，要展开
				return Math.max(...info.selectTarget);
			} else if (info.selectTarget === -1 && info.toself) {
				return 1;
			} else {
				return info.selectTarget === -1 ? Infinity : (info.selectTarget as number);
			}
		}
		return info.filterTarget ? 1 : 0;
	}

	/**
	 * 判断该牌是否为单一目标牌（`selectTarget === 1` 且不是 `notarget`）。
	 * @param card 牌对象或牌名
	 */
	isSingle(card: Card | string | VCard): boolean {
		const target = typeof card === "string" ? ({ name: card } as CardBaseUIData) : card;
		const info = get.info(target) as CardInfo;

		//中间那个 info.selectTarget && 是多余的，而且在 selectTarget 未定义时整个表达式会返回 undefined
		//而不是 false，与 @return {boolean} 不符。
		return !info.notarget && info.selectTarget === 1;
	}

	/**
	 * 判断是否为「视为牌」：牌名与实体牌不一致、由多张牌合成、或没有实体牌。
	 * 传入数组时只要有一张命中即为 true（原实现漏了 return，数组恒为假值）。
	 * @param card 牌对象或牌数组
	 */
	isView(card: VCard | VCard[]): boolean {
		if (Array.isArray(card)) {
			//原来的循环只调用递归却没有 return，数组进来恒返回 undefined（假值）⇒「数组永远不算 view」。
			//按本函数的判据（不是「单张且名称对得上的实牌」就算 view），数组里只要有一张命中就算命中。
			for (const i of card) {
				if (this.isView(i)) return true;
			}
			return false;
		} else if (card && get.is.object(card)) {
			if (!card.cards || !card.cards[0]) return true;
			if (card.cards.length > 1) return true;
			if (card.name != card.cards[0].name) return true;
			return false;
		} else {
			throw new Error(`The first parameter of type must be Array or VCard!`);
		}
	}

	/**
	 * 阶段 id → 中文名。
	 * 支持单个阶段 id 或阶段 id 数组，无法识别的项会被跳过。
	 * @param input 阶段 id（如 `phaseZhunbei`）或阶段 id 数组
	 */
	tranPhase(input: string): string | undefined;
	tranPhase(input: string[]): string[] | undefined;
	tranPhase(input: string | string[]): string | string[] | undefined {
		const phase = ["phaseZhunbei", "phaseJudge", "phaseDraw", "phaseUse", "phaseDiscard", "phaseJieshu"];
		const cn = ["准备阶段", "判定阶段", "摸牌阶段", "出牌阶段", "弃牌阶段", "结束阶段"];

		if (typeof input === "string") {
			for (let i = 0; i < phase.length; i++) {
				if (input === phase[i]) {
					return cn[i];
				}
			}
		} else if (Array.isArray(input)) {
			const result: string[] = [];
			input.forEach(item => {
				for (let i = 0; i < phase.length; i++) {
					if (item === phase[i]) {
						result.push(cn[i]);
						break;
					}
				}
			});
			return result;
		}
	}

	/**
	 * 生成随机 id：六位补零数字 + 固定后缀 `SJZX`。
	 * @returns 形如 `"035174SJZX"`
	 */
	randomNumberSJZX(): string {
		const randomNumber = Math.floor(Math.random() * 1000000);
		const paddedNumber = randomNumber.toString().padStart(6, "0");
		return paddedNumber + "SJZX";
	}
}

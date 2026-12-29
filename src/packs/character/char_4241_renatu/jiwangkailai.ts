import { lib, game, get, _status } from "noname";
import { onArenaReady } from "../../../hooks/index.js";

/**
 * 【继往开来】是斗地主模式的附属卡牌，定义在 `apps/core/mode/doudizhu.js` 的 `card` 字段中。
 *
 * 加载时机（`apps/core/noname/init/index.ts`）：
 * 1. 扩展模块求值时（`importExtension`）会先跑 WhichWay 的 `whichWayInit()`，此时模式还没 import，
 *    所以这里**不能**在模块顶层探测 `lib.card.jiwangkailai`；
 * 2. 随后 `importMode()` / `loadMode()` 把斗地主模式的内容（含 `card.jiwangkailai`）并入 `lib.card`；
 * 3. 最后才进入对局并触发 `arenaReady`。
 *
 * 因此把「已存在则跳过、不存在才注册」放在 `onArenaReady`：斗地主模式下模式牌已经就位，
 * 不会重复加载；其他模式下 `lib.card` 里没有它，才补上一份与斗地主模式一致的卡牌定义。
 * 直接写 `lib.card` / `lib.translate`（不经卡牌包），也不加入牌堆或卡牌包，不改变现有牌堆构成。
 *
 * 本模块与干员入口 `index.ts` 同处 `src/packs/character/char_4241_renatu/`，由入口文件引入后
 * 随干员模块一起求值并注册 `arenaReady` 钩子；后续为干员技能添加 `derivation` 引用【继往开来】时，
 * 可直接复用这里导出的加载入口与卡牌信息。
 */
const CARD_TRANSLATE: Record<string, string> = {
	jiwangkailai: "继往开来",
	jiwangkailai_info:
		"出牌阶段，对包含你自己在内的一名角色使用。目标角色选择一项：①弃置所有手牌，然后摸等量的牌。②将所有手牌当做一张不为【继往开来】的普通锦囊牌使用。",
};

const getCardDefinition = () => ({
	audio: true,
	fullskin: true,
	type: "trick",
	enable(card: Card, player: Player) {
		const hs = player.getCards("h", (cardx: Card) => cardx !== card && (!card.cards || !card.cards.includes(cardx)));
		if (!hs.length) {
			return false;
		}
		let use = true;
		let discard = true;
		for (const handCard of hs) {
			if (use && !game.checkMod(handCard, player, "unchanged", "cardEnabled2", player)) {
				use = false;
			}
			if (discard && !lib.filter.cardDiscardable(handCard, player, "jiwangkailai")) {
				discard = false;
			}
			if (!use && !discard) {
				return false;
			}
		}
		return true;
	},
	selectTarget: -1,
	toself: true,
	filterTarget(card: Card, player: Player, target: Player) {
		return target === player;
	},
	modTarget: true,
	async content(event: GameEvent, trigger: GameEvent, player: Player) {
		const hs = player.getCards("h");
		if (!hs.length) {
			return;
		}
		let use = true;
		let discard = true;
		for (const handCard of hs) {
			if (use && !game.checkMod(handCard, player, "unchanged", "cardEnabled2", player)) {
				use = false;
			}
			if (discard && !lib.filter.cardDiscardable(handCard, player, "jiwangkailai")) {
				discard = false;
			}
			if (!use && !discard) {
				return;
			}
		}
		let index = use ? 1 : 0;
		if (use && discard) {
			const result = await player
				.chooseControl({
					prompt: "继往开来：请选择一项",
					choiceList: ["弃置所有手牌，然后摸等量的牌", "将所有手牌当做一张普通锦囊牌使用"],
					ai: () => (_status.event.player.countCards("h") > 2 ? 0 : 1),
				})
				.forResult();
			index = result.index;
		}
		const cards = player.getCards("h");
		if (index === 0) {
			const num = cards.length;
			await player.discard({ cards });
			await player.draw(num);
			return;
		}
		const list = [];
		for (const name of lib.inpile) {
			if (name !== "jiwangkailai" && get.type(name) === "trick" && lib.filter.filterCard({ name, cards }, player)) {
				list.push(["锦囊", "", name]);
			}
		}
		if (!list.length) {
			return;
		}
		const result = await player
			.chooseButton({
				createDialog: ["继往开来：选择要使用的牌", [list, "vcard"]],
				forced: true,
				ai(button) {
					const player = _status.event.player;
					return player.getUseValue({
						name: button.link[2],
						cards: player.getCards("h"),
					});
				},
			})
			.forResult();
		if (!result.bool) {
			return;
		}
		await player.chooseUseTarget({
			card: { name: result.links[0][2] },
			cards: player.getCards("h"),
			forced: true,
		});
	},
	ai: {
		basic: {
			order: 0.5,
			useful: 3,
			value: 5,
		},
		result: {
			target(player: Player, target: Player) {
				if (target.needsToDiscard(1) || !target.countCards("h", (card: Card) => get.value(card, player) >= 5.5)) {
					return 1;
				}
				return 0;
			},
		},
		tag: {
			draw: 2,
		},
	},
});

/** 只有 `lib.card` 里没有时才补齐；返回是否实际注册了卡牌。 */
export function ensureJiwangkailaiCard(): boolean {
	if (lib.card.jiwangkailai) {
		// 卡牌已由模式或其他扩展加载；只补缺失的翻译，绝不覆盖已有翻译或定义。
		for (const [key, text] of Object.entries(CARD_TRANSLATE)) {
			if (lib.translate[key] === undefined) lib.translate[key] = text;
		}
		return false;
	}
	lib.card.jiwangkailai = getCardDefinition();
	for (const [key, text] of Object.entries(CARD_TRANSLATE)) {
		lib.translate[key] = text;
	}
	return true;
}

onArenaReady({
	name: "whichWayJiwangkailaiCard",
	priority: 10000,
	fn: () => {
		if (ensureJiwangkailaiCard()) {
			console.info("[WhichWay] 当前模式未加载斗地主模式牌，已手动加载【继往开来】");
		}
	},
});

import { lib, game, ui, get, _status } from "noname";
import { register } from "../hooks.ts";

/**
 * 精逻格斯（clan_logosmrfz）
 *
 * 设计者：白缪缪o.v.o
 *
 * - 析言：使用/打出牌名字数为 X 的牌时，可展示所有手牌，若花色数为 X 则摸 X 张。
 * - 咒缚：每回合每种牌名字数限一次，可将 X 张手牌视为牌名字数至多为 X 的即时牌使用；
 *   若因此使用的牌牌名字数恰好等于 X，则技能失效，直到使用/打出 X 张牌。
 * - 渊薮：锁定技，唯一最多花色的手牌不计入手牌上限。
 * - 砥石：罗德岛精英干员（RhodesElite）宗族技，直接引用 char_509_acast 已登记的 dishimrfz。
 */

/** 当前回合标识（“每回合”按回合数 + 当前回合角色区分） */
const turnKey = (): string => `${game.roundNumber}_${_status.currentPhase ? _status.currentPhase.playerid : ""}`;

/* ================================== 析言 ================================== */

/** 本回合是否已经因牌名字数为 length 的牌发动过析言 */
const xiyanUsed = (player: Player, length: number): boolean => {
	const rec = player.storage.xiyanmrfz_used;
	return !!rec && rec.turn === turnKey() && rec.lengths.includes(length);
};

/** 记录本回合已对某种牌名字数发动过析言 */
const markXiyanUsed = (player: Player, length: number): void => {
	let rec = player.storage.xiyanmrfz_used;
	if (!rec || rec.turn !== turnKey()) rec = player.storage.xiyanmrfz_used = { turn: turnKey(), lengths: [] };
	if (!rec.lengths.includes(length)) rec.lengths.push(length);
};

/** 手牌中的花色数（只统计有花色的牌） */
const handSuits = (player: Player): number => new Set(player.getCards("h").map(card => get.suit(card)).filter(Boolean)).size;

/**
 * 取牌名字数。
 *
 * 引擎运行时实现同时接受牌名（string）、Card 与 VCard，但类型声明只写了 `Card`，
 * 这里统一收窄参数类型，避免调用处出现 `string/VCard not assignable to Card` 的类型报错。
 */
const cardNameLength = (card: Card | VCard | string): number => get.cardNameLength(card as Card);

/** 取牌的类型（运行时同样支持牌名 string；类型声明只写了 `Card`） */
const cardType = (card: Card | VCard | string): string => get.type(card as Card);

/** 手牌中数量严格最多的花色；空手或并列最多时返回 null */
const uniqueMaxSuit = (player: Player): string | null => {
	const counts: Record<string, number> = {};
	for (const card of player.getCards("h")) {
		const suit = get.suit(card);
		if (!suit) continue;
		counts[suit] = (counts[suit] || 0) + 1;
	}
	let max = 0;
	let maxSuit: string | null = null;
	let tied = false;
	for (const suit in counts) {
		const count = counts[suit];
		if (count > max) {
			max = count;
			maxSuit = suit;
			tied = false;
		} else if (count === max) {
			tied = true;
		}
	}
	return maxSuit && !tied ? maxSuit : null;
};

/* ================================== 咒缚 ================================== */

interface ZhoufuState {
	/** 最近一次记录对应的回合标识 */
	turn: string;
	/** 本回合已用过的牌名字数 */
	lengths: number[];
	/** 失效期间还需使用/打出的牌数（0 表示未失效） */
	disable: number;
}

/** 读取（并惰性初始化）咒缚状态 */
const zhoufuState = (player: Player): ZhoufuState => {
	const st = (player.storage.zhoufumrfz ??= { turn: "", lengths: [], disable: 0 }) as ZhoufuState;
	if (!Array.isArray(st.lengths)) st.lengths = [];
	if (typeof st.disable !== "number") st.disable = 0;
	return st;
};

const zhoufuUsed = (player: Player, length: number): boolean => {
	const st = zhoufuState(player);
	return st.turn === turnKey() && st.lengths.includes(length);
};

const markZhoufuUsed = (player: Player, length: number): void => {
	const st = zhoufuState(player);
	const turn = turnKey();
	if (st.turn !== turn) {
		st.turn = turn;
		st.lengths = [];
	}
	if (!st.lengths.includes(length)) st.lengths.push(length);
};

const zhoufuDisabled = (player: Player): boolean => zhoufuState(player).disable > 0;

/** 是否为“即时牌”（基本牌或普通锦囊牌） */
const isInstantCard = (name: string): boolean => {
	const type = cardType(name);
	return type === "basic" || type === "trick";
};

/** 某个牌名在当前时机是否可用作咒缚的视为牌 */
const zhoufuAvailable = (player: Player, event: GameEvent, name: string, nature?: string): boolean => {
	if (zhoufuDisabled(player) || !isInstantCard(name)) return false;
	const length = cardNameLength(name);
	if (length < 1 || length > player.countCards("h") || zhoufuUsed(player, length)) return false;
	const card: any = { name, isCard: true };
	if (nature) card.nature = nature;
	return event.filterCard(card, player, event);
};

/** 是否至少存在一个可用的咒缚选项 */
const zhoufuHasOption = (player: Player, event: GameEvent): boolean => {
	if (zhoufuDisabled(player)) return false;
	const hand = player.countCards("h");
	if (hand < 1) return false;
	for (const name of lib.inpile) {
		if (!isInstantCard(name)) continue;
		const length = cardNameLength(name);
		if (length < 1 || length > hand || zhoufuUsed(player, length)) continue;
		if (zhoufuAvailable(player, event, name)) return true;
		if (name === "sha" && lib.inpile_nature.some((nature: string) => zhoufuAvailable(player, event, "sha", nature))) return true;
	}
	return false;
};

const ZHOUFU_INFO = "每回合每种牌名字数限一次，你可以将X张手牌视为牌名字数至多为X的即时牌使用。若因此使用的牌牌名字数等于X，则该技能失效，直到你使用和打出了X张牌。";

/* ================================== 注册 ================================== */

register("clan_logosmrfz", {
	character: {
		sex: "male",
		group: "luomrfz",
		hp: 3,
		skills: ["xiyanmrfz", "zhoufumrfz", "yuansoumrfz", "dishimrfz"],
		pack: "plotSJZX",
		clans: ["RhodesElite"],
		llm: "DeepSeek-4.1-Flash",
		designer: ["白缪缪o.v.o"],
		mixedBackground:true
	},
	characterTranslate: "精逻格斯",
	characterNamePrefix: "精",
	title: "##00868B#女妖之主#",
	intro:
		"逻各斯，罗德岛精英术师干员，咒术大师，女妖河谷年轻的“女主人”。曾作为巴别塔核心成员参与卡兹戴尔内战，并于罗德岛建立之初成为首批精英干员之一。逻各斯着手制定了干员源石技艺适应性测试的标准及流程。这套评估系统展现了巨大的价值，令罗德岛得以准确地评估每一位干员的施术潜能。<br>现根据罗德岛决议，逻各斯继续担任外勤小队指挥，参与术师干员的测试与选拔，负责敏感情报的破译及加密工作。",
	skillInfo: {
		/* -------------------------------- 析言 -------------------------------- */
		xiyanmrfz: {
			skillName: "析言",
			info: "每回合每种牌名字数限一次，你使用或打出牌名字数为X的牌时，你可展示所有手牌，若花色数为X，则你摸X张牌。",
			skill: {
				audio: ["部署1", "作战中2"],
				trigger: { player: ["useCard", "respond"] },
				filter(event, player) {
					if (!event.card) return false;
					const x = cardNameLength(event.card);
					if (!x || x < 1) return false;
					if (xiyanUsed(player, x)) return false;
					return player.countCards("h") > 0;
				},
				prompt(event, player) {
					const x = cardNameLength(event.card);
					return `析言：是否展示所有手牌？（当前花色数：${get.cnNumber(handSuits(player))}，需要${get.cnNumber(x)}种）`;
				},
				check(event, player) {
					return handSuits(player) === cardNameLength(event.card);
				},
				async content(event, trigger, player) {
					const x = cardNameLength(trigger.card);
					if (!x || x < 1) return;
					markXiyanUsed(player, x);
					const cards = player.getCards("h");
					await player.showCards(cards, `【析言】：${get.translation(player)}展示了所有手牌`);
					if (handSuits(player) === x) await player.draw(x);
				},
			},
		},

		/* -------------------------------- 咒缚 -------------------------------- */
		zhoufumrfz: {
			skillName: "咒缚",
			info: ZHOUFU_INFO,
			dyncTrans(player) {
				const st = player.storage.zhoufumrfz;
				if (st && st.disable > 0) return `${ZHOUFU_INFO}<br><span class="thundertext">失效中：你还需要使用或打出${get.cnNumber(st.disable)}张牌。</span>`;
				return ZHOUFU_INFO;
			},
			skill: {
				audio: ["行动开始", "作战中1"],
				enable: "chooseToUse",
				init(player, skill) {
					player.storage[skill] = { turn: "", lengths: [], disable: 0 };
				},
				onremove: true,
				hiddenCard(player, name) {
					if (zhoufuDisabled(player) || !isInstantCard(name)) return false;
					const length = cardNameLength(name);
					return length >= 1 && length <= player.countCards("h") && !zhoufuUsed(player, length);
				},
				filter(event, player) {
					return zhoufuHasOption(player, event);
				},
				chooseButton: {
					dialog(event, player) {
						const list: any[] = [];
						for (const name of lib.inpile) {
							if (!isInstantCard(name)) continue;
							const type = cardType(name);
							if (name === "sha") {
								if (zhoufuAvailable(player, event, "sha")) list.push(["基本", "", "sha"]);
								for (const nature of lib.inpile_nature) {
									if (zhoufuAvailable(player, event, "sha", nature)) list.push(["基本", "", "sha", nature]);
								}
							} else if (zhoufuAvailable(player, event, name)) {
								list.push([type === "trick" ? "锦囊" : "基本", "", name]);
							}
						}
						return ui.create.dialog("咒缚", [list, "vcard"]);
					},
					filter(button, player) {
						const evt = _status.event.getParent();
						if (!evt) return false;
						return zhoufuAvailable(player, evt, button.link[2], button.link[3]);
					},
					check(button) {
						const player = _status.event.player;
						const name = button.link[2];
						const nature = button.link[3];
						if (player.countCards("hs", { name, ...(nature ? { nature } : {}) }) > 0) return 0;
						const card: any = { name, isCard: true };
						if (nature) card.nature = nature;
						const value = player.getUseValue(card);
						return value > 0 ? value : 0;
					},
					backup(links, player) {
						const name = links[0][2] as string;
						const nature = links[0][3] as string | undefined;
						const need = cardNameLength(name);
						const viewAs: any = { name, storage: { zhoufumrfz: true } };
						if (nature) viewAs.nature = nature;
						return {
							audio: "zhoufumrfz",
							position: "h",
							popname: true,
							// 需要选不少于目标牌名字数的 X 张手牌（X 由玩家自行决定）
							selectCard: [need, Infinity],
							filterCard() {
								return true;
							},
							check(card) {
								// AI 只选够达成最小 X（等于牌名字数）所需的牌
								return ui.selected.cards.length < need ? 100 - get.value(card) : -1;
							},
							viewAs,
						};
					},
					prompt(links, player) {
						const name = links[0][2];
						const nature = links[0][3];
						const need = cardNameLength(name);
						return `咒缚：将不少于${get.cnNumber(need)}张手牌视为${nature ? get.translation(nature) : ""}【${get.translation(name)}】使用`;
					},
				},
				ai: {
					order: 4,
					result: { player: 1 },
					respondSha: true,
					respondShan: true,
					save: true,
					skillTagFilter(player, tag, arg) {
						if (zhoufuDisabled(player) || player.countCards("h") <= 0) return false;
						if (tag === "respondSha" || tag === "respondShan") {
							if (arg === "respond") return false;
							return !zhoufuUsed(player, 1);
						}
						return true;
					},
					threaten: 2.8,
				},
				group: ["zhoufumrfz_state"],
				subSkill: {
					state: {
						charlotte: true,
						silent: true,
						forced: true,
						popup: false,
						trigger: { player: ["useCard", "respond"] },
						filter(event, player) {
							if (event.card?.storage?.zhoufumrfz) return true;
							return zhoufuState(player).disable > 0;
						},
						async content(event, trigger, player) {
							const st = zhoufuState(player);
							const card = trigger.card;
							if (card?.storage?.zhoufumrfz) {
								// 因咒缚而使用的虚拟牌：记录本回合已用过的牌名字数；
								// 若牌名字数等于实体牌数 X，则技能失效，还需再使用/打出 X 张牌。
								const length = cardNameLength(card);
								markZhoufuUsed(player, length);
								const cards = trigger.cards || card.cards || [];
								const x = Array.isArray(cards) && cards.length ? cards.length : 1;
								if (x === length) st.disable = x;
								return;
							}
							if (st.disable > 0) {
								st.disable = Math.max(0, st.disable - 1);
								if (st.disable === 0) game.log(player, "的", "#g【咒缚】", "已恢复");
							}
						},
					},
				},
			},
		},

		/* -------------------------------- 渊薮 -------------------------------- */
		yuansoumrfz: {
			skillName: "渊薮",
			info: "锁定技，你唯一最多花色的手牌不计入手牌上限。",
			skill: {
				audio: ["部署2", "作战中3"],
				forced: true,
				locked: true,
				mod: {
					// 参照本体内诸葛果【羽化】的写法：真正让这些牌“不计入手牌上限”，
					// 而不是修改 getHandcardLimit() 的数值。
					// ignoredHandcard：计算弃牌阶段的应弃牌数时排除这些牌；
					// cardDiscardable：弃牌阶段的选择中这些牌不可被弃置。
					ignoredHandcard(card, player) {
						const suit = uniqueMaxSuit(player);
						if (suit && get.suit(card) === suit) return true;
					},
					cardDiscardable(card, player, name) {
						if (name !== "phaseDiscard") return;
						const suit = uniqueMaxSuit(player);
						if (suit && get.suit(card) === suit) return false;
					},
				},
			},
		},
	},
});

import { game, get, lib, ui, _status } from "noname";
import { register } from "../hooks.ts";
import { whichWayTips } from "../../tips/index.ts";

/* ================================== 常量 / 工具 ================================== */

/** 牌的花色（无色按 "none" 处理，与〖镜窥〗分支2/3 的口径一致） */
const suitOf = (card: Card): string => (get.suit(card) as string) || "none";

/** 牌的颜色（红 / 黑 / 无色） */
const colorOf = (card: Card): string => get.color(card) || "none";

/** 花色显示名 */
const SUIT_LABEL: Record<string, string> = {
	spade: "黑桃",
	heart: "红桃",
	club: "梅花",
	diamond: "方块",
	none: "无色",
};

/** 分支2 对话框中的区域排列（与设计稿一致：红桃、方块 / 黑桃、梅花 / 无色） */
const SUIT_DIALOG_ORDER = ["heart", "diamond", "spade", "club", "none"];

const TYPE_LABEL: Record<string, string> = {
	basic: "基本牌",
	trick: "锦囊牌",
	equip: "装备牌",
};

const COLOR_LABEL: Record<string, string> = {
	red: "红",
	black: "黑",
	none: "无色",
};

const TYPES = ["basic", "trick", "equip"];
const SUITS = ["spade", "heart", "club", "diamond", "none"];
const COLORS = ["red", "black", "none"];

/** 用选中的（假/实体）牌构造一张「视为使用」的虚拟牌 */
const buildVirtual = (card: Card) =>
	get.autoViewAs(
		{
			name: get.name(card) ?? "",
			nature: get.nature(card) ?? "",
			suit: get.suit(card) ?? "none",
			number: get.cardNumber(card) ?? 0,
			isCard: true,
		},
		[],
	);

/**
 * 分支1：这张牌按「无距离、不计次数」能否使用。
 *
 * 与后面 `chooseUseTarget({ nodistance: true, addCount: false })` 保持一致：
 * `hasUseTarget` 的 `distance` 传 `false` 表示无距离限制，`includecard` 不传表示不计次数。
 */
const usableAsVirtual = (player: Player, card: Card): boolean => {
	if (!get.name(card)) return false;
	const vcard = buildVirtual(card);
	if (get.type2(card) === "equip") return player.canEquip(vcard);
	return player.hasUseTarget(vcard, false);
};

/**
 * 在牌面上标注这张牌是谁的。
 *
 * 无名杀本体展示多人的牌时就是这么做的（见〖荐杰〗〖佐练〗的 `showCards` + `customButton`）：
 * `game.createButtonCardsetion` 会在牌节点内部追加一个 `.cardsetion` 文本区。
 */
const markOwner = (button: HTMLDivElement, card: Card): void => {
	const owner = get.owner(card);
	if (!owner) return;
	const text = owner == game.me ? "你的手牌" : `${get.translation(owner)}的手牌`;
	(game as any).createButtonCardsetion(text, button);
};

/** 「满足项数」区域：展示手牌时告诉玩家三条分支各自是否满足 */
const buildConditionHtml = (types: string[], suits: string[], colors: string[]): string => {
	const count = Number(types.length > 0) + Number(suits.length > 0) + Number(colors.length > 0);
	//全局 div{position:absolute}：这些行不是 .content 的直接子节点，必须显式 position:relative
	const style = "position:relative;display:block;width:calc(100% - 10px);margin-top:2px;";
	const line = (label: string, values: string[], labelMap: Record<string, string>): string =>
		`<div class="popup text" style="${style}">${values.length ? "✓" : "✗"} ${label}：${values.length ? values.map(value => labelMap[value]).join("、") : "无"}</div>`;
	return [
		`<div class="popup text" style="${style}margin-top:6px;">满足项数：<b>${count}/3</b></div>`,
		line("1.类别相同", types, TYPE_LABEL),
		line("2.花色相同", suits, SUIT_LABEL),
		line("3.颜色相同", colors, COLOR_LABEL),
		`<div class="popup text" style="${style}">乘势：${count === 3 ? "三项条件均满足，结算后补牌" : "未满足（需三项条件均满足）"}</div>`,
	].join("");
};

/**
 * 把对话框放进「手牌区上方」的可视区域并居中。
 *
 * 本体的非 default 布局（如 long2）里 #arena 不在 (0,0)，手牌固定在底部；
 * 直接按 window.innerHeight 居中会让对话框压进手牌区、被手牌盖住（看起来没居中、要手动拖动）。
 * 这里先按场地宽度定宽（牌会重新折行），再按内容量定高，最后在「场地顶部 ~ 手牌顶部」之间居中。
 */
const placeDialogAboveHand = (dialog: HTMLDivElement, maxWidth: number, maxHeight: number): void => {
	const arena = ui.arena;
	const arenaRect = arena.getBoundingClientRect();
	const arenaW = arena.clientWidth || Math.floor(arenaRect.width) || window.innerWidth;
	const arenaH = arena.clientHeight || Math.floor(arenaRect.height) || window.innerHeight;
	let handTop = arenaH;
	for (const selector of ["#handcards1", "#handcards2"]) {
		const el = document.querySelector(selector);
		if (!el) continue;
		const rect = el.getBoundingClientRect();
		if (rect.width < 60 || rect.height < 20) continue;
		handTop = Math.min(handTop, rect.top - arenaRect.top);
	}
	if (!Number.isFinite(handTop) || handTop < 160) handTop = arenaH - 120;
	const available = Math.max(240, Math.floor(handTop - 16));
	const width = Math.max(360, Math.min(maxWidth, Math.floor(arenaW * 0.94)));
	dialog.classList.add("noupdate");
	dialog.style.width = `${width}px`;
	dialog.style.left = `${Math.floor((arenaW - width) / 2)}px`;
	//先按新宽度排版，再量内容高度（牌会随宽度重新折行）
	const content = (dialog as HTMLDivElement & { content?: HTMLDivElement }).content;
	const contentHeight = content ? content.scrollHeight : 0;
	const height = Math.max(240, Math.min(contentHeight + 24, maxHeight, available - 8));
	dialog.style.height = `${height}px`;
	//必须带 !important：本体（newlayout/global.css）对无按钮对话框有 `.dialog.nobutton{top:200px!important}`，
	//会把这里算好的居中 top 顶掉，导致对话框贴到底部、要手动拖动才能看全。
	dialog.style.setProperty("top", `${Math.max(8, Math.floor((available - height) / 2))}px`, "important");
	dialog.style.setProperty("bottom", "auto", "important");
};

/**
 * 展示双方手牌。
 *
 * 走引擎的 `showCards`：日志、全员知情（addCardKnower）、战报都在引擎里完成；
 * 本函数只做两件事：把牌的所属写进牌面，以及把「满足项数」追加进同一个对话框。
 * `delay_time: 10` = 5 秒（引擎动画时长为 500ms/单位），到点自动关闭，不需要玩家点「确定」。
 */
const showHands = async (player: Player, myHand: Card[], targetHand: Card[], types: string[], suits: string[], colors: string[]): Promise<void> => {
	const allCards = myHand.concat(targetHand);
	if (!allCards.length) return;
	const infoHtml = buildConditionHtml(types, suits, colors);
	const next = player.showCards(allCards, "展示的手牌");
	next.set("infoHtml", infoHtml);
	next.set("customButton", (button: HTMLDivElement, event: any) => {
		markOwner(button, (button as any).link as Card);
		//同一个对话框只追加一次「满足项数」
		if (event?.infoHtml && event.dialog && !event.dialog._jingkuimrfzInfo) {
			event.dialog._jingkuimrfzInfo = true;
			event.dialog.add(event.infoHtml, true);
			ui.update();
			//按可用宽度重新排版，再在「手牌区上方」居中（非 default 布局按 window 居中会压进手牌区）
			placeDialogAboveHand(event.dialog, 960, 640);
			ui.update();
		}
	});
	next.set("delay_time", 10);
	await next;
};

/** 分支2 的一个花色区域：标题 + 双方该花色的牌（逐张标注所属） */
const createSuitRegion = (suit: string, mine: Card[], theirs: Card[], selectable: boolean, onSelect?: () => void): HTMLDivElement => {
	const region = ui.create.div();
	//无名杀默认布局有全局规则 div{position:absolute}，自建节点必须显式改回 relative，否则全部重叠
	region.style.cssText = [
		"position:relative",
		"background:rgba(0,0,0,0.3)",
		"border:2px solid #c6b3b3",
		"border-radius:8px",
		"box-sizing:border-box",
		"min-height:104px",
		"padding:6px 4px",
		"display:flex",
		"flex-direction:column",
		"align-items:center",
		"gap:4px",
		selectable ? "cursor:pointer" : "opacity:0.55",
	].join(";");
	const title = ui.create.div(region);
	title.innerHTML = `<b>${SUIT_LABEL[suit]}牌</b>`;
	title.style.cssText = "position:relative;font-size:16px;";
	const row = ui.create.div(region);
	row.style.cssText = "position:relative;display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;";
	const cards = mine.concat(theirs);
	if (cards.length) {
		for (const card of cards) {
			const node = ui.create.button(card, "card", row, true);
			markOwner(node, card);
		}
	} else {
		const empty = ui.create.div(row);
		empty.innerHTML = "无";
		empty.style.cssText = "position:relative;font-size:13px;opacity:0.8;";
	}
	if (selectable && onSelect) {
		const hint = ui.create.div(region);
		hint.innerHTML = "点击选择";
		hint.style.cssText = "position:relative;font-size:12px;";
		region.addEventListener(lib.config.touchscreen ? "touchend" : "click", event => {
			if (_status.dragged || _status.justdragged) return;
			event.stopPropagation();
			onSelect();
		});
	} else if (selectable) {
		//原生 chooseControl 兜底（联机 / AI）：选择走底部选项，区域只做展示
		const hint = ui.create.div(region);
		hint.innerHTML = "请使用下方选项";
		hint.style.cssText = "position:relative;font-size:12px;";
	} else if (cards.length) {
		const hint = ui.create.div(region);
		hint.innerHTML = "你没有该花色的手牌，无法选择";
		hint.style.cssText = "position:relative;font-size:12px;";
	}
	return region;
};

/** 分支2 的对话框：四个花色区域（无色区域只在双方有无色牌时出现）。onSelect 为空时只作展示（原生 chooseControl 兜底） */
const buildSuitDialog = (player: Player, target: Player, myHand: Card[], targetHand: Card[], selectable: string[], onSelect?: (suit: string) => void): HTMLDivElement => {
	const dialog = ui.create.dialog("请选择要弃置的牌", "hidden");
	//尺寸/位置交给 placeDialogAboveHand：它按手牌区上方的可视区域定宽高并居中（不要用 forcebutton，那条规则会把宽度锁成 400px）
	const tip = ui.create.div(dialog.content);
	tip.innerHTML = `点击一个花色区域：你与${get.translation(target)}各弃置该花色的所有手牌；你只能选择自己有该花色手牌的区域`;
	tip.style.cssText = "position:relative;width:calc(100% - 8px);margin:4px;font-size:13px;text-align:center;";
	const grid = ui.create.div(dialog.content);
	grid.style.cssText = "position:relative;display:grid;grid-template-columns:1fr 1fr;gap:8px;width:calc(100% - 8px);margin:4px;box-sizing:border-box;";
	for (const suit of SUIT_DIALOG_ORDER) {
		const mine = myHand.filter(card => suitOf(card) === suit);
		const theirs = targetHand.filter(card => suitOf(card) === suit);
		if (suit === "none" && !mine.length && !theirs.length) continue;
		const region = createSuitRegion(suit, mine, theirs, selectable.includes(suit), onSelect ? () => onSelect(suit) : undefined);
		//无色区域占满整行（与设计稿一致）
		if (suit === "none") region.style.gridColumn = "1 / -1";
		grid.appendChild(region);
	}
	ui.update();
	return dialog;
};

/**
 * 让玩家点区域选择花色。
 *
 * 用「自建对话框 + game.pause/resume」而不是 chooseControl：前者可以让「点区域」本身就是选择（没有底部的确定按钮）。
 * 托管（_status.auto）时按 AI 结果直接结束：既挂 `switchToAuto`，也轮询 `_status.auto`
 * （自定义暂停期间 `_status.event` 不一定是本技能的事件，轮询是兜底）。
 */
const chooseSuitByDialog = (event: GameEvent, player: Player, target: Player, myHand: Card[], targetHand: Card[], selectable: string[], aiSuit: string): Promise<string> =>
	new Promise<string>(resolve => {
		const current = _status.event as any;
		let finished = false;
		let dialog: HTMLDivElement | undefined;
		let timer: ReturnType<typeof setInterval> | undefined;
		const finish = (suit: string) => {
			if (finished) return;
			finished = true;
			if (timer) clearInterval(timer);
			dialog?.close();
			if (current) current.switchToAuto = undefined;
			if (event && event !== current) (event as any).switchToAuto = undefined;
			game.resume();
			_status.imchoosing = false;
			resolve(suit);
		};
		const auto = () => finish(aiSuit);
		dialog = buildSuitDialog(player, target, myHand, targetHand, selectable, suit => finish(suit));
		dialog.open();
		placeDialogAboveHand(dialog, 920, 570);
		if (current) current.switchToAuto = auto;
		if (event && event !== current) (event as any).switchToAuto = auto;
		timer = setInterval(() => {
			if (_status.auto) auto();
		}, 200);
		game.pause();
	});

/**
 * 分支2 的原生选择：联机与 AI 走 `chooseControl`（由引擎负责多端同步与 AI 决策），
 * 对话框只做展示，选择在底部选项里。
 */
const chooseSuitByControl = async (player: Player, target: Player, myHand: Card[], targetHand: Card[], selectable: string[], aiSuit: string): Promise<string> => {
	const dialog = buildSuitDialog(player, target, myHand, targetHand, selectable);
	//兜底路径里 chooseControl 只在自己的客户端开对话框；先自己打开并按手牌区定位，避免在线/托管的窗口位置跑偏
	if (player.isMine()) {
		dialog.open();
		placeDialogAboveHand(dialog, 920, 570);
	}
	const labels = selectable.map(suit => SUIT_LABEL[suit]);
	const { control } = await player
		.chooseControl({ controls: labels })
		.set("dialog", dialog)
		.set("ai", () => labels.indexOf(SUIT_LABEL[aiSuit]))
		.forResult();
	return selectable[labels.indexOf(control)] ?? aiSuit;
};

/** 分支2 的 AI：优先弃敌方价值高、己方价值低的花色 */
const pickSuit = (player: Player, target: Player, myHand: Card[], targetHand: Card[], options: string[]): string => {
	let best = options[0];
	let bestScore = -Infinity;
	const hostile = get.attitude(player, target) < 0;
	for (const suit of options) {
		const mineValue = myHand.filter(card => suitOf(card) === suit).reduce((sum, card) => sum + get.value(card, player), 0);
		const theirValue = targetHand.filter(card => suitOf(card) === suit).reduce((sum, card) => sum + get.value(card, target), 0);
		const score = -mineValue + (hostile ? theirValue : -theirValue) * 1.2;
		if (score > bestScore) {
			bestScore = score;
			best = suit;
		}
	}
	return best;
};

/* ================================== 武将 ================================== */

register("char_4169_caledo", {
	character: {
		sex: "female",
		hp: 4,
		group: "luomrfz",
		pack: "epicSJZX",
		skills: ["jingkuimrfz"],
		designer: ["Flandre"],
		llm: "DeepSeek-4.1-Flash",
	},
	characterTranslate: "镜匠",
	title: "透镜窥心",
	intro: "卡莱朵，卡兹戴尔镜匠。经罗德岛驻卡兹戴尔办事处干员推荐，与罗德岛达成合作，负责罗德岛宿舍镜子的翻新及供应工作。在回到卡兹戴尔之前，也将协助进行罗德岛的锻造工作。",
	skillInfo: {
		jingkuimrfz: {
			skillName: "镜窥",
			info: "出牌阶段限一次，你可以将一张手牌当【推心置腹】对距离为1的其他角色使用，然后展示你与目标角色的所有手牌，若：<br>1.有类别相同的手牌，你从双方手牌中选择一张视为使用（无距离次数限制）；<br>2.有花色相同的手牌，你选择一种你拥有的花色（含无色），你与目标角色各弃置该花色的所有手牌；<br>3.有颜色相同的手牌（红、黑、无色），你对目标角色造成等同于相同颜色的数量点伤害。<br>乘势：将手牌补至体力上限（至多为10）。",
			skill: {
				derivation:["tuixinzhifu"],
				audio: ["作战中1", "作战中2"],
				enable: "phaseUse",
				usable: 1,
				position: "h",
				filterCard: () => true,
				selectCard: 1,
				viewAs: { name: "tuixinzhifu" },
				prompt: "将一张手牌当【推心置腹】使用",
				check(card) {
					return 6 - get.value(card);
				},
				viewAsFilter(player) {
					if (!player.countCards("h")) return false;
					return player.hasUseTarget(get.autoViewAs({ name: "tuixinzhifu", isCard: true }, []));
				},
				//卡的结算完毕后展示手牌并结算三个分支
				group: "jingkuimrfz_effect",
				subSkill: {
					effect: {
						charlotte: true,
						forced: true,
						popup: false,
						trigger: { player: "useCardAfter" },
						filter(event, player) {
							return event.skill === "jingkuimrfz";
						},
						async content(event, trigger, player) {
							const target = trigger.targets?.[0];
							if (!target) return;
							//被【无懈可击】抵消也照常展示并结算：第二段与牌是否生效无关

							//以展示时的初始手牌快照判定三个分支条件
							const myHand = player.getCards("h").slice(0);
							const targetHand = target.isIn() ? target.getCards("h").slice(0) : [];
							const types = TYPES.filter(type => myHand.some(c => get.type2(c) === type) && targetHand.some(c => get.type2(c) === type));
							const suits = SUITS.filter(suit => myHand.some(c => suitOf(c) === suit) && targetHand.some(c => suitOf(c) === suit));
							const colors = COLORS.filter(color => myHand.some(c => colorOf(c) === color) && targetHand.some(c => colorOf(c) === color));

							//展示双方所有手牌：牌的所属写在牌面上，「满足项数」写在同一个对话框里，5秒后自动关闭
							await showHands(player, myHand, targetHand, types, suits, colors);

							//1. 类别相同：从匹配的牌中选一张视为使用（不消耗原牌，无距离/次数限制）
							if (types.length) {
								const pool = myHand.concat(targetHand).filter(c => types.includes(get.type2(c)));
								//用 filterCard 先筛掉「按无距离/不计次数也无法使用」的牌
								const usable = pool.filter(card => usableAsVirtual(player, card));
								if (usable.length) {
									const sourceById = new Map<string, string>();
									myHand.forEach(card => {
										if (card.cardid) sourceById.set(card.cardid, "你的手牌");
									});
									targetHand.forEach(card => {
										if (card.cardid) sourceById.set(card.cardid, "对方手牌");
									});
									const prompted = new WeakSet<Card>();
									const result = await player
										.chooseFakeCard({
											cards: usable,
											selectCard: 1,
											forced: true,
											prompt: "镜窥：选择一张匹配类别的牌，视为使用之",
											tagName: "镜窥",
											ai(card: Card) {
												return get.value(card, player);
											},
											filterCard(card: Card) {
												if (!usableAsVirtual(player, card)) return false;
												//whichWayTips：在假牌上注明来源（同一张牌只加一次，假牌删除后提示随之消失）
												if (!prompted.has(card)) {
													prompted.add(card);
													const source = (card as any)._cardid ? sourceById.get((card as any)._cardid) : undefined;
													whichWayTips.addPrompt(card, `来源：${source ?? "手牌"}`, "jingkuimrfz_source", undefined, true);
												}
												return true;
											},
										})
										.forResult();
									const chosen = result.links?.[0];
									if (chosen) {
										const vcard = buildVirtual(chosen);
										if (get.type2(chosen) === "equip") {
											//装备牌按「视为装备」处理：生成一张虚拟装备，不消耗原牌
											if (player.canEquip(vcard)) await player.equip(vcard);
											else game.log(player, "无法装备", get.translation(get.name(chosen)));
										} else if (player.hasUseTarget(vcard, false)) {
											//distance 传 false：与「无距离次数限制」的描述一致
											await player
												.chooseUseTarget({ card: vcard, cards: [], forced: true, nodistance: true, addCount: false, prompt: `镜窥：视为使用${get.translation(get.name(chosen))}` })
												.forResult();
										} else {
											game.log(player, "无法使用", get.translation(get.name(chosen)));
										}
									}
								} else {
									player.popup("无可视为使用的牌");
									game.log(player, "没有可以视为使用的牌");
								}
							}

							//2. 花色相同：镜匠从「自己拥有的花色」里选一种，双方各弃置该花色的所有手牌（先镜匠后目标）
							if (suits.length) {
								const selectable = SUITS.filter(suit => myHand.some(c => suitOf(c) === suit));
								if (selectable.length) {
									const aiSuit = pickSuit(player, target, myHand, targetHand, selectable);
									//「点区域即选」只用于离线本机玩家；联机 / AI 托管走原生 chooseControl，保证多端同步
									const useCustomDialog = player.isMine() && !game.online && !_status.connectMode;
									const suit = useCustomDialog ? await chooseSuitByDialog(event, player, target, myHand, targetHand, selectable, aiSuit) : await chooseSuitByControl(player, target, myHand, targetHand, selectable, aiSuit);
									if (suit) {
										const mine = player.getCards("h", c => suitOf(c) === suit);
										if (mine.length) await player.discard({ cards: mine });
										if (target.isIn()) {
											const theirs = target.getCards("h", c => suitOf(c) === suit);
											if (theirs.length) await target.discard({ cards: theirs });
										}
									}
								}
							}

							//3. 颜色相同：伤害 = 双方共同拥有的颜色类别数（按初始快照）
							if (colors.length && target.isIn()) {
								await target.damage({ num: colors.length, source: player });
							}

							//乘势：三个条件全部满足并在三项执行完后触发
							if (types.length && suits.length && colors.length) {
								player.popup("乘势");
								game.log(player, "触发了", "#y乘势");
								await player.drawTo(Math.min(player.maxHp, 10));
							}
						},
					},
				},
				ai: {
					order: 1,
					result: {
						player: 1,
					},
				},
			},
		},
	},
});

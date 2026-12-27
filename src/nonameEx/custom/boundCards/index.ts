import { lib, game, ui, get, _status } from "noname";
import { onBeforeContent } from "../../../hooks/index.js";
import { applyBoundCardDecorations, registerDecoration } from "./decorations.ts";
import type { BoundCardBuildOptions, BoundCardDecoration, BoundCardEntry, BoundCardMessage } from "./types.ts";

export type { BoundCardBuildOptions, BoundCardDecoration, BoundCardEntry, BoundCardMessage } from "./types.ts";
export { listDecorations, registerDecoration } from "./decorations.ts";

/** 自定义录像 content 类型名（录像数据以此识别，慎改） */
export const BOUND_CARD_VIDEO_TYPE = "whichWayBoundCards";

/** 不能由 props 覆盖的引擎字段，防止快照被意外破坏卡牌内部状态 */
const RESERVED_PROPS = new Set(["__proto__", "prototype", "constructor", "cardid", "node", "classList", "style", "gaintag"]);

let videoHandlerInstalled = false;

/**
 * 公开写接口的闸门：
 * - 回放期间（`_status.video`）技能 init / observer 可能仍会跑，不能让他们二次改镜像；
 * - 联机客机（`game.online`）只接受宿主广播的快照，不自己算本地镜像。
 * 这两个场景的镜像只由 `receiveBoundCards`（录像 handler / 广播回调）驱动。
 */
function canWrite(): boolean {
	return !_status.video && !game.online;
}

/** 安装录像 content handler；幂等，可重复调用。 */
export function installBoundCardVideoHandler(): void {
	if (videoHandlerInstalled) return;
	const container = (game as any)?.videoContent;
	if (!container) return;
	container[BOUND_CARD_VIDEO_TYPE] = function (player: Player, message: BoundCardMessage) {
		receiveBoundCards(player, message);
	};
	videoHandlerInstalled = true;
}

function getGroupCards(player: Player, tag: string): Card[] {
	return player.getCards("hs", card => card.hasGaintag(tag));
}

function removeGroupCards(player: Player, tag: string): number {
	const cards = getGroupCards(player, tag).slice();
	for (const card of cards) card.delete();
	return cards.length;
}

function removeCardsByIds(player: Player, ids: string[]): number {
	const wanted = new Set((ids || []).map(String));
	if (!wanted.size) return 0;
	const cards = player.getCards("hs").filter(card => wanted.has(String(card.cardid)));
	for (const card of cards) card.delete();
	return cards.length;
}

/**
 * 从源牌生成快照：每张源牌给一张新镜像（新的 cardid），并记录 `_cardid` 绑定。
 * 这里会真正创建 Card 对象，以便拿到引擎分配的新 cardid；此时尚未放进手牌区。
 */
function buildEntries(options: BoundCardBuildOptions): { entries: BoundCardEntry[]; cards: Card[] } {
	const entries: BoundCardEntry[] = [];
	const cards: Card[] = [];
	const sources = options.sources ?? [];
	for (let index = 0; index < sources.length; index++) {
		const source = sources[index];
		if (!source || source.cardid == null) continue;
		const mirror = ui.create.card();
		mirror.init(get.cardInfo(source));
		const rawProps = typeof options.props === "function" ? options.props(source, index) : options.props;
		const props = rawProps && typeof rawProps === "object" ? { ...rawProps } : undefined;
		const decorations = options.decorate?.(source, index) || undefined;
		entries.push({
			cardid: String(mirror.cardid),
			source: String(source.cardid),
			suit: mirror.suit,
			number: mirror.number,
			name: mirror.name,
			nature: mirror.nature,
			...(props ? { props } : {}),
			...(decorations && decorations.length ? { decorations } : {}),
		});
		cards.push(mirror);
	}
	return { entries, cards };
}

/** 用 infoCard 的缓存语义重建/取得一张镜像牌（客机、回放与回退路径）。 */
function resolveEntryCard(entry: BoundCardEntry, provided?: Map<string, Card>): Card {
	const id = String(entry.cardid);
	const given = provided?.get(id);
	if (given) return given;
	const created = get.infoCard([entry.suit, entry.number, entry.name, entry.nature, entry.cardid]);
	if (get.itemtype(created) === "card") return created as Card;
	// 非常规环境下的保底：init 会分配新 cardid，所以 id 必须在 init 之后再写。
	const fallback = ui.create.card();
	fallback.init([entry.suit, entry.number, entry.name, entry.nature]);
	fallback.cardid = entry.cardid;
	if (lib.cardOL) lib.cardOL[id] = fallback;
	return fallback;
}

/** 把一组 entries 落到某个玩家的手牌区（特殊区，带 gaintag）上。 */
function applyEntries(player: Player, tag: string, entries: BoundCardEntry[], provided?: Card[] | null): void {
	if (!entries || !entries.length) return;
	const byId = new Map<string, Card>();
	if (provided) {
		for (const card of provided) {
			if (card && card.cardid != null) byId.set(String(card.cardid), card);
		}
	}
	const cards: Card[] = [];
	for (const entry of entries) {
		if (!entry || entry.cardid == null) continue;
		const card = resolveEntryCard(entry, byId);
		if (entry.props) {
			for (const key in entry.props) {
				if (RESERVED_PROPS.has(key)) continue;
				(card as any)[key] = entry.props[key];
			}
		}
		(card as any)._cardid = entry.source;
		applyBoundCardDecorations(card, entry.decorations, { player, entry });
		cards.push(card);
	}
	if (cards.length) player.directgains(cards, false, tag);
}

/**
 * 统一的本地落地入口：录像 handler 与联机广播回调都走这里。
 * 不做任何录像记录与再广播，避免递归。
 */
export function receiveBoundCards(player: Player, message: BoundCardMessage, provided?: Card[] | null): void {
	if (!player || !message || typeof message !== "object") return;
	switch (message.op) {
		case "sync":
			removeGroupCards(player, message.tag);
			applyEntries(player, message.tag, message.entries, provided);
			break;
		case "add":
			applyEntries(player, message.tag, message.entries, provided);
			break;
		case "remove":
			removeCardsByIds(player, message.cardids);
			break;
		case "clear":
			removeGroupCards(player, message.tag);
			break;
		default:
			console.warn(`[WhichWay][boundCards] 未知的绑定牌消息: ${(message as any)?.op}`);
			return;
	}
	if (typeof ui.updatehl === "function") ui.updatehl();
}

/**
 * 记录 + 广播 + 本地落地。
 * 先 addVideo 再本地应用：标准 directgains 的录像会排在我们后面；
 * 回放时我们的 handler 先建好卡，后面 directgains 的 handler 会因卡片已在 hs 而自动跳过。
 */
function emit(player: Player, message: BoundCardMessage, cards: Card[] = []): void {
	installBoundCardVideoHandler();
	game.addVideo(BOUND_CARD_VIDEO_TYPE, player, message);
	game.broadcast(
		function (owner: Player, payload: BoundCardMessage, cardList: Card[]) {
			const api = (window as any)?.whichWay?.nonameEx?.customFuc?.gameUtils?.boundCards;
			if (api && typeof api.receive === "function") api.receive(owner, payload, cardList);
			else console.warn("[WhichWay][boundCards] 客机缺少 boundCards.receive 入口");
		},
		player,
		message,
		cards
	);
	receiveBoundCards(player, message, cards);
}

/**
 * 快照式同步：把 `player` 上该 tag 的全部镜像替换为 `sources` 对应的新镜像。
 *
 * - 自动清理旧镜像（不残留）并记录自定义录像 / 联机广播；
 * - `sources` 为空且当前没有旧镜像时完全不产生录像（避免初始化时写空事件）；
 * - 回放期间 / 联机客机上自动 no-op（由录像 handler / 宿主广播驱动）。
 */
function sync(player: Player, options: BoundCardBuildOptions): void {
	if (!player || !options || !options.tag) return;
	if (!canWrite()) return;
	const built = buildEntries(options);
	const existing = getGroupCards(player, options.tag);
	if (!built.entries.length && !existing.length) return;
	emit(player, { op: "sync", tag: options.tag, entries: built.entries }, built.cards);
}

/**
 * 追加式同步：给 `player` 的该 tag 再追加若干绑定镜像（不清理已有组）。
 */
function add(player: Player, options: BoundCardBuildOptions): void {
	if (!player || !options || !options.tag) return;
	if (!canWrite()) return;
	const built = buildEntries(options);
	if (!built.entries.length) return;
	emit(player, { op: "add", tag: options.tag, entries: built.entries }, built.cards);
}

/**
 * 细粒度移除：只移除 `player` 手牌/特殊区里与给定卡片同 cardid 的镜像。
 * 传空集合或都不属于该玩家时 no-op；否则记录 remove 事件。
 */
function remove(player: Player, cards: Card | Card[]): void {
	if (!player || !cards) return;
	if (!canWrite()) return;
	const list = Array.isArray(cards) ? cards : [cards];
	const current = new Set(player.getCards("hs"));
	const removed = list.filter(card => card && current.has(card));
	if (!removed.length) return;
	emit(player, { op: "remove", cardids: removed.map(card => String(card.cardid)) }, []);
}

/**
 * 细粒度清空：移除 `player` 上所有带 `tag` 的镜像牌。
 */
function clear(player: Player, tag: string): void {
	if (!player || !tag) return;
	if (!canWrite()) return;
	if (!getGroupCards(player, tag).length) return;
	emit(player, { op: "clear", tag }, []);
}

/** 读取某玩家当前所有带 `tag` 的绑定镜像（绕过回放/客机闸门，只读）。 */
function getBoundCards(player: Player, tag: string): Card[] {
	return getGroupCards(player, tag);
}

/** 读取镜像牌绑定的源牌 cardid（即镜像上的 `_cardid`）。 */
function getSourceId(card: Card): string | undefined {
	return (card as any)?._cardid != null ? String((card as any)._cardid) : undefined;
}

/**
 * 绑定牌系统入口。挂到 `gameUtils.boundCards`；
 * 同时经 `window.whichWay.nonameEx.customFuc.gameUtils.boundCards` 供联机广播回调使用。
 */
export const boundCards = {
	/** 录像自定义 content 类型 */
	videoType: BOUND_CARD_VIDEO_TYPE,
	/** 快照式同步（推荐：长期/临时镜像都直接用这个） */
	sync,
	/** 追加若干绑定镜像 */
	add,
	/** 按卡片移除指定镜像 */
	remove,
	/** 按 tag 清空某玩家的镜像 */
	clear,
	/** 读取玩家当前 tag 组的镜像 */
	get: getBoundCards,
	/** 取镜像的源牌 cardid（_cardid） */
	getSourceId,
	/** 注册可视化装饰器 */
	registerDecoration,
	/** 内部：录像 handler 与联机广播回调的落地入口，业务代码不要直接调 */
	receive: receiveBoundCards,
};

// 模块加载时先装一次；game.videoContent 尚未就绪时由 onBeforeContent 再补。
installBoundCardVideoHandler();
onBeforeContent({
	name: "WhichWayBoundCardVideoHandler",
	fn: () => {
		installBoundCardVideoHandler();
	},
});

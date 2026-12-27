/**
 * 绑定牌系统的类型定义。
 *
 * 写进录像 / 经 game.broadcast 发送的数据必须是可 JSON 序列化的普通值，
 * 不能存函数、DOM 节点或 Card 对象。
 */

/**
 * 一条可序列化的装饰描述。
 * `name` 必须已通过 `boundCards.registerDecoration` 注册。
 */
export interface BoundCardDecoration {
	name: string;
	data?: any;
}

/** 镜像牌的完整快照（录像 / 联机载荷）。 */
export interface BoundCardEntry {
	/** 镜像牌自身的 cardid（跨端重建用） */
	cardid: string;
	/** 源牌（真牌）的 cardid，写入镜像的 `_cardid` */
	source: string;
	suit: string;
	number: number;
	name: string;
	nature?: string;
	/** 额外写到镜像牌上的普通自有字段（可序列化；如 `_destroy` / `neihuamrfz`） */
	props?: Record<string, any>;
	/** 可序列化的装饰描述 */
	decorations?: BoundCardDecoration[];
}

/** `sync` / `add` 共用的源牌选项。 */
export interface BoundCardBuildOptions {
	/** 分组用的 gaintag */
	tag: string;
	/** 源牌列表，顺序即镜像在特殊区的顺序 */
	sources?: Card[];
	/**
	 * 写到每张镜像上的附加字段。
	 * 函数形式在构建快照时按 (源牌, 下标) 调用一次，返回值必须可序列化。
	 */
	props?: Record<string, any> | ((source: Card, index: number) => Record<string, any> | void);
	/**
	 * 逐卡的装饰描述。
	 * 函数形式在构建快照时调用一次；返回值会被写进录像 / 联机载荷，
	 * 回放与客机据此重新执行已注册的装饰器。
	 */
	decorate?: (source: Card, index: number) => BoundCardDecoration[] | void;
}

/** 装饰器执行时拿到的上下文。 */
export interface BoundCardDecorationContext {
	player: Player;
	entry: BoundCardEntry;
}

/** 写入录像 / 发给客机的消息。 */
export type BoundCardMessage = { op: "sync"; tag: string; entries: BoundCardEntry[] } | { op: "add"; tag: string; entries: BoundCardEntry[] } | { op: "remove"; cardids: string[] } | { op: "clear"; tag: string };

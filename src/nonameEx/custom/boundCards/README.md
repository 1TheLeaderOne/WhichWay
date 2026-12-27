# boundCards — WhichWay 绑定牌系统

用于统一管理「镜像牌 / 绑定牌」的生命周期：在特殊区生成指向源牌的副本（`_cardid`），
替换时清掉旧副本，并把同样的镜像状态写进录像回放与联机客户端。
入口：`gameUtils.boundCards`（`window.whichWay.nonameEx.customFuc.gameUtils.boundCards`）。

## 为什么需要它

- 无名杀录像回放只重放 `game.addVideo` 的 content；技能 `content` 不会重跑。
- `get.cardsInfo` 只存 `[suit, number, name, nature, cardid]`；`_cardid`、提示、装饰全丢。
- 回放开始会清空 `ui.cardPile`，依赖 `get.cards()` / `MutationObserver` 的实时重建拿不到真牌堆。
- 镜像的 `card.delete()` 不写录像，所以旧镜像会残留。
- 联机广播里的 Card 经 `get.cardInfoOL` 只保留 5 元组，`_cardid` 与提示也不会自动过网。

因此本系统给每次镜像变化写一条自定义录像事件（`whichWayBoundCards`），
并把同一份可序列化快照广播给客机；两边都用 `receive()` 重新落地。

## 边界（务必先读）

- **只保证新录制的录像**；旧录像没有绑定元数据，无法可靠恢复，不在修复范围内。
- 系统只管「镜像的创建 / 销毁 / 录像 / 回放 / 联机同步」；何时同步（observer、Proxy、trigger）仍由各技能原样触发。
- 公开写接口在回放中（`_status.video`）和联机客机（`game.online`）上 **自动 no-op**。
  这两个场景只能由录像 handler / 宿主广播驱动，否则回放时技能的 observer 会把回放刚恢复的牌又清掉。
- 调用方不要再自己对镜像做 `ui.create.card()` / `directgains()` / `.delete()`；统一走这里的 API。
- 回放/联机不保存函数：`props` 与 `decorate` 的返回值必须是普通可序列化数据。

## API

```ts
import { boundCards } from '../../nonameEx/custom/boundCards/index.ts';

// 快照式（推荐）：清掉该玩家 tag 组的旧镜像，换成 sources 的新镜像
boundCards.sync(player, {
	tag: 'shengweimrfz_pile',
	sources: get.cards(num, true),
	props: { _destroy: true },
	decorate: (_source, index) => [
		{ name: 'prompt', data: { text: `第${index + 1}张` } },
		{ name: 'invisableJiZhan' },
	],
});
```

| 方法 | 作用 |
| --- | --- |
| `sync(player, { tag, sources, props?, decorate? })` | 快照式同步：清旧 → 建新 → 记录/广播。`sources` 为空且旧组为空时不产生事件。 |
| `add(player, { tag, sources, props?, decorate? })` | 追加镜像（不清理已有组）。 |
| `remove(player, cards)` | 细粒度移除：按这些卡片的 `cardid` 从该玩家 `hs` 区删镜像并记录。 |
| `clear(player, tag)` | 清空该玩家带 `tag` 的镜像并记录。 |
| `get(player, tag)` | 读取该玩家当前 tag 组的镜像（只读）。 |
| `getSourceId(card)` | 读取镜像上的 `_cardid`（字符串）。 |
| `registerDecoration(name, fn)` | 按名注册装饰器，供回放/客机重建时使用。 |

- `props`：可以是对象，也可以是 `(source, index) => object`；会写到每张镜像上（`cardid` / `gaintag` 等保留字段不可覆盖）。
- `decorate`：`(source, index) => [{ name, data }]`；函数只在宿主构建快照时调用一次，之后存的是描述。
- `tag` 是分组用的 gaintag；同一玩家同一 tag 的所有镜像归为一组。
- 多玩家分组：多个玩家各自有镜像（如通讯塔）时，对每个玩家分别调用 `sync` / `add` / `clear`；系统的录制/广播按玩家分别发生。

### 内置装饰器

- `{ name: 'prompt', data: { text, id?, keepOnLeave? } }` → `whichWayTips.addPrompt(card, text, id, undefined, keepOnLeave)`；
  与原 `card.addPromptSJZX(text, id, keepOnLeave)` 等价。
- `{ name: 'invisableJiZhan' }` → `skillCustomFunc.invisableJiZhan(card, player)`（隐藏花色与数字）。

需要新的逐卡视觉时用 `boundCards.registerDecoration('xxx', (card, data, ctx) => { ... })` 注册；
`ctx = { player, entry }`。装饰器内部抛错只记录日志，不中断录像回放。

## 实现要点

- 自定义录像 content 类型：`whichWayBoundCards`；handler 在模块加载 / `onBeforeContent` 时安装到 `game.videoContent`。
- `sync/add` 的快照字段：镜像自身 `cardid`、源牌 `_cardid`（`source`）、牌面四元组、`props`、`decorations`。
- 宿主：`game.addVideo(...)` → `game.broadcast(...)` → 本地 `receive(...)`。
  客机的广播参数会经 `get.parsedResult` 把 Card 还原为同 cardid 的卡牌对象。
- 先写自定义事件、再调 `player.directgains(cards, false, tag)`（它仍会写一条 `directgains` 事件）。
  回放时自定义 handler 先建好牌，后一条 `directgains` handler 因卡片已在 `hs` 里而自动跳过，不会重复。
- `receive` 是录像 handler / 联机广播回调 / 本地落地的共用入口，不做记录也不广播。
- 联机客机与回放只通过 `receive` 改镜像；技能自己的 `init` / observer 在那种场景下触发的公开 API 会被闸门挡住。

## 迁移清单（10 个角色文件、13 处 `_cardid` 镜像创建点）

- 长期牌堆镜像：`char_1046_sbell2.ts`（圣聆初雪·圣威）、`char_1045_svash2.ts`（凛御银灰·幕治）、
  `char_4013_kjera.ts`（耶拉·圣侍）、`char_4134_cetsyr.ts`（魔王·断章）、`teleixiyamrfz.ts`。
- 临时镜像：`char_2026_yu.ts`、`char_4172_xingzh.ts`、`char_445_wscoot.ts`、`puruisaisimrfz.ts`、`char_4236_tmslot.ts`。

## 已知限制

- 旧录像不兼容（原因见上）。
- `chooseFakeCard` / `Card.copy()` 的 `_cardid` 是引擎假牌语义，不属于本系统的镜像牌组，不要混用。
- 联机正确性要求宿主与客机上的快照按同一顺序应用；`sync/add` 的 `sources` 顺序就是特殊区顺序。

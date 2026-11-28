/**
 * 无名杀事件（GameEvent）选项参数的补充声明。
 *
 * 本体在 `apps/core/noname/library/element/Player/type.d.ts` 里为每个 `player.chooseXxx()`
 * 定义了一个 `EventXxxParams` 接口，但**只声明了部分字段**。本文件通过 TypeScript 的
 * 「模块增强（declaration merging）」在原接口上补齐 `content.ts` 里**确实会被读取**、
 * 而原声明中没有的字段，不改动本体任何文件。
 *
 * 判定口径（与 `content.ts` 逐行核对）：
 *
 * 1. **只收「content 里只读、从未被内部赋值」的 `event.xxx`**：
 *    这类字段只能由调用方通过参数对象 / `.set()` 提供，才是真正的「输入参数」。
 * 2. **`GameEvent` 类已有的成员不收**：`result` / `cards` / `card` / `targets` /
 *    `skill` / `player` / `num` / `ai` / `forced` / `custom` / `_aiexclude` /
 *    `directHit` / `nature` / `unreal` / `responded` 等（见
 *    `apps/core/noname/library/element/gameEvent.ts` 的类字段）。它们本来就是事件对象上
 *    的成员，Params 通过 `Object.assign` 落到事件上，声明在 Params 里没有意义。
 * 3. **引擎内部字段一律不收**（下划线开头，或纯属分步/同步机制）：
 *    `_args` / `_set` / `_sendskill` / `_result` / `_aiexcludeclear` / `_triggeronly` /
 *    `_global_waiting` / `_targets`（虽有声明，注释已标明由工厂写入） / `redo` / `goto` /
 *    `resume` / `backup` / `finish` / `send` / `sendAsync` / `isMine` / `isOnline` /
 *    `getParent` / `getTrigger` / `trigger` / `time` / `settleed` / `choosing` /
 *    `switchToAuto` / `isPlayingAnimation` / `waitingForTransition` / `lose_map` /
 *    `losing_map` / `gaining_map` / `vcard_cards` / `gaintag_map` / `relatedLose` /
 *    `updatePile` / `next` / `node` / `insert_card` 等。
 * 4. **列了但标注「由引擎写入」的少数派**：`sortcard` / `cardChooseAll` / `_targets` /
 *    `vcard_map` / `addedTarget(s)` 等，本意是让「在事件回调里读它们」也不报错；
 *    每个字段的注释都注明了实际归属，不要误以为都需要自己传。
 *
 * 已知限制：
 *
 * - `EventChooseToMoveNewParams` 在本体是 **type alias**（`= ChooseBase`），
 *   而 type alias 不参与声明合并，无法原位扩充 —— 见文件末尾的
 *   `ChooseToMoveNewParamsFull`。
 * - `EventDiscardPlayerCardParams` 是 `EventChoosePlayerCardParams` 的别名，
 *   对后者的扩充会自动作用到它。
 *
 * 用法：本文件放在扩展的 `typings/` 下即可全局生效（扩展 `tsconfig.json` 的
 * `include` 覆盖了该目录），无需在业务代码里 import。
 *
 * @module
 */

import type { Card, GameEvent, Player, VCard } from "@/library/element";
import type { ChooseBase } from "@/library/element/Player/type.d";

declare module "@/library/element/Player/type.d" {
	/**
	 * 联机选择倒计时可以被逐个事件覆盖：
	 * 传数字时，事件开始时把 `lib.configOL.choose_timeout` 临时改成本值，
	 * 同时把旧值存进 `event.time`（结束时由引擎/模式自行还原）。
	 *
	 * 仅在 `_status.connectMode` 且非主机（`!game.online`）时生效。
	 *
	 * 用于「这个选择需要思考很久，多给点时间」的场合。
	 */
	type ChooseTimeOverride = number;

	/**
	 * 所有 `player.chooseXxx()` 参数对象的公共基类（本体已声明）。
	 *
	 * 这里补上 `content.ts` 里**几乎所有** `chooseXxx` 都会读取、
	 * 但本体没写进 `ChooseBase` 的字段：`hsskill`。
	 */
	export interface ChooseBase {
		/**
		 * 隐藏技能标记：值为某个技能名时，若该技能在 `_status.prehidden_skills` 里
		 * 且事件**非 `forced`**，引擎会直接当作「因隐藏技能而放弃本次选择」处理
		 * （各 `chooseXxx` 的 content 首步几乎都是这段判断）。
		 *
		 * 本体由 `character/jsrg`、`character/offline`、`character/xianding` 等技能
		 * 通过 `next.set("hsskill", evt.skill)` 传入，避免「技能已隐藏却还在询问」。
		 */
		hsskill?: string;
	}

	// #region 基础选择：chooseControl / chooseBool / chooseNumbers
	export interface EventChooseControlParams {
		/**
		 * 把 `choiceList` 渲染成一列「选项」按钮时，是否在每项前面加上「选项一：」这类序号前缀。
		 *
		 * 仅在**没有传 `controls`**、且传了 `choiceList`（并最终走
		 * `event.choiceList` 分支）时生效。
		 *
		 * 显式传 `false` 隐藏序号前缀 —— 本体 `library/skill.js` 里大量
		 * `.set("displayIndex", false)` 就是干这个的。默认（`undefined`）显示。
		 *
		 * @example
		 * player.chooseControl().set("choiceList", ["摸一张牌", "弃一张牌"]).set("displayIndex", false);
		 */
		displayIndex?: boolean;

		/**
		 * 「把某张牌插到这些牌之间的第 N 个位置」用的排序选项。
		 *
		 * 不传 `controls` / `choiceList` 时，引擎据它自动生成序号选项：
		 * 选项数 = `sortcard.length + 1`（`sorttop` 为 true 时为 `+2`），
		 * 并额外把 `sortcard` 里的牌展示在对话框里（`dialog.addSmall`）。
		 *
		 * 结果里的 `index` 就是插入位置，`index > sortcard.length` 表示放到牌堆底。
		 *
		 * 本体 `character/diy/skill.js` 的置顶/置底结算即此用法：
		 *
		 * @example
		 * ```ts
		 * const result = await player.chooseControl().set("sortcard", cards.slice()).set("tosort", card).forResult();
		 * cards.splice(result.index, 0, card); // index === cards.length 时等价于放牌堆底
		 * ```
		 */
		sortcard?: Card[];

		/**
		 * 与 `sortcard` 搭配：为 true 时把「牌堆顶」也算进选项里。
		 *
		 * 影响 `sortnum`：默认 `2`（多一个「牌堆底」项），为 true 时变成 `1`
		 * —— 即不再提供牌堆底，最后一项变成牌堆顶。
		 *
		 * 本体没有调用方使用它，属于引擎预留的排序变体。
		 */
		sorttop?: boolean;

		/**
		 * 与 `sortcard` 搭配：要放置的那张牌（或牌名）。
		 *
		 * 会追加到提示语末尾：`prompt + "放置" + get.translation(tosort)`，
		 * 即「选择一个位置放置【杀】」。
		 */
		tosort?: string;

		/**
		 * 「整理技能」模式：为 true 时，若玩家的**未明置技能**（`player.hiddenSkills`）中
		 * 有出现在 `controls` 里的项，会自动选中它并立即返回结果（不再弹框）。
		 *
		 * 由 `content.ts` 的「选择下一个触发的技能」流程
		 * （`currentPlayer.chooseControl(skillsToChoose).set("arrangeSkill", true)`）使用。
		 */
		arrangeSkill?: boolean;

		/**
		 * 仅在使用 `dialogcontrol`（选项直接渲染在对话框里）时生效：
		 * 追加到对话框里的额外内容数组，逐项判断 —— 是牌数组则 `dialog.addSmall`，
		 * 否则 `dialog.add`，最后再补一个 `.placeholder.slim` 占位。
		 *
		 * 本体暂无调用方，属于引擎预留。
		 */
		addDialog?: any[];

		/**
		 * 唯一选项直选：为 true 且**排除 `cancel2` 后只剩 1 项**时，直接采用该项作为结果，
		 * 不弹选项条（结果里同样带 `links: get.links([controls[0]])`）。
		 *
		 * 判定逻辑是 `(event.direct && controls.length == 1) || event.forceDirect` ——
		 * 注意 `forceDirect` 这一支**不看长度**，所以即使有多个选项也会直接取第一个。
		 *
		 * `seperate`（分离式选项条）与普通选项条两个分支里都会先判断它。
		 */
		direct?: boolean;

		/**
		 * 强制直选：为 true 时**无条件**直接采用 `controls[0]` 作为结果，不弹选项条。
		 *
		 * 与 {@link EventChooseControlParams.direct} 的区别：`direct` 还要求只剩 1 项。
		 * 本体由 `content.ts` 的 `chooseToUse` / `chooseToRespond` 内部写入
		 * （`dialog.forceDirect` → `next.forceDirect = true`），业务代码很少直接传。
		 */
		forceDirect?: boolean;

		/**
		 * `prompt2` 是否**居中**显示。
		 *
		 * 引擎默认只在 `prompt2` 较短（`length <= 20`）时居中；传 `true` 可强制居中，
		 * 用于较长的次要提示。本体 `mode/guozhan` 的 `rest.js` 有实际使用。
		 */
		centerprompt2?: boolean;
	}

	export interface EventChooseBoolParams {
		/**
		 * 自定义对话框的构造参数数组（`ui.create.dialog.apply` 的参数形式）。
		 *
		 * 仅在未传现成 `dialog` 时生效；创建后立即打开，取代默认的 `prompt` 文本对话框。
		 * 与 `prompt` / `prompt2` 互斥（有 `createDialog` 时不再用它们建框）。
		 */
		createDialog?: any[];

		/**
		 * 仅在同时传了 `createDialog` 时生效：给对话框里的**每个按钮**加上 `selectedx` 类，
		 * 视觉上等同于「全部预先选中」（见 `content.ts` 的 `chooseBool` 首步）。
		 *
		 * 本体 `character/offline/skill/offline_star.js` 有实际使用。
		 */
		dialogselectx?: boolean;

		/**
		 * 常用技能标记：**技能名字符串**（不是布尔）。
		 *
		 * 若该技能在 `lib.config.autoskilllist`（玩家设置的「自动发动」清单）里，
		 * 则直接视为「确定」，连对话框都不弹（`ui.click.ok()` 后立即返回）。
		 *
		 * 本体由 `content.ts` 的 `createTrigger` 在 `checkFrequent(info)` 命中时
		 * 写入 `next.set("frequentSkill", event.skill)`；业务代码也可自行传入以实现「记住选择」。
		 *
		 * ⚠️ 这是 `chooseBool` **独有**的行为（其它 `chooseXxx` 不读它）。
		 */
		frequentSkill?: string;
	}

	export interface EventChooseNumbersParams {
		/** 覆盖本次联机选择的倒计时（秒），见 {@link ChooseTimeOverride} */
		chooseTime?: ChooseTimeOverride;

		/**
		 * 自定义每个数字选项的显示文本。
		 *
		 * 传字符串时支持两个占位符：`#` → 该选项的数字本身，`$` → 该数字的中文写法
		 * （`get.cnNumber(num, true)`）；传函数时以 `(num, index)` 调用，返回 HTML 字符串。
		 *
		 * @example
		 * player.chooseNumbers("选择数值", [1, 2, 3]).set("optprompt", "第#项（#$）");
		 */
		optprompt?: string | ((num: number, index: number) => string);
	}
	// #endregion

	// #region 选牌 / 选目标 / 选牌+选目标
	export interface EventChooseCardParams {
		/**
		 * 跳过交互，直接给出结果：传入的牌数组会被 `slice(0)` 复制一份作为 `result.cards`。
		 *
		 * 结果固定是 `{ buttons: [], cards, targets: [], confirm: "ok", bool: true, links: [] }`
		 * —— 注意 `links` 恒为空，需要原牌对应关系时请自行比对 `cards`。
		 *
		 * 与 `forced` 不同：`forced` 只是禁止取消（仍要玩家点选），`directresult` 完全不弹框。
		 * 另外 `glow_result` 的高亮会被跳过（`content.ts` 里显式判断了 `!event.directresult`）。
		 */
		directresult?: Card[];

		/**
		 * 覆盖引擎的「自动选择」判定函数。
		 *
		 * 引擎每次进入选择前会调用 `event.autochoose()`，返回 true 时不再弹框、直接取满足条件的牌。
		 * 本体 `player.js` 会挂一个默认实现（`forced` + 数量固定 + 无 `complexCard` /
		 * `complexSelect` / `filterOk` 时才为 true），传自定义函数可改写该行为。
		 */
		autochoose?: () => boolean;

		/**
		 * 对话框底部逐条追加的提示文字（字符串数组），每条 `dialog.add` 一行。
		 *
		 * 与 `prompt2` 的区别：`prompt2` 是一整段文本，`promptx` 是**多条**独立行。
		 */
		promptx?: string[];

		/**
		 * 完全接管 AI 选牌：返回 `Partial<Result>` 直接作为结果，跳过 `ai` 打分。
		 *
		 * `ai` 只负责打分（`ai.basic.chooseCard` 挑最高分），`processAI` 则直接给出结果。
		 */
		processAI?: () => Partial<Result>;

		/**
		 * 「全选 / 反选」按钮的实例（`ui.create.buttonChooseAll()` 的返回值）。
		 *
		 * 只在 `allowChooseAll` 为 true 且引擎成功创建了全选按钮时才存在；
		 * 本函数在收尾时用它把按钮一并关闭。**使用者不需要传**。
		 */
		cardChooseAll?: HTMLElement;
	}

	export interface EventChooseTargetParams {
		/**
		 * 完全接管 AI 选目标：返回 `Partial<Result>` 作为结果，跳过 `ai` 打分。
		 */
		processAI?: () => Partial<Result>;

		/**
		 * 结果回调：玩家/AI 确认选择后、事件收尾前，以 `event.onresult(result)` 调用。
		 * 常用于「选完就立刻结算」而不必 `await` 之后在处理。
		 */
		onresult?: (result: Result) => void;

		/**
		 * 非本机玩家（`!isMine()`）在 AI 代选出结果后，是否自动延迟一小段时间再收尾，
		 * 让本地玩家看清 AI 的选择。
		 *
		 * 传 `true` 用默认延迟；传数字则作为延迟毫秒数（`game.delayx(num)`）。
		 */
		autodelay?: boolean | number;

		/**
		 * 选择结束后给被选中的角色加 `target` 高亮类；传 `false` 关闭。
		 * 默认在 `result.bool` 为 true 时高亮。
		 */
		animate?: boolean;

		/**
		 * 自定义对话框的构造参数（与 `ui.create.dialog.apply(this, createDialog)` 兼容的数组）。
		 *
		 * 仅在**本机（`isMine()`）**、且未通过 `dialog` 传现成对话框时生效：
		 * 引擎用它在选目标前创建对话框，取代默认的「请选择」提示。
		 *
		 * 与 `chooseButtonTarget` 的差异：那边是「按钮+目标」同屏，这里是**只**选目标，
		 * 所以这里没有 `dialogdisplay`，也不会在非本机客户端显示。
		 */
		createDialog?: any[];
	}

	export interface EventChooseCardTargetParams {
		/**
		 * 完全接管 AI 选牌+选目标：返回 `Partial<Result>` 作为结果，跳过 `ai1` / `ai2`。
		 */
		processAI?: () => Partial<Result>;

		/**
		 * 「全选 / 反选」按钮实例，收尾时会被关闭。**使用者不需要传**。
		 */
		cardChooseAll?: HTMLElement;

		/**
		 * 选择结束后给选中角色加 `target` 高亮类；传 `false` 关闭。
		 */
		animate?: boolean;
	}

	export interface EventChooseButtonTargetParams {
		/**
		 * 即使在 `isMine()` 为 false 的客户端也把对话框显示出来（默认非本机不显示）。
		 * 多端联机时用于让旁观端也看到同一份按钮。
		 *
		 * 注意：只影响**显示**。选择逻辑、AI 与结果同步仍只在 `isMine()` 的客户端执行。
		 */
		dialogdisplay?: boolean;

		/**
		 * 为 true 时，在本机客户端的 `#control` 栏里额外挂一个「隐藏窗口 / 显示窗口」按钮，
		 * 让玩家可以临时收起按钮对话框。仅在本机（`isMine()`）生效。
		 *
		 * 工厂里默认值是 `true`：`if (next.canHidden == undefined) next.canHidden = true;`
		 * —— 所以想**关掉**这个按钮必须显式传 `false`。
		 */
		canHidden?: boolean;

		/**
		 * 完全接管 AI 的「选按钮 + 选目标」：返回 `Partial<Result>`，跳过 `ai1` / `ai2`。
		 */
		processAI?: () => Partial<Result>;

		/**
		 * 确认前的兜底过滤：AI 选完按钮与目标后调用，返回 false 则视为本次选择不成立（走取消分支）。
		 */
		filterOk?: () => boolean;

		/**
		 * 选择结束后给选中角色加 `target` 高亮类；传 `false` 关闭。
		 */
		animate?: boolean;

		/**
		 * 自定义对话框的构造参数数组（`ui.create.dialog.apply` 的参数形式）。
		 *
		 * 引擎会先给它追加 `"hidden"` 参数再创建，并在事件结束时自动关闭。
		 * 与 `dialog` 二选一：传了现成 `dialog` 时本项不生效。
		 */
		createDialog?: any[];
	}

	export interface EventChooseButtonParams {
		/**
		 * 在非本机客户端也显示对话框（默认只在 `isMine()` 的客户端显示）。
		 */
		dialogdisplay?: boolean;

		/**
		 * 强制直选：不弹选项条，直接把唯一/首个按钮当结果返回。
		 *
		 * 判定逻辑是 `(event.direct && num == selectButton[0]) || event.forceDirect`
		 * —— 后半个条件是**无条件**的，所以即便按钮数量与 `selectButton` 不匹配也会直选。
		 */
		forceDirect?: boolean;

		/**
		 * 确认前的兜底过滤：AI 选完按钮后调用，返回 false 则视为本次选择不成立（走取消分支）。
		 */
		filterOk?: () => boolean;

		/**
		 * 在所有选择结算完毕、事件即将结束时调用（在 `callback` 之前）。
		 * 常用于恢复被本事件临时改动过的 UI。
		 */
		onfree?: () => void;
	}
	// #endregion

	// #region choosePlayerCard / discardPlayerCard / gainPlayerCard
	export interface EventChoosePlayerCardParams {
		/**
		 * 跳过交互直接给出结果：与 {@link EventChooseCardParams.directresult} 类似，
		 * 但这里 `cards` 与 `links` **都是这份数组的副本**（不像 chooseCard 的 links 为空）。
		 */
		directresult?: Card[];

		/** 选择/拿牌成功（`result.bool` 为 true）且非联机时，用该技能名（或数组展开）写 `player.logSkill` */
		logSkill?: string | string[];

		/** 为 true 时在结算前画一条从自己到目标的绿色指示线。默认 false。 */
		boolline?: boolean;

		/**
		 * 只做「给出/弃置」的动画，不真正结算：为 true 时跳过 `player.gain` / 弃牌处理，
		 * 仅调用 `$giveAuto` 之类的表现函数。
		 */
		chooseonly?: boolean;

		/**
		 * 为 `false` 时不用引擎默认动画，改由本事件自己调 `$giveAuto` 播一遍
		 * （并可选地置 `next.visible`）。默认 `undefined`（走动画事件）。
		 */
		delay?: boolean;
	}

	export interface EventGainPlayerCardParams {
		/** 本次获得牌的 gaintag，会 `addArray` 到 `event.done.gaintag` 上 */
		gaintag?: string[];
	}

	export interface EventChooseCardOLParams {
		/**
		 * 联机选牌的 AI 兜底：当某位玩家掉线 / 超时未响应时，以
		 * `event.aiCard(target)` 的形式为该玩家产出一个结果（默认返回 `{ bool: false, cards: [] }`）。
		 */
		aiCard?: (target: Player) => Partial<Result>;
	}
	// #endregion
}

// #region chooseToXxx：选牌后立即结算
declare module "@/library/element/Player/type.d" {
	export interface EventChooseToUseParams {
		/**
		 * 取消**不重试**：默认情况下 AI 放弃技能（`ui.click.cancel`）后，引擎会把该技能加进
		 * `event._aiexclude` 并 `event.redo()` 重来一次，让 AI 换个技能 / 换张牌再试；
		 * 传 `true` 则直接取消收尾，不再重试。
		 *
		 * ⚠️ 它**不是**「不还原技能备份」的意思 —— 名字有歧义，实际语义以上面为准。
		 * 本体 `library/skill.js` 里 `.set("norestore", true)` 都是这个用途。
		 */
		norestore?: boolean;

		/**
		 * 事件 id：用于给「同一个技能/牌的多次子事件」做串联。
		 *
		 * 传了它时，引擎创建子事件后会置 `next._parent_id = event.id`
		 * （`content.ts` 的两处：预选 `chooseButton` 与 `chooseCard` 分支）。
		 * 不传则不做任何透传。
		 */
		id?: string;

		/**
		 * AI 放弃（取消）后的额外停顿：为真值且 `result.bool` 为 true 时，
		 * 在 `ui.click.cancel()` 之后 `await game.delayx()`，让本地玩家看清 AI 放弃的过程。
		 *
		 * 注意它**不接受毫秒数**：`content.ts` 里是无参调用 `game.delayx()`，
		 * 传任何真值效果都一样。
		 */
		aidelay?: boolean;
	}

	export interface EventChooseToRespondParams {
		/**
		 * 覆盖「自动放弃应答」判定：返回 true 时**直接判为不出**（`result = { bool: false }`），
		 * 连对话框都不弹。
		 *
		 * 仅在**非联机**（`!_status.connectMode`）且开启了 `lib.config.skip_shan` 时才会被调用。
		 * 本体用它实现「跳过询问是否出闪」（`lib.filter.autoRespondShan`）。
		 *
		 * ⚠️ 返回 true 表示**不响应**，与 `chooseCard` 的同名参数（返回 true = 自动选中）语义相反。
		 */
		autochoose?: () => boolean;

		/**
		 * 选牌阶段的 AI 打分函数（`ai.basic.chooseCard`）；未传时退回使用 `ai`。
		 * 与 `ai` 同时存在时**优先用 `ai1`**（`event.ai1 || event.ai`）。
		 */
		ai1?: (card: Card) => number;

		/**
		 * 选目标阶段的 AI 打分函数（`ai.basic.chooseTarget`）；未传时该阶段不做额外评分。
		 */
		ai2?: (target: Player) => number;

		/** 语义同 {@link EventChooseToUseParams.norestore} */
		norestore?: boolean;

		/**
		 * AI 应答成功（`result.bool` 为 true）后的额外停顿：真值时 `game.delayx()` 一次，
		 * 让本地玩家看清 AI 打出了什么。**不接受毫秒数**（无参调用）。
		 */
		aidelay?: boolean;

		/** 结果回调，以 `event.onresult(result)` 在收尾前调用 */
		onresult?: (result: Result) => void;

		/**
		 * 应答日志所用的技能名（数组时取首个）：在结果没有 `result.skill` 时，
		 * 引擎用它 `get.info` 取技能信息并写日志。
		 */
		logSkill?: string | string[];

		/** 打出时是否播放动画，默认 true */
		animate?: boolean;

		/**
		 * 为 true 时，打出的牌**不进入处理区排序**：
		 * 后续 `respond` 子事件也会被置 `noOrdering`，牌不会被丢进 `ui.ordering`。
		 * 用于「不需要给牌排序、直接落定」的场合。
		 */
		noOrdering?: boolean;
	}

	export interface EventChooseToGiveParams {
		/**
		 * 跳过交互直接给出要给的牌：`result.cards` 会被设成它。
		 * 语义同 {@link EventChooseCardParams.directresult}。
		 */
		directresult?: Card[];

		/** 对话框底部逐条追加的提示行，语义同 {@link EventChooseCardParams.promptx} */
		promptx?: string[];

		/** 完全接管 AI 选牌，语义同 {@link EventChooseCardParams.processAI} */
		processAI?: () => Partial<Result>;

		/** 「全选 / 反选」按钮实例，收尾时关闭。**使用者不需要传** */
		cardChooseAll?: HTMLElement;

		/** 选完后高亮结果牌（仅在非 `directresult` 时生效） */
		glow_result?: boolean;

		/** 给牌时打出的技能日志名（字符串或数组） */
		logSkill?: string | string[];

		/** 非本机玩家在 AI 代选后自动延迟收尾；数字可指定毫秒数 */
		autodelay?: boolean | number;

		/** 为 true 时在给牌前画一条从自己到目标的绿色指示线。默认 false（不画）。 */
		boolline?: boolean;

		/** 本次获得牌的 gaintag，会加到 `event.done.gaintag` 上 */
		gaintag?: string[];

		/**
		 * 是否「明牌交付」：
		 * - `delay !== false` 时决定 `done.animate`：true → `"give"`，否则 `"giveAuto"`；
		 * - `delay === false` 时直接调 `$give`（true）或 `$giveAuto`（false），
		 *   且 true 时还会额外置 `done.visible = true`（牌对所有人可见）。
		 *
		 * 默认 `undefined`，等价于 `false`（自动按可见性处理）。
		 */
		visibleMove?: boolean;

		/** 拿到 `done` 事件后是否延迟，见 `player.gain` 同名参数 */
		delay?: boolean;
	}

	export interface EventChooseToDiscardParams {
		/**
		 * 覆盖「自动弃牌」判定：返回 true 时直接按条件弃牌、不弹框。
		 * 本体 `player.js` 会挂默认实现（`forced` + 固定数量 + 无复杂过滤时才为 true）。
		 */
		autochoose?: () => boolean;

		/** 完全接管 AI 选牌，语义同 {@link EventChooseCardParams.processAI} */
		processAI?: () => Partial<Result>;

		/** 「全选 / 反选」按钮实例，收尾时关闭。**使用者不需要传** */
		cardChooseAll?: HTMLElement;

		/** 非本机玩家在 AI 代选后自动延迟收尾；数字可指定毫秒数 */
		autodelay?: boolean | number;

		/** 弃牌时打出的技能日志名（字符串或数组） */
		logSkill?: string | string[];

		/** 传给后续 `discard` / `lose` 事件的 `delay`，控制弃牌动画是否等待 */
		delay?: boolean;
	}

	export interface EventChooseDrawRecoverParams {
		/** 结果日志所用的技能名（字符串或数组），用于 `player.logSkill` */
		logSkill?: string | string[];
	}

	export interface EventDiscoverCardParams {
		/**
		 * 候选牌池，三种形态都会走 `randomGets(num)` 随机抽 `num` 张：
		 * - 字符串 / 函数：先 `get.inpile(list)`（如 `"基本"`、`"trick"`），再随机抽；
		 * - 数组：直接 `list.randomGets(num)`；
		 * - 其它可迭代对象：转成数组后随机抽。
		 *
		 * 抽到的是牌名字符串时走 `chooseVCardButton`，是牌对象时走 `chooseCardButton`。
		 */
		list?: string | string[] | (() => string[]);
	}

	export interface EventChooseUseTargetParams {
		/**
		 * 传 `false` 时把 `card` 当作**实体牌**处理（置 `card.isCard = true`），
		 * 即不把它视为「`get.autoViewAs` 出来的虚拟牌」。
		 *
		 * 典型用途：某技能真的要「使用一张虚拟牌」而不是「使用一张牌的视为效果」时，
		 * 置 `card.isCard = true` 可以让日志与语音按实体牌走。
		 * 默认 `undefined`（保持视为牌语义）。
		 */
		viewAs?: boolean;


		/**
		 * 使用牌时的额外回调：以 `oncard(card, player)` 在真正使用前调用。
		 * 引擎会把它透传给内部的 `useCard` 事件。
		 */
		oncard?: (card: Card | VCard, player: Player) => void;

		/** 使用后打出的技能日志名（字符串或数组） */
		logSkill?: string | string[];
	}
	// #endregion

	// #region 移动 / 使用 / 响应：底层事件
	export interface EventMoveCardParams {
		/** 移动时不进入判定区（跳过 `judge` 相关处理） */
		nojudge?: boolean;
	}
	// #endregion

	export interface EventUseCardParams {
		/** 使用牌时是否播放卡牌音效；传 `false` 静音 */
		audio?: boolean;

		/** 是否播使用动画，传 `false` 跳过；`animate === false` 时连指示线一起跳过 */
		animate?: boolean;

		/** 是否播「打出去」的飞牌动画，传 `false` 跳过（与 `animate` 独立） */
		throw?: boolean;

		/**
		 * 是否给目标画指示线：`line === false` 时不仅不画线，还会连同目标动画一起跳过
		 * （`content.ts` 的 `_playTargetAnimation` 首行判 `animate == false || line === false || hideTargets`）。
		 */
		line?: boolean;

		/**
		 * 是否为「额外指定的目标」：单牌多目标（`singleCard` + `filterAddedTarget`）时，
		 * 引擎逐个目标结算会把当前追加目标放在这里，并把它之后的放进 `addedTargets`。
		 */
		addedTarget?: Player;

		/** 上面 `addedTarget` 之后的其余追加目标（引擎在多次结算时逐段填充） */
		addedTargets?: Player[];

		/** 使用牌时的回调：以 `oncard(card, player)` 在使用开始阶段调用 */
		oncard?: (card: Card | VCard, player: Player) => void;

		/** 为 false 时不累加技能使用次数（`stat.allSkills`），默认累加 */
		addSkillCount?: boolean;

		/**
		 * 由**技能自行置位**：表示本次使用「所有目标都被排除」，于是不进入逐目标结算、
		 * 直接走「无目标」分支（只结算一次 `useCard` 本身）。
		 *
		 * 本体 `character/offline|old|sp2` 等技能在 `useCard0` 后 `evt.all_excluded = true`。
		 */
		all_excluded?: boolean;

		/**
		 * 为 `false` 时跳过本次使用过程中的所有 `game.delayx()` 停顿
		 * （目标动画后、结算后、飞牌结束后各有一处判断）。
		 *
		 * 注意是**布尔开关**，不是毫秒数：传任何非 `false` 的值都等同于「照常延迟」。
		 */
		delayx?: boolean;

		/**
		 * 结算前预置的「上一阶段结果」，在多目标拆分结算时透传给下一个 `useCard` 子事件
		 * （`next.preResult = event.preResult`）。
		 *
		 * 本体由卡牌技能写入 `event.getParent().preResult = dialog.videoId` 这类形式使用。
		 */
		preResult?: any;

		/**
		 * 追加目标前的原始目标快照（`next._targets = next.targets.slice(0)`）。
		 * 由 `player.js` 的 `useCard` 工厂写入，拆分多目标结算时透传，业务代码不需要传。
		 */
		_targets?: Player[];

		/**
		 * 已取消本次使用：由**技能**在 `useCard0` 后置 `true` 表示「这次使用作废」。
		 * 置位后引擎不再继续逐目标结算、也不再走后续延时。
		 */
		cancelled?: boolean;

		/**
		 * 为 true 时，使用结算的最后阶段调用 `player.logAi(targets, card)`，
		 * 让 AI 的「为什么用这张牌」写进 AI 日志。
		 *
		 * 本体由 `player.js` 的 `useCard` 工厂依据卡牌信息的 `postAi(targets)` 自动置位。
		 */
		postAi?: boolean;
	}

	export interface EventDrawParams {
		/**
		 * 摸牌数下限：若传了 `num` 但小于它，会被抬到 `minnum`。
		 * 用于「摸到至少 N 张」的场景（如 `attachDraw` 后补足）。
		 */
		minnum?: number;

		/**
		 * 是否写摸牌日志。默认写；显式传 `false` 可跳过日志。
		 *
		 * 注意：这里的默认值是 `event.log != false`（见 `content.ts` 的 `draw`），
		 * 与 `player.gain` 那套「按 animate 推导 log」的规则不同。
		 */
		log?: boolean;

		/**
		 * 把「其他牌堆」里的牌一并加入本次摸牌：
		 * `(num: number) => Card[]`，引擎会把返回值 `addArray` 进摸到的牌里。
		 * 与 `otherPile` 不同，这里是直接给结果。
		 */
		otherGetCards?: (num: number) => Card[];

		/** 是否播放摸牌动画，默认 true（`nodelay` 会把它置为 false） */
		animate?: boolean;

		/**
		 * 为 true **且** `animate === false` 时，改用 `player.$draw(cards.length)`
		 * 播「飞入手牌」的动效（`nodelay` 会同时置 `animate = false` 与 `$draw = true`）。
		 */
		$draw?: boolean;
	}

	export interface EventLoseToDiscardpileParams {
		/** 是否写日志，默认 true；传 `false` 不写 */
		log?: boolean;

		/**
		 * 插入到弃牌堆的指定位置：**函数** `(event, card) => Node | null`，
		 * 返回值直接作为 `position.insertBefore(card, ...)` 的参照节点
		 * （返回 `null` 等价于插到最前面）。
		 *
		 * ⚠️ 传数字会在运行时崩（`insert_index` 被当函数调用）。
		 *
		 * @example
		 * ```ts
		 * player.loseToDiscardpile({ cards }).set("insert_index", () => ui.cardPile.firstChild);
		 * ```
		 */
		insert_index?: (event: GameEvent, card: Card) => Node | null;
	}

	export interface EventRespondParams {
		/** 为 false 时跳过技能使用次数累加（`addSkillCount !== false` 才累加） */
		addSkillCount?: boolean;

		/** 是否播「打出去」的飞牌动画，传 `false` 跳过 */
		throw?: boolean;
	}

	export interface EventGainParams {
		/**
		 * 由 `lose` 事件反向调用时使用：控制是否记录 `lose_map`。
		 * 传 `false` 表示「这不是一次真正的失去」，不参与后续的 `getlx` 统计。
		 */
		getlx?: boolean;

		/**
		 * 知情者：获得后给每张牌 `addKnower(knowers)`，即指定哪些角色知道这张牌的身份。
		 * 用于「暗牌」体系。
		 */
		knowers?: Player | Player[];
	}

	export interface EventLoseParams {
		/**
		 * 是否播放失去牌的动画，传 `false` 跳过
		 * （与 `animate` 的字符串形态（如 `"give"`）互相独立）。
		 */
		animate?: boolean | string;

		/**
		 * 插入到 `position` 的指定位置：**函数** `(event, card) => Node | null`，
		 * 返回值作为 `position.insertBefore(card, ...)` 的参照节点。
		 *
		 * ⚠️ 传数字会在运行时崩（被当函数调用）。
		 * 与 `insert_card` 的区别：`insert_card` 固定插到最前面，`insert_index` 可自定义位置。
		 */
		insert_index?: (event: GameEvent, card: Card) => Node | null;

		/**
		 * 关联事件：供 `orderingDiscard` 等下游通过 `event.relatedEvent` 回溯
		 * 「这次失去是谁引起的」。一般由引擎写入。
		 */
		relatedEvent?: GameEvent;

		/**
		 * 真实牌 → 它当前作为的视为牌（`Map<Card, VCard>`），由 `content.ts` 的 `lose`
		 * 在扫描装备区 / 判定区时**自己 `set` 进去**（配合 `vcard_cards` / `vcard_map`）。
		 *
		 * 这是引擎内部产物，调用方不需要传；声明在此是为了在事件回调里读取时不报错。
		 */
		vcard_map?: Map<Card, VCard>;
	}

	export interface EventDamageParams {
		/** 是否播放受伤动画，传 `false` 跳过 */
		animate?: boolean;
	}

	export interface EventJudgeParams {
		/**
		 * 指定本次判定使用的牌：传了它就不再从牌堆顶（`player.getTopCards()[0]`）取牌，
		 * 而是直接把它「亮出来」作为判定牌 —— 判定流程、技能结算都照常进行。
		 *
		 * 与 `fixedResult` 的区别：`directresult` 换的是**判定牌本身**（花色/点数按这张牌算），
		 * `fixedResult` 只是覆盖**结算结果字段**。
		 */
		directresult?: Card;

		/**
		 * 覆盖判定结果字段：`{ [key]: value }` 会被逐项写进 `event.result`，
		 * 在 `event.result.judge = event.judge(event.result)` **之前**执行。
		 *
		 * 可用于改 `suit` / `number` / `color` 等，让 `judge` 得到不同结果。
		 * 本体 `character/newjiang|shiji|sixiang` 等技能会写它。
		 */
		fixedResult?: Partial<Result>;

		/**
		 * 判定结束后的回调 content：引擎会新建 `judgeCallback` 子事件，并给它挂上
		 * `card`（判定牌）、`judgeResult`（判定结果副本）后再 `setContent(callback)`。
		 *
		 * 传了它时，判定牌不会被自动置回 `position`，交由回调自行处理。
		 */
		callback?: ContentFuncByAll;

		/** 为 true 时不触发 `judge` 相关的触发技（跳过判定牌生效前的技能结算） */
		noJudgeTrigger?: boolean;
	}
}

// #region chooseToDebate：拼点前的辩论
declare module "@/library/element/Player/type.d" {
	export interface EventChooseToDebateParams {
		/**
		 * 预设的辩论结果：形如 `[玩家, 阵营]` 的数组集合（`[player, "red"|"blue"]`）。
		 * 传了它时，这些玩家会从随机分配里剔除，直接按给定阵营处理。
		 */
		fixedResult?: Array<[Player, string]>;

		/**
		 * 辩论界面的 AI 选牌函数（`chooseCardOL` 的 `aiCard`），
		 * 掉线玩家由它代选。
		 */
		aiCard?: (target: Player) => Partial<Result>;

		/**
		 * 为 false 时忽略「辩论无视」标记（`debateIgnore` 相关技能效果），
		 * 默认（`undefined`）按 `!== false` 视为启用。
		 */
		debateIgnore?: boolean;

		/**
		 * 辩论结束后的回调 content：`next.setContent(event.callback)`，
		 * 会在辩论子事件里作为 content 执行。
		 */
		callback?: (...args: any[]) => void;
	}
	// #endregion

	// #region chooseToMove / chooseToMove_new：移动牌
	export interface EventChooseToMoveParams {
		/** 覆盖本次联机选择的倒计时（秒），见 {@link ChooseTimeOverride} */
		chooseTime?: ChooseTimeOverride;

		/**
		 * 单步移动的合法性判断：`(from: any, to: any, moved: any[]) => boolean`。
		 * 返回 false 则该移动不被允许（对应 `content.ts` 里的 `const filterMove = event.filterMove`）。
		 *
		 * 工厂里有默认实现：`next.filterMove = function () { return true; }`，即默认全部允许。
		 */
		filterMove?: (from: any, to: any, moved: any[]) => boolean;

		/**
		 * 每次移动后的整体合法性判断：`(moved: any[]) => boolean`，
		 * 返回 false 时「确定」不可用。
		 */
		filterOk?: (moved: any[]) => boolean;
	}

	/**
	 * `player.chooseToMove_new()` 的完整参数。
	 *
	 * ⚠️ 本体里它是**类型别名**而非接口：
	 * `export type EventChooseToMoveNewParams = ChooseBase;`
	 * —— 类型别名不参与「声明合并」，因此**无法**像上面那些接口一样在原位扩充
	 * （强行写同名的 `interface` 会报 `TS2300: Duplicate identifier`）。
	 *
	 * 这里改为提供一个**新名字**的等价类型，供需要完整参数提示的调用处显式标注：
	 *
	 * @example
	 * ```ts
	 * const params: ChooseToMoveNewParamsFull = { list: [[card]], filterMove: () => true };
	 * player.chooseToMove_new(params).forResult();
	 * ```
	 */
	export type ChooseToMoveNewParamsFull = ChooseBase & {
		/**
		 * 待移动的项：二维数组，`list[i]` 是第 i 列 / 组的候选。
		 * 例：`[[牌1, 牌2], [牌3]]`。
		 */
		list: any[][];

		/** 覆盖本次联机选择的倒计时（秒），见 {@link ChooseTimeOverride} */
		chooseTime?: ChooseTimeOverride;

		/**
		 * 单步移动的合法性判断：`(from: any, to: any, moved: any[]) => boolean`。
		 * 返回 false 则该步移动不被允许。工厂默认全部允许。
		 */
		filterMove?: (from: any, to: any, moved: any[]) => boolean;

		/**
		 * 整体结果的合法性判断：`(moved: any[]) => boolean`，返回 false 时「确定」不可用。
		 */
		filterOk?: (moved: any[]) => boolean;

		/**
		 * 完全接管 AI 的移动方案：返回移动序列（`any[]`）。
		 */
		processAI?: (list: any[][]) => any[];

		/**
		 * 可选：容器（`itemContainer`）的自定义样式对象，会与默认样式合并。
		 */
		itemContainerCss?: Record<string, string | number>;
	};
	// #endregion
}

export {};

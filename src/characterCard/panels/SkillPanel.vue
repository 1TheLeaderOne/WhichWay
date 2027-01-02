<template>
	<div ref="listEl" class="skillList">
		<div v-for="(item, index) in skillItems" :key="index" class="skillWrapper">
			<div class="headWrapper">
				<div class="dragHandle">≡</div>
				<div class="skillname">{{ item.label }}</div>
				<div class="audioBtn" :class="{ audioBtnPlaying: isSkillPlaying(item.id) }" @click="toggleAudio(item.id)"></div>
				<!-- 台词开关：与试听按钮并排；没有台词的武将也能打开（面板里显示「无台词」，语音仍可试听） -->
				<div class="lineBtn" :class="{ lineBtnOpened: item.showLines }" @click="toggleLines(item)"></div>
				<div
					v-if="item.frequent !== undefined"
					class="autoSkill"
					:class="item.auto ? 'autoSkillOpened' : 'autoSkillClosed'"
					@click="toggleAuto(item)"
				>
					自动发动
				</div>
			</div>
			<div class="skillInfo" v-html="item.info"></div>

			<!-- 台词界面：由 head 上的台词按钮开合；没有台词也保留这个入口（显示「无台词」），
			     因为「有没有台词文本」与「有没有配音文件」是两件事，后者仍要能逐条试听。
			     ⚠️ 必须排在「衍生技能」之前：台词区跟着技能名走，先看台词再看衍生内容更顺，
			     而且衍生区可能很长，把台词压在下面要滚很久才能看到。 -->
			<div v-show="item.showLines" class="derivationBox lineBox">
				<div v-if="!item.audioEntries.length" class="lineItem lineEmpty">无台词</div>
				<div v-for="entry in item.audioEntries" :key="entry.index" class="lineItem">
					<div
						class="linePlayBtn"
						:class="{ linePlayBtnPlaying: isLinePlaying(item.id, entry.index) }"
						@click="toggleLine(item.id, entry.index)"
					></div>
					<span v-if="item.audioEntries.length > 1" class="lineIndex">{{ entry.index + 1 }}.</span>
					<span v-if="entry.text" class="lineText" v-html="entry.text"></span>
					<span v-else class="lineText lineEmptyText">无台词</span>
				</div>
			</div>

			<!-- 衍生技能：挂在所属技能条目内部，不再另起一个顶层条目。
			     展示方式由设置项切换（见 ../derivationDisplay.ts）：内嵌 = 点标题折叠 / 展开下方列表；
			     浮窗 = 点标题把同一段内容定位到「标题文字的左边」的浮动窗口里。 -->
			<div v-if="item.derivations.length" class="derivationBox">
				<div class="derivationTitle" :class="{ derivationTitleFolded: isDerivationCollapsed(item, 'skill') }" @click="onDerivationTitleClick(item, 'skill', $event)">
					衍生技能
				</div>
				<!-- 内嵌与浮窗共用这一段 DOM：浮窗模式把它 Teleport 到 <html> 下的挂载层再 fixed 定位
				     （游戏会给 body 加界面缩放的 transform，挂在 body 里坐标会被缩放带偏），
				     所以试听 / 台词 / 自动发动不用再写第二份。
				     v-show 而不是 v-if：卡牌按钮是引擎命令式塞进挂载点的，v-if 会连牌面一起销毁。 -->
				<Teleport :to="windowLayer" :disabled="displayMode !== 'window'">
					<div
						v-show="!isDerivationCollapsed(item, 'skill')"
						:ref="el => setWindowHost(item.id + '|skill', el)"
						class="derivationBody"
						:class="{ derivationWindow: displayMode === 'window' }"
						:style="derivationWindowStyle(item, 'skill')"
						@pointerdown="bringDerivationWindowToFront(item, 'skill')"
						@touchstart="onWindowTouchStart($event, item, 'skill')"
						@touchmove="onWindowTouchMove($event, item, 'skill')"
						@touchend="onWindowTouchEnd($event, item, 'skill')"
						@touchcancel="onWindowTouchEnd($event, item, 'skill')"
					>
						<!-- 滚动层与窗口外层分开：外层的边角缩放手柄必须固定在窗口边缘，
						     不能跟着内容一起滚走；内层单独负责滚动，标题栏 sticky 也还在它里面 -->
						<div class="derivationScroll">
							<div v-if="displayMode === 'window'" class="derivationWindowBar" @pointerdown="startWindowDrag($event, item, 'skill')">
								<span class="derivationWindowTitle">{{ item.label }} · 衍生技能</span>
								<span class="derivationWindowClose" title="关闭" @click.stop="closeDerivationWindow(item, 'skill')">×</span>
							</div>
							<div v-for="d in item.derivations" :key="d.id" class="derivationItem">
								<div class="headWrapper">
									<div class="dskillname">{{ d.label }}</div>
									<!-- 附属技能有自己的 audio（如 reed2 的 newminghuomrfz），
									     试听与台词都必须走 d.id，不能借用父技能的 -->
									<div class="audioBtn" :class="{ audioBtnPlaying: isSkillPlaying(d.id) }" @click="toggleAudio(d.id)"></div>
									<div class="lineBtn lineBtnSmall" :class="{ lineBtnOpened: d.showLines }" @click="toggleLines(d)"></div>
									<div
										v-if="d.frequent !== undefined"
										class="autoSkill"
										:class="d.auto ? 'autoSkillOpened' : 'autoSkillClosed'"
										@click="toggleAuto(d)"
									>
										自动发动
									</div>
								</div>
								<div class="derivationInfo" v-html="d.info"></div>

								<!-- 附属技能的台词：显示在它自己的条目里，不混进父技能 -->
								<div v-show="d.showLines" class="derivationLineBox">
									<div v-if="!d.audioEntries.length" class="lineItem lineEmpty">无台词</div>
									<div v-for="entry in d.audioEntries" :key="entry.index" class="lineItem">
										<div
											class="linePlayBtn"
											:class="{ linePlayBtnPlaying: isLinePlaying(d.id, entry.index) }"
											@click="toggleLine(d.id, entry.index)"
										></div>
										<span v-if="d.audioEntries.length > 1" class="lineIndex">{{ entry.index + 1 }}.</span>
										<span v-if="entry.text" class="lineText" v-html="entry.text"></span>
										<span v-else class="lineText lineEmptyText">无台词</span>
									</div>
								</div>
							</div>
						</div>
						<template v-if="displayMode === 'window'">
							<div
								v-for="dir in RESIZE_HANDLES"
								:key="dir"
								class="derivationResizeHandle"
								:class="'derivationResize-' + dir"
								@pointerdown.stop.prevent="startWindowResize($event, item, 'skill', dir)"
							></div>
						</template>
					</div>
				</Teleport>
			</div>

			<!-- 衍生卡牌：装备技（lib.skill[x].equipSkill）有对应的装备牌，用引擎的卡牌按钮画出牌面。
			     展示方式与衍生技能共用同一个设置（内嵌 / 浮窗），浮窗里同样画牌面。 -->
			<div v-if="item.cards.length" class="derivationBox derivationCardBox">
				<div class="derivationTitle" :class="{ derivationTitleFolded: isDerivationCollapsed(item, 'card') }" @click="onDerivationTitleClick(item, 'card', $event)">
					衍生卡牌
				</div>
				<!--折叠用 v-show 而不是 v-if：牌面是引擎命令式塞进挂载点的，v-if 会把挂载点连同牌面一起销毁 -->
				<Teleport :to="windowLayer" :disabled="displayMode !== 'window'">
					<div
						v-show="!isDerivationCollapsed(item, 'card')"
						:ref="el => setWindowHost(item.id + '|card', el)"
						class="derivationBody"
						:class="{ derivationWindow: displayMode === 'window', derivationWindowCard: displayMode === 'window' }"
						:style="derivationWindowStyle(item, 'card')"
						@pointerdown="bringDerivationWindowToFront(item, 'card')"
						@touchstart="onWindowTouchStart($event, item, 'card')"
						@touchmove="onWindowTouchMove($event, item, 'card')"
						@touchend="onWindowTouchEnd($event, item, 'card')"
						@touchcancel="onWindowTouchEnd($event, item, 'card')"
					>
						<div class="derivationScroll">
							<div v-if="displayMode === 'window'" class="derivationWindowBar" @pointerdown="startWindowDrag($event, item, 'card')">
								<span class="derivationWindowTitle">{{ item.label }} · 衍生卡牌</span>
								<span class="derivationWindowClose" title="关闭" @click.stop="closeDerivationWindow(item, 'card')">×</span>
							</div>
							<div v-for="c in item.cards" :key="c.id" class="derivationCardItem">
								<div class="derivationCards buttons" :ref="el => setCardHost(item.id + '|' + c.id, el)"></div>
								<div class="cardText">
									<div class="cardName">{{ c.label }}</div>
									<div class="derivationInfo" v-html="c.info"></div>
								</div>
							</div>
						</div>
						<template v-if="displayMode === 'window'">
							<div
								v-for="dir in RESIZE_HANDLES"
								:key="dir"
								class="derivationResizeHandle"
								:class="'derivationResize-' + dir"
								@pointerdown.stop.prevent="startWindowResize($event, item, 'card', dir)"
							></div>
						</template>
					</div>
				</Teleport>
			</div>
		</div>
	</div>
</template>

<script>
import { lib } from "noname";

/**
 * 衍生浮窗的挂载层。
 *
 * ⚠️ 必须挂在 `<html>` 下，而不是 `<body>` 里：游戏按「界面缩放」给 body 加
 * `transform: scale(...)`（`apps/core/noname/ui/index.js` 的 `updatez()`）。body 一旦有 transform，
 * `position: fixed` 后代的包含块就变成 body 并跟着缩放 —— 而位置是按 `getBoundingClientRect()`
 * 取到的**视口坐标**算的，两者错开一个缩放倍数，界面缩放不为 1 时窗口会整体偏移、飞出屏幕
 * （表现为「浮窗有时候不显示」）。挂到 html 下就回到真正的视口坐标系，位置 / 尺寸 / 拖拽位移全都对得上。
 */
let derivationWindowLayer = null;
/** 取得（必要时创建）浮窗挂载层；多个武将卡共用同一个容器 */
const ensureDerivationWindowLayer = () => {
	if (derivationWindowLayer?.isConnected) return derivationWindowLayer;
	const layer = document.createElement("div");
	layer.className = "whichWayDerivationWindowLayer";
	//只当容器：0×0、不占位也不拦截点击（浮窗自己 fixed 定位）
	layer.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:visible;";
	document.documentElement.appendChild(layer);
	derivationWindowLayer = layer;
	return layer;
};
/** 面板卸载后若层里已经没有窗口就一并移除，不给页面留空壳 */
const releaseDerivationWindowLayer = () => {
	if (!derivationWindowLayer || derivationWindowLayer.childElementCount > 0) return;
	derivationWindowLayer.remove();
	derivationWindowLayer = null;
};

/**
 * 「技能 → 装备牌」反查表的缓存。
 * `lib.card` 只记了「这张牌带哪些技能」（`lib.card[id].skills`），没有反向索引，
 * 所以要扫一遍全表；牌堆在一次游戏里不会变，故放在模块级、只扫一次。
 */
let skillToCard = null;
const getSkillToCard = () => {
	if (skillToCard) return skillToCard;
	skillToCard = new Map();
	for (const cardId in lib.card) {
		const skills = lib.card[cardId]?.skills;
		if (!Array.isArray(skills)) continue;
		for (const skill of skills) {
			if (!skillToCard.has(skill)) skillToCard.set(skill, cardId);
		}
	}
	return skillToCard;
};
</script>

<script setup>
/**
 * 技能面板（原 `click.ts` 的 showCharSkill）：
 * 每个技能一个 `.skillWrapper`；其衍生技（`derivation`）渲染在该条目**内部**的 `.derivationBox` 里。
 * 衍生技中带 `equipSkill` 的表示它有一张对应的装备牌（如格拉尼【飞驹】的四匹马），
 * 这类改为用 `ui.create.buttonPresets.card`（经 `ui.create.buttons`）画成真正的卡牌、放进标注「衍生卡牌」的独立 DOM。
 * 技能名可拖动排序（`Sortable`，与原实现一致：只改视觉顺序，不落盘）；
 * 「自动发动」写入的是引擎的 `lib.config.autoskilllist`（与其它界面同一份数据）。
 *
 * 衍生技能 / 衍生卡牌的展示方式由设置项切换（`whichWayCharacterCardDerivationDisplay`，见 `../derivationDisplay.ts`）：
 * - 内嵌（默认）：点标题折叠 / 展开在技能条目内部；
 * - 浮窗：点标题在**标题文字的左边**弹出可拖拽、可关闭的窗口，内容与原内嵌内容共用同一段 DOM
 *   （窗口只是把承载它的 `.derivationBody` Teleport 到 `<html>` 下的挂载层再 `position: fixed`），
 *   所以试听 / 台词 / 自动发动 / 牌面都在。挂到 html 而不是 body 是因为游戏会按界面缩放给 body 加
 *   `transform: scale(...)`，body 里的 fixed 会被一起缩放并错位（见脚本顶部挂载层注释）。
 */
import { nextTick, onBeforeUnmount, onMounted, onUnmounted, ref } from "vue";
//lib 在上面那个 script 里（反查表要用），同一个 SFC 的两个 script 共用一份模块作用域
import { game, ui, get } from "noname";
import { whichWayAudio } from "../../audio/index.ts";
import { whichWaySkin } from "../../skin/index.ts";
import { getDerivationDisplayMode } from "../derivationDisplay.ts";
import Sortable from "../../../lib/Sortable/Sortable.js";

const props = defineProps({ name: { type: String, required: true } });

/**
 * 衍生区展示方式：`inline` 内嵌 / `window` 浮窗。
 * 只在面板创建时读一次 —— 设置页改完重新打开武将卡即可生效。
 */
const displayMode = getDerivationDisplayMode();

/**
 * 浮窗的 Teleport 目标（<html> 下的挂载层，绕开 body 的界面缩放，见脚本顶部说明）。
 * 内嵌模式不需要它，但创建一次没有成本。
 */
const windowLayer = ensureDerivationWindowLayer();
/** 每扇浮窗对应的标题元素：Teleport 之后窗口的父节点不再是 .derivationBox，重排时得靠这张表找标题 */
const windowTitles = new Map();
const setWindowTitle = (key, el) => {
	if (el) windowTitles.set(key, el);
	else windowTitles.delete(key);
};

const listEl = ref(null);
let sortable = null;

/** 每个技能一条，衍生内容（技能 / 卡牌）挂在条目的 derivations / cards 里 */
const skillItems = ref([]);
/**
 * 当前正在试听的那一条（`{ skill, name, line? }`）。
 *
 * 播放实例由音频模块持有（`whichWayAudio`），这里只是它的**响应式镜像**：
 * 用来驱动 Play ⇄ Pause 图标与「哪一条在响」的高亮。两者必须同源，
 * 所以订阅音频模块的状态变化来同步，而不是各自记一份。
 */
const activePreview = ref(null);
let offPreviewChange = null;
/** 每张衍生卡牌的挂载点：卡牌本体由引擎命令式生成，Vue 只负责留好空位 */
const cardHosts = new Map();
const setCardHost = (key, el) => {
	if (el) cardHosts.set(key, el);
	else cardHosts.delete(key);
};
/** 每扇浮窗的 DOM 引用：位置要按**真实尺寸**夹进视口，不能拿固定宽度估算 */
const windowHosts = new Map();
const setWindowHost = (key, el) => {
	if (el) windowHosts.set(key, el);
	else windowHosts.delete(key);
};

/**
 * 衍生浮窗：设置里选「浮窗展示」时，点「衍生技能 / 衍生卡牌」标题弹在标题左侧的窗口。
 *
 * 窗口没有另挂到 body 上，而是**复用内嵌那一份 `.derivationBody`**，靠 `position: fixed` 定位：
 * 两种展示共用同一段 DOM 与同一套样式，试听 / 台词 / 自动发动 / 牌面都不需要写第二份；
 * 组件卸载（关武将卡 / 切面板）时窗口随组件的 DOM 一起销毁，不会留下孤儿节点。
 */
const DERIVATION_WINDOW_WIDTH = 380;
/** 自由缩放后的最小 / 最大尺寸约束（最大尺寸随视口实时计算，不写死） */
const DERIVATION_WINDOW_MIN_WIDTH = 220;
/** 窗口右边缘相对标题左边缘的间距 */
const DERIVATION_WINDOW_GAP = 12;
/** 浮窗离视口边缘的最小距离 */
const DERIVATION_WINDOW_MARGIN = 8;
/** 拖动时至少留在视口里的量：横向 120px，纵向留出标题栏高度 */
const DERIVATION_WINDOW_MIN_VISIBLE = 120;
const DERIVATION_WINDOW_TITLE_KEEP = 48;
/** 浮窗基础层级：必须压过武将卡里的立绘 / 动皮（它们的 z-index 都不超过 3） */
const DERIVATION_WINDOW_Z_BASE = 100;
let derivationWindowZ = 0;
/** 正在进行的拖拽的收尾函数；卸载时用它拆掉挂在 window 上的监听 */
let stopWindowDrag = null;
/** 正在进行的边缘缩放的收尾函数 */
let stopWindowResize = null;
/** 移动端双指捏合的状态；一次只允许捏合一个窗口 */
let activePinch = null;
/** 桌面端八向缩放手柄（边 + 角） */
const RESIZE_HANDLES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

/** 浮窗最小可用高度：拖动到视口底部时也不至于被压成一条线 */
const DERIVATION_WINDOW_MIN_HEIGHT = 120;

/**
 * 每个「衍生技能 / 衍生卡牌」区各一份浮窗状态：是否打开、fixed 坐标、层叠顺序、高度上限，
 * 以及用户自由缩放后的宽高（0 表示还没缩放过，沿用 CSS 的默认尺寸 / 自适应高度）。
 */
const createDerivationWindowState = () => ({ open: false, left: 0, top: 0, z: 0, maxHeight: 0, width: 0, height: 0 });

/** 视口尺寸：取 documentElement 的 client 尺寸，比 innerWidth / innerHeight 更贴近真实可视区 */
const viewportSize = () => ({
	width: document.documentElement.clientWidth || window.innerWidth,
	height: document.documentElement.clientHeight || window.innerHeight,
});

/** 夹边；视口比内容还小时 min 优先，保证至少贴在起始边 */
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

/** 量浮窗的实际尺寸（宽度受 CSS 的 min() 约束，高度受 max-height 约束） */
function measureDerivationWindow(item, kind) {
	const el = windowHosts.get(`${item.id}|${kind}`);
	if (!el) return null;
	const rect = el.getBoundingClientRect();
	return { width: rect.width, height: rect.height };
}

/** 自动发动状态：在 autoskilllist 里表示“不自动发动” */
const frequentOf = skill => {
	const info = lib.skill[skill];
	if (typeof info?.frequent !== "boolean") return undefined;
	return lib.config.autoskilllist.includes(skill) ? false : info.frequent;
};
const infoOf = skill => {
	let str = get.skillInfoTranslation(skill, void 0, false);
	if (lib.translate[`${skill}_append`]) str += `<br>${get.translation(`${skill}_append`)}`;
	return str;
};

/**
 * 衍生条目该写成技能还是画成卡牌：
 * - `equipSkill` 的技能有配套装备牌，按反查表取那张牌；查不到牌（牌包被关等）就退回技能，不丢信息。
 * - 有些 `derivation` 直接写的就是卡牌 id（如老实的【拾剑】→ 剑助），这种本来就是装备牌。
 * - 其余按衍生技能处理。
 */
const classifyDerivation = name => {
	if (lib.skill[name]?.equipSkill) {
		const cardId = getSkillToCard().get(name);
		return cardId ? { type: "card", id: cardId } : { type: "skill", id: name };
	}
	return lib.card[name] ? { type: "card", id: name } : { type: "skill", id: name };
};

/**
 * 技能台词：与武将卡、悬停面板走同一条链路（`get.Audio.skill(...).textList`），
 * 台词本身就是 `lib.translate` 里 `#[音频地址]` 的值。
 *
 * 返回的是**和音频文件一一对应的条目**（而不是只筛掉空项）：面板要给每条语音配一个播放键，
 * 「有音频、没写台词」的技能（如斗士塔露拉之外的多数干员）也必须能逐条试听，
 * 所以 `text` 可以为空，此时界面显示「无台词」。
 *
 * 关键点：解析要带上**当前皮肤**（与本体卡 `ui/click/index.js:4039` 的传参一致）——
 * 引擎会拿 `name + skin.name + tempname` 去匹配技能的 `audioname`，换皮台词靠的就是它。
 * 扩展武将走本扩展的皮肤系统（默认「经典形象」）；非扩展武将（样式开关设成「所有角色」
 * 时会出现在这里）交回自身名字，等同于「没有额外换皮」。
 *
 * 台词能不能取到还取决于音频地址：`applySkillAudio` 把 `audio` 改写成
 * `ext:WhichWay/audio/{语言}:N` 之后，地址变成 `ext:WhichWay/audio/{语言}/{技能}{序号}`，
 * 对应的 `#地址` 键由音频模块的 `mirrorSkillLines` 从 `#技能名N` 镜像而来。
 */
const audioEntriesOf = skill => {
	const skinName = window.whichWaySave?.hasChar?.(props.name) === true ? whichWaySkin.getCurentSkin(props.name) : props.name;
	const player = { name: props.name, skin: { name: skinName }, tempname: [skinName] };
	try {
		const audio = get.Audio.skill({ skill, player });
		//audioList 是「一个文件一条」的完整清单（file + 该条对应的 text），序号即它的下标
		return audio.audioList.map((entry, index) => ({
			index,
			file: entry.file,
			text: typeof entry.text === "string" && entry.text.length > 0 ? entry.text : "",
		}));
	} catch (e) {
		//技能被别的扩展删掉等情况：台词拿不到属正常，不要打断整个面板
		console.warn(`[whichWayCharacterCard] 读取技能 ${skill} 的台词失败：`, e);
		return [];
	}
};

const buildItems = () => {
	const skills = get.character(props.name)?.skills || [];
	const result = [];
	for (const skill of skills) {
		const auto = frequentOf(skill);
		const item = {
			id: skill,
			label: get.translation(skill),
			frequent: auto,
			auto,
			info: infoOf(skill),
			derivations: [],
			cards: [],
			audioEntries: audioEntriesOf(skill),
			//台词界面默认收起，由 head 上的台词按钮开合
			showLines: false,
			//衍生区默认展开，点标题折叠（内嵌展示用）
			foldDerivations: false,
			foldCards: false,
			//浮窗展示用：衍生技能 / 衍生卡牌各一个窗口状态
			windows: {
				skill: createDerivationWindowState(),
				card: createDerivationWindowState(),
			},
		};
		const derivation = lib.skill[skill]?.derivation;
		const list = Array.isArray(derivation) ? derivation : derivation ? [derivation] : [];
		for (const name of list) {
			const kind = classifyDerivation(name);
			if (kind.type === "card") {
				item.cards.push({ id: kind.id, label: get.translation(kind.id), info: infoOf(kind.id) });
				continue;
			}
			const dAuto = frequentOf(name);
			item.derivations.push({
				id: name,
				label: get.translation(name),
				frequent: dAuto,
				auto: dAuto,
				info: infoOf(name),
				//附属技能有自己的 audio（如 reed2 的 newminghuomrfz: ["3星结束行动","任命队长"]），
				//台词与试听必须各自独立，不能借用父技能的
				audioEntries: audioEntriesOf(name),
				//每个附属技能的台词区单独开合，默认收起
				showLines: false,
			});
		}
		result.push(item);
	}
	return result;
};

/**
 * 出卡牌：`game.createCard` 生成的**原件挂在 `ui.special` 上**（不是屏幕外的临时对象），
 * 引擎的 card 按钮预设会 `copy()` 出一份放进面板，所以原件用完必须 remove，否则每开一次面板就攒一批幽灵牌。
 * 传 noclick：这些牌只是展示，点了不该参与任何结算。
 */
const renderCards = () => {
	for (const item of skillItems.value) {
		for (const card of item.cards) {
			const host = cardHosts.get(`${item.id}|${card.id}`);
			if (!host || host.hasChildNodes()) continue;
			const node = game.createCard(card.id);
			ui.create.buttons([node], "card", host, true);
			node.remove();
		}
	}
};

/**
 * 衍生区此刻是否收起（标题前的 + / − 也跟着它走）：
 * 内嵌看折叠状态，浮窗看窗口有没有打开 —— 两种模式里「+」都表示「点一下就能看到内容」。
 */
function isDerivationCollapsed(item, kind) {
	if (displayMode === "window") return !item.windows[kind].open;
	return kind === "skill" ? item.foldDerivations : item.foldCards;
}

/** 点「衍生技能 / 衍生卡牌」标题：内嵌模式折叠 / 展开，浮窗模式开关标题左侧的窗口 */
function onDerivationTitleClick(item, kind, event) {
	if (displayMode === "window") {
		toggleDerivationWindow(item, kind, event.currentTarget);
		return;
	}
	if (kind === "skill") item.foldDerivations = !item.foldDerivations;
	else item.foldCards = !item.foldCards;
}

/**
 * 开 / 关一个衍生浮窗。
 *
 * 打开后先按**估算**位置渲染，再在 `nextTick` 后按**真实尺寸**重新夹边（见 `placeDerivationWindow`）：
 * 窗口高度随内容变化（最高 70vh），只看标题坐标定 top 的话，标题靠下时窗口会从屏幕底部伸出去，
 * 表现出来就是「浮窗不显示」或只剩一条边。
 */
async function toggleDerivationWindow(item, kind, titleEl) {
	const state = item.windows[kind];
	if (state.open) {
		state.open = false;
		return;
	}
	const rect = titleEl?.getBoundingClientRect?.();
	//记下标题元素：Teleport 后窗口不在 .derivationBox 里了，视口 resize 重排时只能靠它定位
	setWindowTitle(`${item.id}|${kind}`, titleEl);
	const viewport = viewportSize();
	//窗口宽度有 CSS 上限（min(380px, 100vw - 16px)），先用同样的估算值摆一个初值，避免第一帧闪到别处；
	//已经手动缩放过则沿用上次的宽度
	const estimatedWidth = Math.min(
		state.width > 0 ? state.width : DERIVATION_WINDOW_WIDTH,
		viewport.width - DERIVATION_WINDOW_MARGIN * 2,
	);
	state.left = rect ? rect.left - estimatedWidth - DERIVATION_WINDOW_GAP : DERIVATION_WINDOW_MARGIN;
	state.top = rect ? rect.top : DERIVATION_WINDOW_MARGIN;
	//上一次打开时按旧位置算过的高度上限要清掉，否则这次会先被压矮再量高度
	state.maxHeight = 0;
	state.open = true;
	bringDerivationWindowToFront(item, kind);
	await nextTick();
	placeDerivationWindow(item, kind, titleEl);
}

/**
 * 把浮窗摆到标题左边，并**整体**夹进视口。
 *
 * 必须在窗口渲染完成后调用：宽度 / 高度取决于实际内容与 CSS 上限，用真实尺寸算，
 * 才能保证「右边缘贴标题左边 + 上下左右都不出屏」。
 * `titleEl` 不传时用打开时记下的标题元素（`windowTitles`）—— 视口 resize 后重排走的就是这条路
 * （窗口已 Teleport 到 `<html>` 下的挂载层，父节点不再是 `.derivationBox`，不能从窗口的 DOM 里找标题）。
 */
function placeDerivationWindow(item, kind, titleEl) {
	const state = item.windows[kind];
	if (!state.open) return;
	const el = windowHosts.get(`${item.id}|${kind}`);
	if (!el) return;
	//窗口已 Teleport 到 <html> 下的挂载层，父节点不再是 .derivationBox，标题从 windowTitles 里取
	const title = titleEl || windowTitles.get(`${item.id}|${kind}`) || null;
	const anchor = title?.isConnected ? title.getBoundingClientRect() : null;
	if (!anchor) return;
	const viewport = viewportSize();
	//手动缩放过的尺寸也不能超出当前视口（旋转屏幕 / 缩小浏览器窗口后重新摆位）
	const maxWidth = Math.max(1, viewport.width - DERIVATION_WINDOW_MARGIN * 2);
	const minWidth = Math.min(DERIVATION_WINDOW_MIN_WIDTH, maxWidth);
	const maxAllowedHeight = Math.max(1, viewport.height - DERIVATION_WINDOW_MARGIN * 2);
	const minAllowedHeight = Math.min(DERIVATION_WINDOW_MIN_HEIGHT, maxAllowedHeight);
	if (state.width > 0) state.width = clamp(state.width, minWidth, maxWidth);
	if (state.height > 0) state.height = clamp(state.height, minAllowedHeight, maxAllowedHeight);
	const rect = el.getBoundingClientRect();
	const width = state.width > 0 ? state.width : rect.width || Math.min(DERIVATION_WINDOW_WIDTH, viewport.width - DERIVATION_WINDOW_MARGIN * 2);
	const height = state.height > 0 ? state.height : rect.height || 0;
	//横向：右边缘贴标题左边缘；纵向：尽量与标题顶对齐 —— 两边都夹回视口
	state.left = clamp(anchor.left - width - DERIVATION_WINDOW_GAP, DERIVATION_WINDOW_MARGIN, viewport.width - width - DERIVATION_WINDOW_MARGIN);
	state.top = clamp(anchor.top, DERIVATION_WINDOW_MARGIN, viewport.height - height - DERIVATION_WINDOW_MARGIN);
	//内容再多也只能长到「视口底部」为止（超出由窗口内部滚动），避免事后展开台词又长出屏幕
	state.maxHeight = Math.max(DERIVATION_WINDOW_MIN_HEIGHT, viewport.height - state.top - DERIVATION_WINDOW_MARGIN);
}

/** 视口尺寸变化时把已开的浮窗重新摆一遍：窗口按视口定位，尺寸一变就可能露出屏幕 */
function reflowDerivationWindows() {
	for (const item of skillItems.value) {
		if (!item.windows) continue;
		for (const kind of ["skill", "card"]) {
			if (item.windows[kind].open) placeDerivationWindow(item, kind);
		}
	}
}

function closeDerivationWindow(item, kind) {
	if (activePinch?.key === `${item.id}|${kind}`) activePinch = null;
	item.windows[kind].open = false;
}

/** 点在哪扇窗上就把它提到最上层：多扇窗叠在一起时不会「点了还压在下面」 */
function bringDerivationWindowToFront(item, kind) {
	const state = item.windows[kind];
	if (!state.open) return;
	state.z = DERIVATION_WINDOW_Z_BASE + ++derivationWindowZ;
}

/** 浮窗的定位样式；内嵌展示下返回 null，沿用 `.derivationBody` 的内嵌布局 */
function derivationWindowStyle(item, kind) {
	if (displayMode !== "window") return null;
	const state = item.windows[kind];
	return {
		left: `${state.left}px`,
		top: `${state.top}px`,
		zIndex: String(state.z),
		//自由缩放后宽高变成显式值；未缩放过时仍是 undefined，交给 CSS 的自适应尺寸
		width: state.width > 0 ? `${state.width}px` : undefined,
		height: state.height > 0 ? `${state.height}px` : undefined,
		//打开后由 placeDerivationWindow 按剩余视口高度兜底；0 表示还没算过，交给 CSS 的 max-height
		maxHeight: state.maxHeight > 0 ? `${state.maxHeight}px` : undefined,
	};
}

/**
 * 从标题栏开始拖动浮窗。
 *
 * 用 pointer 事件（鼠标 / 触屏 / 触控笔一套逻辑），监听挂在 window 上：
 * 指针拖出窗口、甚至拖出武将卡都还能继续跟手，松手（pointerup / pointercancel）立即拆卸。
 */
function startWindowDrag(event, item, kind) {
	if (event.button !== 0 || event.isPrimary === false) return;
	const state = item.windows[kind];
	if (!state.open) return;
	//关闭按钮在标题栏里：点它不应该变成一次拖拽
	if (event.target?.closest?.(".derivationWindowClose")) return;
	event.preventDefault();
	event.stopPropagation();
	stopWindowResize?.();
	activePinch = null;
	bringDerivationWindowToFront(item, kind);
	const viewport = viewportSize();
	//拖拽夹边用窗口的实际宽度，而不是硬编码的 380（CSS 里宽度会随视口缩到 100vw - 16px）
	const width = measureDerivationWindow(item, kind)?.width || Math.min(DERIVATION_WINDOW_WIDTH, viewport.width - DERIVATION_WINDOW_MARGIN * 2);
	const startX = event.clientX;
	const startY = event.clientY;
	const originLeft = state.left;
	const originTop = state.top;
	const onMove = moveEvent => {
		//横向允许拖出左边缘一部分（宽窗口在小屏上也能读），但必须留一截在视口里
		state.left = clamp(originLeft + (moveEvent.clientX - startX), DERIVATION_WINDOW_MIN_VISIBLE - width, viewport.width - DERIVATION_WINDOW_MIN_VISIBLE);
		//手动指定过高度的窗口保持底边不出屏，避免拖动时被 max-height 压扁；
		//自适应高度的窗口沿用「至少露出标题栏」，剩余可视高度由 maxHeight 限制、内容内部滚动
		const maxTop = state.height > 0 ? Math.max(0, viewport.height - state.height - DERIVATION_WINDOW_MARGIN) : viewport.height - DERIVATION_WINDOW_TITLE_KEEP;
		state.top = clamp(originTop + (moveEvent.clientY - startY), 0, maxTop);
		//拖得越低可用的高度越小：窗口始终不越过视口底部，超出部分交给内部滚动
		state.maxHeight = Math.max(DERIVATION_WINDOW_MIN_HEIGHT, viewport.height - state.top - DERIVATION_WINDOW_MARGIN);
	};
	const onEnd = () => {
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("pointerup", onEnd);
		window.removeEventListener("pointercancel", onEnd);
		if (stopWindowDrag === onEnd) stopWindowDrag = null;
	};
	//上一次拖拽没等到 pointerup（面板被关掉等）就先把旧监听拆干净
	stopWindowDrag?.();
	stopWindowDrag = onEnd;
	window.addEventListener("pointermove", onMove);
	window.addEventListener("pointerup", onEnd);
	window.addEventListener("pointercancel", onEnd);
}

/**
 * 桌面端：从浮窗的边缘 / 角落拖拽缩放。
 *
 * 和拖动标题栏一样用 pointer 事件并监听 window，指针拖出窗口后仍能跟手；
 * 开始缩放时先把当前的**真实尺寸**固化成显式宽高（此前宽高为 0，沿用 CSS 自适应），
 * 这样第一下移动不会因为从 0 起算而跳变。
 */
function startWindowResize(event, item, kind, dir) {
	if (event.isPrimary === false) return;
	if (event.pointerType === "mouse" && event.button !== 0) return;
	const state = item.windows[kind];
	if (!state.open) return;
	const el = windowHosts.get(`${item.id}|${kind}`);
	if (!el) return;
	event.preventDefault();
	event.stopPropagation();
	bringDerivationWindowToFront(item, kind);
	stopWindowDrag?.();
	stopWindowResize?.();
	activePinch = null;
	const rect = el.getBoundingClientRect();
	state.left = rect.left;
	state.top = rect.top;
	state.width = rect.width;
	state.height = rect.height;
	const start = {
		left: rect.left,
		top: rect.top,
		width: rect.width,
		height: rect.height,
	};
	const startX = event.clientX;
	const startY = event.clientY;
	const pointerId = event.pointerId;
	const onMove = moveEvent => {
		if (moveEvent.pointerId !== pointerId) return;
		applyWindowResize(state, start, moveEvent.clientX - startX, moveEvent.clientY - startY, dir);
	};
	const onEnd = endEvent => {
		if (endEvent && endEvent.pointerId !== undefined && endEvent.pointerId !== pointerId) return;
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("pointerup", onEnd);
		window.removeEventListener("pointercancel", onEnd);
		if (stopWindowResize === onEnd) stopWindowResize = null;
	};
	stopWindowResize = onEnd;
	window.addEventListener("pointermove", onMove);
	window.addEventListener("pointerup", onEnd);
	window.addEventListener("pointercancel", onEnd);
}

/**
 * 按拖拽方向把位移换算成新的窗口矩形。
 * 拖哪条边就固定对边；先把尺寸夹进 [最小尺寸, 视口可用空间]，再让左 / 上边跟着修正，
 * 保证窗口既不会被缩成一条线，也不会被拖出视口之外。
 */
function applyWindowResize(state, start, dx, dy, dir) {
	const viewport = viewportSize();
	const margin = DERIVATION_WINDOW_MARGIN;
	const maxWidth = Math.max(1, viewport.width - margin * 2);
	const maxHeight = Math.max(1, viewport.height - margin * 2);
	//无论初始内容多矮，缩放下限都固定为最小宽高（视口比它还小时才跟着视口缩小）
	const minWidth = Math.min(DERIVATION_WINDOW_MIN_WIDTH, maxWidth);
	const minHeight = Math.min(DERIVATION_WINDOW_MIN_HEIGHT, maxHeight);
	let left = start.left;
	let top = start.top;
	let width = start.width;
	let height = start.height;

	if (dir.includes("e")) {
		const limit = Math.max(minWidth, Math.min(maxWidth, viewport.width - margin - left));
		width = clamp(start.width + dx, minWidth, limit);
	} else if (dir.includes("w")) {
		const right = start.left + start.width;
		const minLeft = Math.max(margin, right - maxWidth);
		const maxLeft = Math.max(minLeft, right - minWidth);
		left = clamp(start.left + dx, minLeft, maxLeft);
		width = clamp(right - left, minWidth, maxWidth);
		left = right - width;
	}

	if (dir.includes("s")) {
		const limit = Math.max(minHeight, Math.min(maxHeight, viewport.height - margin - top));
		height = clamp(start.height + dy, minHeight, limit);
	} else if (dir.includes("n")) {
		const bottom = start.top + start.height;
		const minTop = Math.max(margin, bottom - maxHeight);
		const maxTop = Math.max(minTop, bottom - minHeight);
		top = clamp(start.top + dy, minTop, maxTop);
		height = clamp(bottom - top, minHeight, maxHeight);
		top = bottom - height;
	}

	state.left = left;
	state.top = top;
	state.width = width;
	state.height = height;
	state.maxHeight = Math.max(height, viewport.height - top - margin);
}

/** 两指之间的距离 */
const touchDistance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/**
 * 移动端：双指捏合缩放浮窗。
 *
 * 用 touch 事件而不是 pointer：只有两指同时按在窗口上才进入缩放，单指仍然可以正常
 * 滚动内容 / 拖动标题栏；进入缩放后接管手势（preventDefault 掉浏览器的页面缩放）。
 * 第二根手指落下的瞬间会取消可能正在进行的标题栏拖动，避免一边拖一边缩。
 */
function onWindowTouchStart(event, item, kind) {
	if (event.touches.length < 2) return;
	const state = item.windows[kind];
	if (!state.open) return;
	const el = windowHosts.get(`${item.id}|${kind}`);
	if (!el) return;
	const [first, second] = event.touches;
	const distance = touchDistance(first, second);
	if (!(distance > 0)) return;
	const rect = el.getBoundingClientRect();
	const viewport = viewportSize();
	stopWindowDrag?.();
	stopWindowResize?.();
	//把当前真实尺寸固化为显式宽高，捏合过程中按比例缩放
	state.width = rect.width;
	state.height = rect.height;
	state.left = rect.left;
	state.top = rect.top;
	state.maxHeight = Math.max(state.height, viewport.height - state.top - DERIVATION_WINDOW_MARGIN);
	activePinch = {
		key: `${item.id}|${kind}`,
		state,
		startDistance: distance,
		startWidth: rect.width,
		startHeight: rect.height,
		startLeft: rect.left,
		startTop: rect.top,
	};
	bringDerivationWindowToFront(item, kind);
	if (event.cancelable) event.preventDefault();
}

function onWindowTouchMove(event, item, kind) {
	if (!activePinch || activePinch.key !== `${item.id}|${kind}`) return;
	if (event.touches.length < 2) {
		activePinch = null;
		return;
	}
	if (event.cancelable) event.preventDefault();
	const [first, second] = event.touches;
	const distance = touchDistance(first, second);
	if (!(distance > 0)) return;
	const { state, startDistance, startWidth, startHeight, startLeft, startTop } = activePinch;
	const factor = distance / startDistance;
	const viewport = viewportSize();
	const margin = DERIVATION_WINDOW_MARGIN;
	const maxWidth = Math.max(1, viewport.width - margin * 2);
	const maxHeight = Math.max(1, viewport.height - margin * 2);
	const minWidth = Math.min(DERIVATION_WINDOW_MIN_WIDTH, maxWidth);
	const minHeight = Math.min(DERIVATION_WINDOW_MIN_HEIGHT, maxHeight);
	const width = clamp(startWidth * factor, minWidth, maxWidth);
	const height = clamp(startHeight * factor, minHeight, maxHeight);
	//以窗口中心为缩放锚点，再夹回视口，两个方向按同一比例放大 / 缩小
	const centerX = startLeft + startWidth / 2;
	const centerY = startTop + startHeight / 2;
	state.width = width;
	state.height = height;
	state.left = clamp(centerX - width / 2, margin, Math.max(margin, viewport.width - width - margin));
	state.top = clamp(centerY - height / 2, margin, Math.max(margin, viewport.height - height - margin));
	state.maxHeight = Math.max(height, viewport.height - state.top - margin);
}

function onWindowTouchEnd(event) {
	if (!activePinch) return;
	//还有两指及以上（比如三指时抬起一根）继续当前缩放；不足两指则结束
	if (!event.touches || event.touches.length < 2) activePinch = null;
}

/**
 * 收起全部浮窗（关武将卡 / 切面板时调用）。
 *
 * 浮窗是 SkillPanel 自己的 DOM（`position: fixed`，没有挂到 body 上），组件卸载时 Vue 会连带销毁；
 * 这里复位开关、拆掉拖拽监听，是为了不把「上一张卡的窗口位置」带进下一次打开。
 */
function closeAllDerivationWindows() {
	stopWindowDrag?.();
	stopWindowDrag = null;
	stopWindowResize?.();
	stopWindowResize = null;
	activePinch = null;
	for (const item of skillItems.value) {
		if (!item.windows) continue;
		item.windows.skill.open = false;
		item.windows.card.open = false;
	}
}

function toggleLines(item) {
	item.showLines = !item.showLines;
}

/**
 * 播放 / 停止一条语音。
 *
 * 「单独播放某条」要按序号精确取文件，因此不走 `game.tryAudio`（那个随机取一条），
 * 而是由音频模块的 `playSkillLineAudio` 取 `audioList[index]` 后直接播。
 * 在线配音（PRTS）没有稳定的"第几条"映射，那边会退化成随机一条。
 */
function toggleLine(skill, index) {
	const target = activePreview.value;
	//再点同一条 = 停
	if (target && target.skill === skill && target.line === index) {
		whichWayAudio.stopPreviewAudio();
		return;
	}
	whichWayAudio.playSkillLineAudio(skill, props.name, index, audioPlayerOf());
}

/** 传给引擎的 player 形态：皮肤名要带上，换皮台词/换皮配音都靠它 */
function audioPlayerOf() {
	const skinName = window.whichWaySave?.hasChar?.(props.name) === true ? whichWaySkin.getCurentSkin(props.name) : props.name;
	return { name: props.name, skin: { name: skinName }, tempname: [skinName] };
}

/** 顶部那枚试听按钮：播整个技能（随机一条），再点即停 */
function toggleAudio(skill) {
	if (isSkillPlaying(skill)) {
		whichWayAudio.stopPreviewAudio();
		return;
	}
	whichWayAudio.playSkillAudio(skill, props.name);
}

function isSkillPlaying(skill) {
	//正在播放该技能的某一条时，顶部按钮同样显示为「播放中」：两者共用同一个播放通道，
	//同时只可能响一条，图标状态必须跟着走，否则会出现「两处都亮」的错觉
	return activePreview.value?.skill === skill;
}

function isLinePlaying(skill, index) {
	const target = activePreview.value;
	return target?.skill === skill && target?.line === index;
}

function toggleAuto(item) {
	item.auto = !item.auto;
	if (item.auto) lib.config.autoskilllist.remove(item.id);
	else lib.config.autoskilllist.add(item.id);
	game.saveConfig("autoskilllist", lib.config.autoskilllist);
}

onMounted(async () => {
	skillItems.value = buildItems();
	//卡牌要等 Vue 把空位渲染出来才能往里塞
	await nextTick();
	renderCards();
	sortable = new Sortable(listEl.value, {
		draggable: ".skillWrapper",
		animation: 150,
		handle: ".dragHandle",
	});
	//视口尺寸变了要重新夹边：浮窗按视口定位，原来的位置可能已经露到屏幕外
	window.addEventListener("resize", reflowDerivationWindows);
	window.visualViewport?.addEventListener?.("resize", reflowDerivationWindows);
	//试听状态只在「本面板的干员」上镜像：别人的试听（配音设置页）不应点亮这里的图标
	offPreviewChange = whichWayAudio.onPreviewChange(() => {
		const target = whichWayAudio.getPreviewTarget();
		activePreview.value = target && target.name === props.name ? target : null;
	});
});

onBeforeUnmount(() => {
	//关武将卡 / 切面板都会卸载本面板：先把浮窗与拖拽监听收干净
	closeAllDerivationWindows();
	window.removeEventListener("resize", reflowDerivationWindows);
	window.visualViewport?.removeEventListener?.("resize", reflowDerivationWindows);
	sortable?.destroy?.();
	sortable = null;
	cardHosts.clear();
	windowHosts.clear();
	windowTitles.clear();
	offPreviewChange?.();
	offPreviewChange = null;
	//面板关掉就没人能再点「停止」了，顺手把还在响的试听停掉（避免离开界面后声音一直循环）
	const previewTarget = whichWayAudio.getPreviewTarget();
	if (previewTarget?.name === props.name) whichWayAudio.stopPreviewAudio();
});

onUnmounted(() => {
	//浮窗的 DOM 由 Teleport 负责移除；层里空了就把 <html> 下这个容器也删掉
	releaseDerivationWindowLayer();
});
</script>

<style scoped>
/* 列表容器必须撑满面板宽度：条目用的是百分比宽度（90%），父级没有宽度时会被压成一小块 */
.skillList {
	position: relative;
	width: 100%;
}

.skillWrapper {
	position: relative;
	width: 90%;
	background-color: rgba(49, 49, 49, 0.5);
	overflow: hidden;
	box-shadow: 0 0 5px #313131;
	margin-bottom: 5px;
	margin-right: 5px;
	cursor: pointer;
}

.skillWrapper > .skillInfo {
	position: relative;
	width: 100%;
	margin-top: 10px;
	font-size: 20px;
	font-family: SJZX_youyuan;
	margin-bottom: 5px;
}

.skillWrapper > .headWrapper {
	position: relative;
	width: 100%;
	height: 5%;
	margin-top: 5px;
	margin-left: 5px;
	display: flex;
	align-items: center;
}

.skillWrapper > .headWrapper > .autoSkill {
	position: absolute;
	font-size: 20px;
	color: white;
	right: 10px;
	top: 0;
	font-family: SJZX_youyuan;
	height: 25px;
}

.skillWrapper > .headWrapper > .autoSkillOpened {
	background-color: rgba(0, 128, 0, 0.65);
	border: green 2px solid;
}

.skillWrapper > .headWrapper > .autoSkillClosed {
	background-color: rgba(252, 55, 9, 0.65);
	border: red 2px solid;
	color: gray !important;
}

.skillWrapper > .headWrapper > .skillname {
	position: relative;
	font-size: 30px;
	color: white;
	background: linear-gradient(90deg, #005f70, #cebf28);
	border-radius: 20px;
	padding-left: 8px;
	padding-right: 8px;
	margin-right: 5px;
	font-family: SJZX_hanyi;
}

.skillWrapper > .headWrapper > .dragHandle {
	position: absolute;
	right: 1%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30px;
	padding: 0 8px;
	cursor: move;
	user-select: none;
	opacity: 0.6;
}

.skillWrapper > .headWrapper > .dragHandle:hover {
	opacity: 1;
}

.skillWrapper > .headWrapper > .audioBtn {
	position: relative;
	width: 25px;
	height: 25px;
	background-size: 100% 100%;
	background-image: url("../../../image/ui/Play.png");
	background-color: white;
	border-radius: 50%;
	cursor: pointer;
}

/* 暂停态：图标换成 Pause.png（点下去就是「正在响」，再点即停） */
.skillWrapper > .headWrapper > .audioBtnPlaying {
	background-image: url("../../../image/ui/Pause.png") !important;
}

/* 台词开关：与试听键同一尺寸/位置逻辑，图标用 line.png（白线稿，透明底不需要白色圆底） */
.skillWrapper > .headWrapper > .lineBtn {
	position: relative;
	width: 25px;
	height: 25px;
	margin-left: 6px;
	background-size: 100% 100%;
	background-image: url("../../../image/ui/line.png");
	background-repeat: no-repeat;
	background-position: center;
	cursor: pointer;
	opacity: 0.7;
	/* 与折叠标题的 +/− 保持同一套动效节奏：展开是常态，收起时整体压暗 */
	transition: opacity var(--ak-dur-fast, 0.2s);
}

.skillWrapper > .headWrapper > .lineBtn:hover {
	opacity: 1;
}

/* 已展开：高亮，表示「下方正在显示台词」；收起态是常态半透明 */
.skillWrapper > .headWrapper > .lineBtnOpened {
	opacity: 1;
	filter: drop-shadow(0 0 4px rgba(255, 154, 154, 0.9));
}

/* ---------- 衍生区（技能 / 卡牌共用外壳） ---------- */
.derivationBox {
	position: relative;
	width: 96%;
	margin: 8px 0 6px 2%;
	padding-left: 8px;
	box-sizing: border-box;
	border-left: 3px solid rgba(206, 191, 40, 0.7);
}

.derivationCardBox {
	border-left-color: rgba(0, 151, 218, 0.7);
}

/* 折叠开关做成标题的 ::before：展开是 −、折叠是 +（整行标题即热区） */
.derivationTitle {
	position: relative;
	width: 100%;
	font-size: 18px;
	line-height: 22px;
	font-family: SJZX_youyuan;
	color: #cebf28;
	opacity: 0.9;
	display: flex;
	align-items: center;
	cursor: pointer;
	user-select: none;
}

.derivationTitle:hover {
	opacity: 1;
}

.derivationCardBox > .derivationTitle {
	color: #6fd0ff;
}

.derivationTitle::before {
	content: "-";
	font-family: var(--ak-font-label, SJZX_youyuan);
	font-weight: 700;
	font-size: 18px;
	line-height: 1;
	color: var(--ak-accent, currentColor);
	width: 16px;
	text-align: center;
	margin-right: 6px;
	transition: transform var(--ak-dur-fast, 0.2s);
}

/* + 旋转 90° 看上去仍是 +，过渡因此是“符号转过来变成 −”的动态，而不是凭空加动画 */
.derivationTitleFolded::before {
	content: "+";
	transform: rotate(90deg);
}

.derivationBody {
	position: relative;
	width: 100%;
}

/* 引擎全局 `div{display:inline-block;position:absolute}` 会命中所有 div，
   滚动包装层必须显式声明为普通文档流块，否则内嵌高度塌陷、浮窗内无法滚动。 */
.derivationScroll {
	position: relative;
	display: block;
	width: 100%;
	transition: none;
}

.derivationItem {
	position: relative;
	width: 100%;
	margin-top: 4px;
	background-color: rgba(30, 30, 30, 0.45);
}

.derivationItem > .headWrapper {
	position: relative;
	width: 100%;
	margin-top: 4px;
	margin-left: 5px;
	display: flex;
	align-items: center;
}

.derivationItem > .headWrapper > .dskillname {
	position: relative;
	font-size: 24px;
	color: #dca0a0;
	background: linear-gradient(90deg, #70000d, #d01eb0);
	border-radius: 20px;
	padding-left: 8px;
	padding-right: 8px;
	margin-right: 5px;
	font-family: SJZX_hanyi;
}

.derivationItem > .headWrapper > .audioBtn {
	position: relative;
	width: 22px;
	height: 22px;
	background-size: 100% 100%;
	background-image: url("../../../image/ui/Play.png");
	background-color: white;
	border-radius: 50%;
}

.derivationItem > .headWrapper > .autoSkill {
	position: absolute;
	right: 10px;
	top: 0;
	height: 22px;
	font-size: 18px;
	color: white;
	font-family: SJZX_youyuan;
}

.derivationItem > .headWrapper > .autoSkillOpened {
	background-color: rgba(0, 128, 0, 0.65);
	border: green 2px solid;
}

.derivationItem > .headWrapper > .autoSkillClosed {
	background-color: rgba(252, 55, 9, 0.65);
	border: red 2px solid;
	color: gray !important;
}

.derivationInfo {
	position: relative;
	width: 100%;
	margin-top: 6px;
	margin-bottom: 5px;
	font-size: 18px;
	font-family: SJZX_youyuan;
}

/* 浮窗模式的衍生区会被 Teleport 到 <html> 下，不在 .container-CC-SJZX 内；这里单独补上同样的
   poptip 加粗 + 下划线提示。内嵌与浮窗共用这段 DOM，不依赖是否 Teleport。 */
.skillInfo :deep(noname-poptip),
.derivationInfo :deep(noname-poptip) {
	font-weight: bolder;
	text-decoration: underline;
}

/* ---------- 衍生浮窗（设置「衍生技能/卡牌展示方式」选「浮窗展示」时） ---------- */
/* 与内嵌共用同一段 DOM：浮窗只是把承载它的 .derivationBody 从内嵌布局换成 fixed 定位，
   所以条目内部的样式（试听 / 台词 / 自动发动 / 牌面）完全不用再写一份。
   坐标与层级由 :style 写入，宽度、滚动与外观都交给这里。
   ⚠️ 宽度用 min() 兜住小屏：脚本里 DERIVATION_WINDOW_WIDTH 只是**未渲染前的估算值**，
      摆位与拖拽夹边都按渲染后的真实尺寸算，改这里不必同步改脚本（改估算值只是少一帧跳动）。 */
.derivationBody.derivationWindow {
	position: fixed;
	display: flex;
	flex-direction: column;
	width: min(380px, calc(100vw - 16px));
	/* 初始就保留可用的最小宽高，避免内容很少的窗口扁成一条；极窄 / 极矮视口下随视口收缩 */
	min-width: min(220px, calc(100vw - 16px));
	min-height: min(120px, 70vh, calc(100vh - 16px));
	/* 高度上限兜住「视口比 70vh 还矮」的极端情况；手动缩放后由内联宽高 + maxHeight 接管 */
	max-height: min(70vh, calc(100vh - 16px));
	padding: 0 10px 8px;
	box-sizing: border-box;
	background-color: rgba(18, 18, 18, 0.94);
	border: 1px solid rgba(206, 191, 40, 0.7);
	border-left: 3px solid rgba(206, 191, 40, 0.9);
	border-radius: 6px;
	box-shadow: 0 10px 28px rgba(0, 0, 0, 0.65);
	/* 窗口外层不滚动：滚动交给里面的 .derivationScroll，边角缩放手柄才能固定在窗口边缘 */
	overflow: hidden;
	/* 引擎给所有 div 写了 transition: all .5s：不关掉的话拖动会整块「追」着指针滑 */
	transition: none;
}

/* 滚动层：窗口内部真正滚动的内容区。与外层分开后，标题栏 sticky 仍留在滚动层顶部，
   而缩放手柄位于外层、不会随内容滚走。 */
.derivationBody.derivationWindow > .derivationScroll {
	flex: 1 1 auto;
	min-height: 0;
	overflow-x: hidden;
	overflow-y: auto;
	overscroll-behavior: contain;
	/* 单指纵向滚动留给内容，禁用浏览器页面缩放 / 横向手势，双指捏合交给脚本处理 */
	touch-action: pan-y;
}

/* 衍生卡牌窗口换成蓝色描边，与内嵌的「衍生卡牌」区配色一致 */
.derivationBody.derivationWindow.derivationWindowCard {
	border-color: rgba(0, 151, 218, 0.7);
	border-left-color: rgba(0, 151, 218, 0.9);
}

/* 条目不能被压缩（压缩会把描述文字挤扁），超高交给滚动层 */
.derivationBody.derivationWindow .derivationScroll > .derivationItem,
.derivationBody.derivationWindow .derivationScroll > .derivationCardItem {
	flex: none;
}

/* ---------- 桌面端边缘 / 角落缩放手柄 ---------- */
.derivationResizeHandle {
	position: absolute;
	z-index: 5;
	touch-action: none;
}

.derivationResize-n {
	top: 0;
	left: 16px;
	right: 16px;
	height: 8px;
	cursor: ns-resize;
}

.derivationResize-s {
	bottom: 0;
	left: 14px;
	right: 14px;
	height: 8px;
	cursor: ns-resize;
}

.derivationResize-e {
	right: 0;
	top: 14px;
	bottom: 14px;
	width: 8px;
	cursor: ew-resize;
}

.derivationResize-w {
	left: 0;
	top: 14px;
	bottom: 14px;
	width: 8px;
	cursor: ew-resize;
}

.derivationResize-ne,
.derivationResize-nw,
.derivationResize-se,
.derivationResize-sw {
	width: 14px;
	height: 14px;
}

.derivationResize-nw {
	top: 0;
	left: 0;
	cursor: nwse-resize;
}

.derivationResize-ne {
	top: 0;
	right: 0;
	cursor: nesw-resize;
}

.derivationResize-sw {
	bottom: 0;
	left: 0;
	cursor: nesw-resize;
}

.derivationResize-se {
	bottom: 0;
	right: 0;
	cursor: nwse-resize;
}

/* 右下角画一个小折角，提示窗口可在这里拖动缩放 */
.derivationResize-se::after {
	content: "";
	position: absolute;
	right: 3px;
	bottom: 3px;
	width: 7px;
	height: 7px;
	border-right: 2px solid rgba(206, 191, 40, 0.75);
	border-bottom: 2px solid rgba(206, 191, 40, 0.75);
	pointer-events: none;
}

.derivationWindowCard .derivationResize-se::after {
	border-color: rgba(0, 151, 218, 0.8);
}

/* 手机 / 平板等没有精确指针的设备不显示边缘手柄，改用双指捏合缩放 */
@media (hover: none), (pointer: coarse) {
	.derivationResizeHandle {
		display: none;
	}
}

/* 标题栏同时是拖拽手柄；sticky 让它跟随滚动留在窗口顶部 */
.derivationWindowBar {
	position: sticky;
	top: 0;
	z-index: 1;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	flex: none;
	margin-bottom: 4px;
	/* 右侧多留一点，避免右上角的缩放手柄压住关闭按钮 */
	padding: 6px 8px 6px 0;
	background-color: rgba(18, 18, 18, 0.98);
	border-bottom: 1px solid rgba(206, 191, 40, 0.4);
	cursor: move;
	user-select: none;
	touch-action: none;
	transition: none;
}

.derivationWindowCard > .derivationScroll > .derivationWindowBar {
	border-bottom-color: rgba(0, 151, 218, 0.45);
}

.derivationWindowTitle {
	flex: 1 1 auto;
	min-width: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	font-size: 17px;
	line-height: 22px;
	font-family: SJZX_youyuan;
	color: #cebf28;
}

.derivationWindowCard > .derivationScroll > .derivationWindowBar > .derivationWindowTitle {
	color: #6fd0ff;
}

.derivationWindowClose {
	flex: none;
	width: 22px;
	height: 22px;
	font-size: 20px;
	line-height: 20px;
	text-align: center;
	color: #f0f0f0;
	background-color: rgba(0, 0, 0, 0.4);
	border: 1px solid rgba(255, 255, 255, 0.35);
	border-radius: 4px;
	cursor: pointer;
	opacity: 0.8;
	transition: none;
}

.derivationWindowClose:hover {
	opacity: 1;
	background-color: rgba(255, 255, 255, 0.16);
}

/* ---------- 技能台词 ---------- */
/* 台词区沿用衍生区外壳（左边框 + 缩进），只换颜色，与「衍生技能/衍生卡牌」区分 */
.lineBox {
	border-left-color: rgba(255, 107, 107, 0.7);
}

/* 每条台词前的播放键：与 head 上的试听键同一套画法（Play ⇄ Pause），只是小一号 */
.lineItem {
	position: relative;
	display: flex;
	align-items: flex-start;
	gap: 4px;
	width: 100%;
	margin-top: 4px;
	font-size: 18px;
	line-height: 24px;
	font-family: SJZX_youyuan;
	color: #f0f0f0;
	word-break: break-word;
}

.lineItem > .linePlayBtn {
	flex: none;
	width: 18px;
	height: 18px;
	margin-top: 3px;
	background-size: 100% 100%;
	background-image: url("../../../image/ui/Play.png");
	background-color: white;
	border-radius: 50%;
	cursor: pointer;
	opacity: 0.75;
	position: relative;
}

.lineItem > .linePlayBtn:hover {
	opacity: 1;
}

.lineItem > .linePlayBtnPlaying {
	background-image: url("../../../image/ui/Pause.png") !important;
	opacity: 1;
}

/* 序号做成定宽左标，换行时正文仍能对齐在序号右侧 */
.lineItem > .lineIndex {
	position: relative;
	flex: none;
	min-width: 18px;
	opacity: 0.75;
}

/* 「无台词」是缺省态，压暗一档，不与真台词抢注意力 */
.lineEmpty,
.lineEmptyText {
	opacity: 0.55;
	font-style: italic;
	position: relative;
}

/* 文本块自己撑开剩余宽度：flex 容器里长台词才好换行 */
.lineText {
	flex: 1 1 auto;
	min-width: 0;
	position: relative;
}

.lineEmpty {
	padding-left: 2px;
}

/* 附属技能自己的台词区：套在 .derivationItem 内部，所以再缩进一档、边框更细，
   与父技能的台词区（.lineBox）在视觉上区分开 */
.derivationLineBox {
	position: relative;
	width: calc(100% - 10px);
	margin: 4px 0 6px 8px;
	padding-left: 8px;
	box-sizing: border-box;
	border-left: 2px solid rgba(255, 107, 107, 0.55);
}

/* 附属技能 head 上的台词开关：父级样式用的是 `.skillWrapper > .headWrapper > .lineBtn`
   直接子选择器，套不到衍生条目里，所以这里要整套重写一遍。
   尺寸比父技能的小一号（22px 的试听键旁边放 25px 会顶出去）。 */
.derivationItem > .headWrapper > .lineBtnSmall {
	position: relative;
	width: 20px;
	height: 20px;
	margin-left: 4px;
	background-image: url("../../../image/ui/line.png");
	background-size: 100% 100%;
	background-repeat: no-repeat;
	background-position: center;
	cursor: pointer;
	opacity: 0.7;
	transition: opacity var(--ak-dur-fast, 0.2s);
}

.derivationItem > .headWrapper > .lineBtnSmall:hover {
	opacity: 1;
}

.derivationItem > .headWrapper > .lineBtnOpened {
	opacity: 1;
	filter: drop-shadow(0 0 4px rgba(255, 154, 154, 0.9));
}

/* ---------- 衍生卡牌 ---------- */
.derivationCardItem {
	position: relative;
	width: 100%;
	margin-top: 4px;
	display: flex;
	align-items: flex-start;
}

/* 引擎的 `.button.card` 是 90×90 外加 6px 外边距，这里按它的尺寸留出空位；
   牌面本体交给引擎样式（.buttons 下的缩放规则要生效，所以宿主带 buttons 类） */
.derivationCards {
	position: relative;
	flex: 0 0 auto;
	width: 102px;
}

.cardText {
	position: relative;
	flex: 1 1 auto;
	min-width: 0;
	padding-right: 8px;
}

.cardName {
	position: relative;
	width: 100%;
	font-size: 22px;
	line-height: 26px;
	font-family: SJZX_hanyi;
	color: #f5f5f5;
}
</style>

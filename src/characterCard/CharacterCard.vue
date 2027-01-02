<template>
	<div
		class="container-CC-SJZX"
		:class="{ charCardAdjustingPreview: preview && isAdjusting }"
		:style="backgroundStyle"
		@pointerdown="onPreviewAdjustPointerDown"
		@pointermove="onPreviewAdjustPointerMove"
		@pointerup="onPreviewAdjustPointerUp"
		@pointercancel="onPreviewAdjustPointerUp"
		@wheel="onPreviewAdjustWheel"
	>
		<!-- 势力 logo（明日方舟图标反色；没有图标就显示势力文字） -->
		<div v-if="!preview" class="camplogo-wrapper">
			<div class="img-def" :class="{ arknightCamp: camp.useFilter }" :style="camp.logoUrl ? { backgroundImage: `url('${camp.logoUrl}')` } : null">
				<div v-if="!camp.logoUrl && camp.text" class="group-text">{{ camp.text }}</div>
			</div>
		</div>

		<!-- 顶部菜单 -->
		<div v-if="!preview" class="topMenu-wrapper">
			<div class="btn-back" @click="close">
				<div class="imageBox"><img :src="uiUrl('back.png')" alt="" /></div>
			</div>
			<div v-for="btn in menuButtons" :key="btn.key" class="btn-background" :class="{ 'btn-selected-SJZX': panel === btn.key }" @click="panel = btn.key">
				<div class="btn-enSJZX">{{ btn.en }}</div>
				<div class="btn-cnSJZX">{{ btn.cn }}</div>
				<div class="btnImage-wrapper"><img class="btn-img" :src="uiUrl(btn.image)" alt="" /></div>
			</div>
		</div>

		<!-- 皮肤名 / 作者 / 配音 -->
		<div v-if="!preview" class="skinnameAudio-wrapper">
			<div class="skinnameWrapper">
				<div class="titleWrapper">
					<div class="imageWrapper"><img :src="uiUrl('painter.png')" alt="" /></div>
					<div class="textWrapper">{{ skinName }}</div>
				</div>
			</div>
			<div class="designerWrapper">
				<div class="titleWrapper">
					<div class="imageWrapper"><img class="imageLimit" :src="uiUrl('designer.png')" alt="" /></div>
					<div class="textWrapper">{{ designers }}</div>
				</div>
			</div>
			<div class="audioWrapper" :style="audioCollapsed ? null : { height: `${(audioLangs.length + 1) * 50}px` }">
				<div class="audioTitleWrapper">
					<div class="imageWrapper"><img :src="uiUrl('cv.png')" alt="" /></div>
					<div class="textWrapper">{{ audioText }}</div>
					<div class="collapseWrapper" @click="audioCollapsed = !audioCollapsed">
						<img :src="uiUrl(audioCollapsed ? 'plus.png' : 'sub.png')" style="height: 50%" alt="" />
					</div>
				</div>
				<div class="content">
					<div v-for="lang in audioLangs" :key="lang" class="selectWrapper" @click="selectLang(lang)">
						<div :class="lang === audioLang ? 'choice' : 'nochoice'"></div>
						<div :class="lang === audioLang ? 'choice-contentTextWrapper' : 'nochoice-contentTextWrapper'">
							<div class="selectTextSJZX">{{ langText(lang) }}</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- 称号 / 武将名 / 体力 -->
		<div v-if="!preview" class="charName-wrapper">
			<!-- 称号与武将名都允许 HTML：称号里的 `<font color=...>` 就是靠它上色的（原实现用的 innerHTML） -->
			<div class="charNameTitleWrapper"><div class="charNameTitle" v-html="charTitle"></div></div>
			<!-- 名字用 get.slimNameHorizontal 生成：前缀会被包进引擎的 prefixSpan（带 lib.namePrefix 的颜色 / data-nature），
				 否则「精逻格斯」的「精」只会是一段普通白字；宽度不够时由 fitCharName 缩小字号，不再横向滚动裁切。 -->
			<div ref="charNameWrapperEl" class="charNameTextWrapper"><div ref="charNameTextEl" class="charNameText" v-html="charText"></div></div>
			<div class="hpWrapper">
				<template v-if="hp.maxHp + hp.hujia > 6">
					<div class="hpNumWrapper">
						<div class="actualHpSJZX"></div>
						<div class="hpNumText">{{ hp.hp }}/{{ hp.maxHp }}</div>
					</div>
					<div v-if="hp.hujia > 0" class="hpNumWrapper">
						<div class="shieldSJZX"></div>
						<div class="hpNumText">{{ hp.hujia }}</div>
					</div>
				</template>
				<template v-else>
					<div v-for="i in hp.maxHp" :key="`hp${i}`" :class="i <= hp.hp ? 'actualHpSJZX' : 'emptyHpSJZX'"></div>
					<div v-for="i in hp.hujia" :key="`shield${i}`" class="shieldSJZX"></div>
				</template>
			</div>
		</div>

		<!--
			立绘与动皮互斥渲染，二者各占一个等大的容器：
			- 有动皮（且已开启、动皮总开关开着）→ 只渲染 .charDycWrapper，动皮由 spineWorker 挂在 .charDyc 上，静态立绘不再叠在下面；
			- 否则 → 只渲染 .charImageWrapper，画静态立绘。
			动皮挂载点换成 .charDyc 也让 spineCache 的键（非 Player 目标按 className 记）与静态立绘分开。
		-->
		<div v-if="dycShown" ref="charDycWrapperEl" class="charDycWrapper" :style="portraitTransformStyle">
			<div ref="charDycEl" class="charDyc" data-dyc-fit="contain"></div>
		</div>
		<div v-else ref="charImageWrapperEl" class="charImageWrapper" :class="{ 'charImageWrapper-plot': isPlotChar }" :style="portraitTransformStyle">
			<div ref="charImageEl" class="charImage" :style="charImageStyle"></div>
		</div>
		<!-- 动皮开关：与两个容器平级。放进 charDycWrapper 里会在关闭动皮时随它一起被卸载，按钮就没机会再打开了 -->
		<div v-if="!preview" class="charSkinBottomUIWrapper" :style="{ display: hasDynamicSkin ? '' : 'none' }">
			<div class="buttonWrapper" :class="{ 'buttonWrapper-enableSkinBG': dynamicEnabled }" @click="toggleDynamicSkin">
				<div class="buttonText">{{ dynamicEnabled ? "关闭动皮" : "开启动皮" }}</div>
			</div>
		</div>

		<!-- 右侧面板 -->
		<div v-if="!preview" class="displayArenaSJZX">
			<SkillPanel v-if="panel === 'skill'" :name="name" />
			<SkinPanel v-else-if="panel === 'skin'" :name="name" @skinChange="onSkinChange" />
			<ModulePanel v-else-if="panel === 'mode'" :name="name" />
			<BackgroundPanel v-else-if="panel === 'background'" :value="background" @select="onBackgroundSelect" />
			<ResumePanel v-else :name="name" />
		</div>

		<!-- 使用AI提示 -->
		<div v-if="!preview && llm" class="UseLLMTips-wrapper">
			<div class="LLM-wrapper">
				<div class="LLM-Icon">
					<img :src="LLM_icon" alt="" class="imageLimit" />
				</div>
				<div class="LLM-Text">{{ LLM_name }}</div>
			</div>
			<div class="LLM-Content">技能代码由AI生成</div>
		</div>

		<!-- 游戏内按 F 的调整模式：整卡透明层接管拖动 / 滚轮，HUD 浮在最上方。
		     开发面板的预览已经有面板工具行与读数，不渲染任何额外遮罩 / HUD，直接在根节点接收拖动与滚轮。 -->
		<div
			v-if="isAdjusting && !preview"
			ref="adjustLayerEl"
			class="charCardAdjustLayer"
			@pointerdown="onAdjustPointerDown"
			@pointermove="onAdjustPointerMove"
			@pointerup="onAdjustPointerUp"
			@pointercancel="onAdjustPointerUp"
			@wheel.prevent="onAdjustWheel"
			@contextmenu.prevent
		>
			<div class="charCardAdjustHud" @pointerdown.stop @wheel.stop>
				<div class="charCardAdjustTitle">武将卡立绘调整 · F 模式</div>
				<div class="charCardAdjustLine">{{ name }} · {{ skinName }} · {{ dycShown ? "动皮" : "静皮" }}</div>
				<div class="charCardAdjustLine">
					X {{ portraitPos.x.toFixed(3) }} · Y {{ portraitPos.y.toFixed(3) }} · 缩放 {{ portraitPos.scale.toFixed(2) }}×
				</div>
				<div class="charCardAdjustTip">拖动移动 · 滚轮缩放 · 方向键微调位置 · Shift+方向键大步 · +/- 缩放</div>
				<div class="charCardAdjustButtons">
					<button type="button" class="charCardAdjustBtn" @click.stop="resetCurrentPortrait">重置当前</button>
					<button type="button" class="charCardAdjustBtn" @click.stop="exitAdjustMode">退出（F）</button>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
/**
 * 驶舰之向武将卡（原 `src/characterCard/index.ts` + `click.ts` 造 DOM、`css/characterCard.css` 提供样式的模式，
 * 已整体组件化：界面由本组件与 `./panels/*.vue` 渲染，样式改为各组件内的 scoped 样式）。
 *
 * 对外接口只有 `create(name)` 与关闭回调：
 * - 由 `WhichWayCharacterCard.create()` 用 `createApp(CharacterCard, { name, onClose })` 挂载；
 * - 关闭（返回键）时调用 `onClose`，由外部卸载 Vue 应用、复原界面并 `game.resume2()`；
 * - 默认展示「技能」面板（与原实现打开后调用 `click.skill()` 一致）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { lib, get, game } from "noname";
import { whichWayFile } from "../file.js";
import { whichWayUtil } from "../utill.js";
import { whichWaySkin } from "../skin/index.ts";
import { whichWayAudio } from "../audio/index.ts";
import { whichWayToast } from "../toast/index.ts";
import { whichWayArknight } from "../arknight/index.ts";
import { spineWorker } from "../skin/spineWork.js";
import { whichWayCharacterModules } from "../modules/index.js";
import { getDesigner, getCamp, getLLM } from "../packs/base/index.js";
import { getGroupData } from "../packs/base/groups.js";
import SkillPanel from "./panels/SkillPanel.vue";
import SkinPanel from "./panels/SkinPanel.vue";
import ModulePanel from "./panels/ModulePanel.vue";
import ResumePanel from "./panels/ResumePanel.vue";
import BackgroundPanel from "./panels/BackgroundPanel.vue";
import { characterCardPrefixConfigVersion } from "./namePrefix.ts";
import {
	CHAR_CARD_POS_MAX_SCALE,
	CHAR_CARD_POS_MIN_SCALE,
	charCardPosVersion,
	flushCharCardPos,
	getCharCardPos,
	resetCharCardPos,
	setCharCardPos,
} from "./charCardPos.ts";

const props = defineProps({
	/** 武将名（char id） */
	name: { type: String, required: true },
	/** 关闭回调：由 WhichWayCharacterCard 卸载应用并复原 */
	onClose: { type: Function, default: null },
	/** 预览模式：只保留背景与立绘/动皮，不挂载菜单、右侧面板、音频等交互，供开发面板复用同一张卡 */
	preview: { type: Boolean, default: false },
	/** 预览皮肤名（preview=true 时生效） */
	previewSkin: { type: String, default: "" },
	/** 预览是否展示动皮（preview=true 时生效；对应皮肤没有动皮数据时自动回退静皮） */
	previewDynamic: { type: Boolean, default: false },
	/** 预览模式下是否处于拖拽调整状态（由面板开关控制，避免预览卡自己抢 F 键） */
	previewAdjust: { type: Boolean, default: false },
});

/**
 * 武将卡背景（存 `extension_WhichWay_characterCardBackground`，值为 `<scheme>:<file>`）。
 *
 * `background` 是**选中值**（背景面板的高亮跟着它走，点一下立刻变），
 * `shownBackground` 是**已解码完成、真正画出来的那张**：直接改 `backgroundImage` 时，
 * 浏览器要等新图解码完才会上色，而 `image/background` 里的图动辄两三兆，中间会有一段纯白/纯黑的空窗
 * （而且同一时刻只有一张图在解码，点了别的还得再排队）。所以先把新图取到解码完再一次性换上去。
 */
const DEFAULT_BACKGROUND = "ui:background/default.png";
const background = ref(whichWayUtil.config("characterCardBackground") || DEFAULT_BACKGROUND);
const shownBackground = ref(background.value);

/**
 * 背景图是否真的加载得出来。
 *
 * 配置里存的可能是**旧目录**下的文件名（`image/background/` 迁移过一次），或者玩家手动改过存档，
 * 这时 `background-image` 指向一张 404 的图 —— 浏览器什么都不画，整张武将卡就只剩透明底，
 * 看起来就是「武将卡背景丢了」。加载失败就退回默认背板。
 */
const backgroundBroken = ref(false);
const backgroundUrl = computed(() => whichWayFile.compilePath(shownBackground.value));
const backgroundStyle = computed(() => {
	const url = backgroundBroken.value ? whichWayFile.compilePath(DEFAULT_BACKGROUND) : backgroundUrl.value;
	return { backgroundImage: `url("${url}")` };
});

/** 当前右侧面板：skill / skin / mode / background / resume */
const panel = ref("skill");

/** `image/ui/` 下的静态图 */
const uiUrl = file => whichWayFile.compilePath(`ui:${file}`);

/** image\decoration 下的静态图 */
const decUrl = file => whichWayFile.compilePath(`logo:${file}`);

/** 势力 logo / 反色 / 势力文字（原 createCampLogo 的逻辑） */
const camp = computed(() => {
	const campName = getCamp(props.name);
	const char = get.character(props.name);
	//角色的自定义阵营（如埃癸斯的 `persona`）也参与查表
	const arknightsCamp = char?.whichWay?.arknight?.camp;
	const groupInfo = getGroupData(char?.group, whichWayUtil.getCharExtConfig(props.name)?.reallyGroup, arknightsCamp);
	const arknightLogo = arknightsCamp || groupInfo?.logo || groupInfo?.reallyGroup;
	const useFilter = groupInfo?.filter ?? !!arknightLogo;
	if (arknightLogo) return { useFilter, logoUrl: `${whichWayFile.extDir}image/camplogo/arknight/${arknightLogo}.png`, text: "" };
	if (campName) return { useFilter, logoUrl: `${whichWayFile.extDir}image/camplogo/noname/name_${campName}.png`, text: "" };
	return { useFilter: false, logoUrl: "", text: lib.translate[char?.group] || "" };
});

/** 称号 / 名字 / 体力 */
const charTitle = computed(() => lib.characterTitle[props.name] || "");
/**
 * 武将显示名（允许 HTML）：
 * 不能直接用 `get.translation()` —— 它只返回纯文本「精逻格斯」，前缀不会着色。
 * `get.slimNameHorizontal()` 是引擎给玩家名用的同一套渲染：把 `_prefix` 匹配的前缀拆出来，
 * 逐个交给 `get.prefixSpan()`（内部读 `lib.namePrefix` 的 color / nature，并尊重
 * `buttoncharacter_prefix` 的 默认 / 不显示颜色 / 不显示前缀 三档设置）。
 */
const charText = computed(() => {
	// `lib.config` 不是响应式对象：读一次版本号，让 `game.saveConfig` 修改「武将前缀」后，
	// 已打开的卡也立即按最新设置重算（`off` 隐藏前缀 / `simple` 不显示颜色），并触发下面的字号重算。
	void characterCardPrefixConfigVersion.value;
	return get.slimNameHorizontal(props.name) || get.translation(props.name);
});
const hp = computed(() => {
	const { maxHp = 0, hp = 0, hujia = 0 } = get.character(props.name) || {};
	return { maxHp, hp, hujia };
});

/* ============================ 武将名自适应缩放 ============================ */

/** 名字的基础字号，与样式里 `.charNameText` 的 font-size 保持一致 */
const CHAR_NAME_MAX_FONT_SIZE = 52;
/** 名字再长也保留的下限字号（只为避免除零 / 负字号；正常武将名远达不到这个下限） */
const CHAR_NAME_MIN_FONT_SIZE = 1;

const charNameWrapperEl = ref(null);
const charNameTextEl = ref(null);
/** @type {ResizeObserver | null} */
let charNameResizeObserver = null;

/**
 * 按 `.charNameTextWrapper` 的实际宽度调整 `.charNameText` 的字号：
 * 能放下就保持 52px，放不下就按 自然宽度 / 可用宽度 的比例缩小，保证整段名字完整显示、不截断。
 *
 * 注意两个容易踩的坑：
 * - 无名杀 `layout.css` 有全局 `div { display: inline-block; position: absolute; transition: all 0.5s; }`，
 *   `.charNameText` 的样式里显式钉住 display / position 并写 `transition: none !important`，
 *   否则改字号会触发过渡：刚写入的字号还没生效，量到的宽度就不对，而且用户会看到名字慢慢缩。
 * - 量的是 `.charNameText` 自己的 `scrollWidth`（它 `width: max-content`，宽度只由文字决定），
 *   不能量外层 wrapper —— wrapper 宽度固定，溢出时看不出文字真实长度。
 */
function fitCharName() {
	const wrapper = charNameWrapperEl.value;
	const text = charNameTextEl.value;
	if (!wrapper || !text) return;
	const available = wrapper.clientWidth;
	if (!available) return;
	// 先回到基准字号量一次自然宽度；字体变化 / 容器变宽时也能从基准重新估，字号不会被上次的结果锁死
	text.style.fontSize = `${CHAR_NAME_MAX_FONT_SIZE}px`;
	const naturalWidth = text.scrollWidth;
	if (!naturalWidth) return;
	let fontSize = CHAR_NAME_MAX_FONT_SIZE;
	if (naturalWidth > available) {
		fontSize = Math.max(CHAR_NAME_MIN_FONT_SIZE, (CHAR_NAME_MAX_FONT_SIZE * available) / naturalWidth);
		// 向下取到两位小数，避免四舍五入后又超出一点点
		fontSize = Math.floor(fontSize * 100) / 100;
		text.style.fontSize = `${fontSize}px`;
		// scrollWidth 是整数像素，按比例算出的字号可能仍因取整差 1px；继续微调直到真的不溢出
		while (fontSize > CHAR_NAME_MIN_FONT_SIZE && text.scrollWidth > available) {
			fontSize = Math.max(CHAR_NAME_MIN_FONT_SIZE, fontSize - 0.25);
			text.style.fontSize = `${fontSize}px`;
		}
	}
}

//名字变化后（换武将等）重新适配
watch(charText, () => nextTick(fitCharName));

/** 顶部菜单：简介 / 技能 / 皮肤 / 模组（有模组才显示）/ 背景 */
const menuButtons = computed(() => {
	const buttons = [
		{ key: "resume", en: "QUIT", cn: "简介", image: "resume.png" },
		{ key: "skill", en: "SKILL", cn: "技能", image: "skill.png" },
		{ key: "skin", en: "SKIN", cn: "皮肤", image: "skin.png" },
	];
	if (whichWayCharacterModules.getCharModules(props.name, false)) buttons.push({ key: "mode", en: "MODE", cn: "模组", image: "mode.png" });
	buttons.push({ key: "background", en: "BG", cn: "背景", image: "back_switch.png" });
	return buttons;
});

/** 当前皮肤名 / 作者 / 立绘（预览模式从 props 取，不改用户的全局皮肤选择） */
const initialSkinName = props.preview ? props.previewSkin || whichWaySkin.getCurentSkin(props.name) : whichWaySkin.getCurentSkin(props.name);
const skinName = ref(initialSkinName);
const designers = computed(() => getDesigner(props.name).join("、"));
const charImageEl = ref(null);
/** 立绘 / 动皮外层框：调整的位移作用在这一层，缩放作用在内层画面 */
const charImageWrapperEl = ref(null);
const charDycWrapperEl = ref(null);
/** 动皮挂载元素（在 charDycWrapper 内，只渲染动皮时存在） */
const charDycEl = ref(null);
/** 取某张皮肤的静态立绘路径；预览必须按「这张卡正在预览的皮肤」取，不能读玩家当前的全局皮肤 */
function portraitPathFor(name, skin) {
	if (!props.preview) return whichWaySkin.getCurrentSkinPath(name);
	return whichWaySkin.getCharacterSkin(name, skin)?.path || whichWaySkin.getCurrentSkinPath(name);
}
/**
 * 立绘路径。皮肤配置存在扩展侧的普通对象里（不是响应式数据），
 * 所以用 ref 存路径、换肤后由 onSkinChange 手动同步：
 * 若直接用 computed 去读存储，它只在首次渲染算一次 —— 切到"没有动皮"的皮肤时立绘不更新，
 * 切到"有动皮"的皮肤时又被 spine 层盖住显得正常，表现出来就是"时灵时不灵"。
 */
const skinPath = ref(portraitPathFor(props.name, initialSkinName));
const charImageStyle = computed(() => {
	//必须给 url() 加引号：皮肤名可以带空格（如「夏卉 FA075.png」），未加引号的 url() 是非法 CSS，整条声明会被丢掉（立绘显示不出来）
	const url = skinPath.value;
	return { backgroundImage: url.startsWith("url") ? url : `url("${url}")` };
});

/**
 * 是否「驶舰之向角色，但不是明日方舟实装干员」（剧情干员 `plot_*`、自创干员 `*mrfz` 等）。
 *
 * 这类角色的立绘是社区/自制素材，**规格完全没统一**（长宽比从 1:2 到 1:1 都有、四周还常带底色），
 * 直接按实装干员那套 `.charImage`（50% 宽 + `contain`）画出来会偏大、边缘也是硬切。
 * 为真时保留收窄的框与径向遮罩（见 `.charImageWrapper-plot` 的样式注释）；
 * 动皮不套这套限制，走自己的透明完整展示。
 */
const isPlotChar = computed(() => window.whichWaySave.hasChar(props.name) && !whichWayArknight.isArknght(props.name));

/** 动皮：该皮肤有没有动皮数据、以及是否已开启 */
const hasDynamicSkin = ref(false);
const dynamicEnabled = ref(false);
function refreshDynamicSkin() {
	const skin = props.preview ? skinName.value : whichWaySkin.getCurentSkin(props.name);
	hasDynamicSkin.value = !!spineWorker.getSkinData(props.name, skin);
	dynamicEnabled.value = props.preview ? !!props.previewDynamic : spineWorker.isEnabledSkin(props.name, skin);
}

/**
 * 动皮此刻是否真的会画出来：有动皮数据、这张皮肤没被单独关掉、且动皮总开关是开的。
 * 为真时只渲染 charDycWrapper（静态立绘容器随之卸载），为假时反过来只渲染 charImageWrapper。
 * 预览模式（开发面板）按面板选择的静/动皮强制渲染，不受玩家全局开关影响。
 */
const dycShown = computed(() => {
	if (!hasDynamicSkin.value) return false;
	if (props.preview) return !!props.previewDynamic;
	return dynamicEnabled.value && spineWorker.needEnable();
});
/** 当前实际展示的立绘类型：动皮用 dynamic 参数、静皮用 static 参数，两套参数互不共用 */
const portraitMode = computed(() => (dycShown.value ? "dynamic" : "static"));

/** 动皮的挂载点：动皮渲染时是 charDyc，否则是静态立绘元素（此时 updateDyc 只做清理，不会再挂新的动皮） */
const dycMountEl = computed(() => (dycShown.value ? charDycEl.value : charImageEl.value));
/** 把动皮挂到当前该显示的那个容器上；v-if 切换后要等 Vue 把 DOM 补出来才能拿到元素 */
async function mountDyc() {
	await nextTick();
	if (props.preview) {
		if (!dycShown.value || !charDycEl.value) return;
		// 按显式皮肤名并忽略禁用开关强制加载：面板必须能预览任意动皮（包括当前被玩家关掉或非当前皮肤的）
		await spineWorker.updateDycBySkin(props.name, skinName.value, charDycEl.value, "default", true);
		return;
	}
	if (!dycMountEl.value) return;
	await spineWorker.updateDyc(props.name, dycMountEl.value);
}

/** 开发面板切换预览武将 / 皮肤 / 静动皮时同步（普通打开武将卡不走这里，仍由 onSkinChange / toggleDynamicSkin 驱动） */
watch(
	() => [props.preview ? props.name : "", props.preview ? props.previewSkin : "", props.preview ? props.previewDynamic : false],
	async () => {
		if (!props.preview) return;
		const nextSkin = props.previewSkin || whichWaySkin.getCurentSkin(props.name);
		skinName.value = nextSkin;
		skinPath.value = portraitPathFor(props.name, nextSkin);
		refreshDynamicSkin();
		await mountDyc();
	}
);

/* ============================ 立绘位置 / 大小调整 ============================ */

/**
 * 持久化设定：干员 id + 立绘类型（静皮 / 动皮）+ 皮肤名 → { x, y, scale }，存 json/charCardPos.json。
 * x / y 是外层框宽高的比例，scale 是画面缩放倍率（1 为原始）。
 * 静态立绘与动态立绘各用一套参数：同名皮肤切到动皮 / 静皮时分别读取和写入各自的数据。
 *
 * 为什么位移加在外层框、缩放加在内层画面：
 * - 动皮 spineWorker 的 fit() 会用 getBoundingClientRect 回读 .sjzxDycWrapper 的渲染尺寸并与宿主
 *   clientWidth/Height 对比；如果在外层框上套 scale，读数会被缩放放大、fit 误判为「没对齐」并空转重试。
 *   把 scale 下放到 .spine-player / .charImage（内层，不改变容器几何），fit 的读数保持正确；
 *   translate 只改变位置不改变宽高，放外层安全。两者组合与整框 translate+scale 的视觉效果一致。
 * - 位移百分比相对外层框，所以同一份数据在不同分辨率 / 预览小舞台与全屏卡面上按比例一致。
 */
const portraitPos = computed(() => {
	void charCardPosVersion.value;
	return getCharCardPos(props.name, skinName.value, portraitMode.value);
});
const portraitTransformStyle = computed(() => {
	const pos = portraitPos.value;
	return {
		transform: `translate(${(pos.x * 100).toFixed(4)}%, ${(pos.y * 100).toFixed(4)}%)`,
		transformOrigin: "center center",
		"--char-card-scale": String(pos.scale),
	};
});

/** 普通打开武将卡时按 F 进入 / 退出调整；预览卡由面板的 previewAdjust 控制 */
const adjustMode = ref(false);
const isAdjusting = computed(() => (props.preview ? !!props.previewAdjust : adjustMode.value));
const adjustLayerEl = ref(null);
/** 当前按下的指针（支持双指捏合缩放）与上一次两指间距 */
const adjustPointers = new Map();
let adjustPinchDistance = 0;

/** 当前真正显示立绘 / 动皮的外层框（v-if 二选一） */
function activePortraitWrapper() {
	return (dycShown.value ? charDycWrapperEl.value : charImageWrapperEl.value) || null;
}

function applyPortraitPos(next) {
	setCharCardPos(props.name, skinName.value, portraitMode.value, next);
}

/** 屏幕像素位移 → 归一化的 x / y 增量（除以界面缩放与立绘框自身布局尺寸） */
function movePortraitByScreenDelta(dxScreen, dyScreen) {
	const wrapper = activePortraitWrapper();
	if (!wrapper) return;
	const width = wrapper.clientWidth;
	const height = wrapper.clientHeight;
	if (!width || !height) return;
	const zoom = game.documentZoom || 1;
	const pos = getCharCardPos(props.name, skinName.value, portraitMode.value);
	applyPortraitPos({ x: pos.x + dxScreen / zoom / width, y: pos.y + dyScreen / zoom / height, scale: pos.scale });
}

/** 按倍率缩放当前立绘（结果自动夹进允许区间） */
function zoomPortraitBy(factor) {
	const pos = getCharCardPos(props.name, skinName.value, portraitMode.value);
	const nextScale = Math.min(CHAR_CARD_POS_MAX_SCALE, Math.max(CHAR_CARD_POS_MIN_SCALE, pos.scale * factor));
	if (nextScale === pos.scale) return;
	applyPortraitPos({ x: pos.x, y: pos.y, scale: nextScale });
}

function currentPinchDistance() {
	const points = [...adjustPointers.values()];
	if (points.length < 2) return 0;
	return Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
}

function onAdjustPointerDown(event) {
	if (event.pointerType === "mouse" && event.button !== 0) return;
	event.preventDefault();
	event.stopPropagation();
	adjustPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	if (adjustPointers.size === 2) adjustPinchDistance = currentPinchDistance();
	try {
		event.currentTarget.setPointerCapture?.(event.pointerId);
	} catch {}
}

function onAdjustPointerMove(event) {
	const last = adjustPointers.get(event.pointerId);
	if (!last) return;
	event.preventDefault();
	adjustPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
	// 双指：按两指间距变化缩放（不移动，避免捏合时画面乱跑）
	if (adjustPointers.size >= 2) {
		const nextDistance = currentPinchDistance();
		if (adjustPinchDistance > 0 && nextDistance > 0) zoomPortraitBy(nextDistance / adjustPinchDistance);
		adjustPinchDistance = nextDistance;
		return;
	}
	movePortraitByScreenDelta(event.clientX - last.x, event.clientY - last.y);
}

function onAdjustPointerUp(event) {
	if (!adjustPointers.has(event.pointerId)) return;
	adjustPointers.delete(event.pointerId);
	try {
		event.currentTarget.releasePointerCapture?.(event.pointerId);
	} catch {}
	if (adjustPointers.size < 2) adjustPinchDistance = 0;
	// 松手就落盘，不等防抖计时器
	flushCharCardPos();
}

function onAdjustWheel(event) {
	event.preventDefault();
	const delta = Number(event.deltaY) || 0;
	// 向上滚（deltaY<0）放大；指数映射保证每一格手感一致，每格约 ±10%~23%
	const factor = Math.min(1.25, Math.max(0.8, Math.exp(-delta * 0.002)));
	zoomPortraitBy(factor);
	// 滚轮会连续触发几十次：这里只更新内存并交给 300ms 防抖合并落盘，退出 / 卸载时再 flush
}

/** 面板预览没有独立遮罩，直接在整卡根节点处理拖动 / 捏合；右键等其它事件照常冒泡给面板 */
function onPreviewAdjustPointerDown(event) {
	if (!props.preview || !isAdjusting.value) return;
	onAdjustPointerDown(event);
}
function onPreviewAdjustPointerMove(event) {
	if (!props.preview || !isAdjusting.value) return;
	onAdjustPointerMove(event);
}
function onPreviewAdjustPointerUp(event) {
	if (!props.preview || !isAdjusting.value) return;
	onAdjustPointerUp(event);
}
function onPreviewAdjustWheel(event) {
	if (!props.preview || !isAdjusting.value) return;
	onAdjustWheel(event);
}

/** 重置当前干员 + 皮肤的立绘设定为默认（0,0,1），同时删掉存档条目 */
function resetCurrentPortrait() {
	const existed = resetCharCardPos(props.name, skinName.value, portraitMode.value);
	flushCharCardPos();
	const kindLabel = portraitMode.value === "dynamic" ? "动皮" : "静皮";
	whichWayToast.showToast(existed ? `[驶舰之向] 已重置 ${skinName.value} 的${kindLabel}立绘调整` : "[驶舰之向] 当前立绘已是默认位置 / 大小", 2000);
}

/** 退出游戏内 F 调整模式（预览卡的调整由开发面板开关直接控制） */
function exitAdjustMode() {
	adjustPointers.clear();
	adjustPinchDistance = 0;
	if (!adjustMode.value) return;
	adjustMode.value = false;
	flushCharCardPos();
}

/** 是否正在输入框中打字（此时 F / 方向键 / 滚轮不抢键盘） */
function isEditableTarget(target) {
	if (!(target instanceof HTMLElement)) return false;
	if (target.isContentEditable) return true;
	const tag = target.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/** 全局快捷键：F 开关调整；调整中支持方向键微调位置、+/- 缩放、Esc 退出 */
function onWindowKeyDown(event) {
	if (props.preview || event.repeat) return;
	if (isEditableTarget(event.target)) return;
	const key = event.key;
	if (!event.ctrlKey && !event.metaKey && !event.altKey && (key === "f" || key === "F")) {
		event.preventDefault();
		event.stopPropagation();
		if (adjustMode.value) {
			exitAdjustMode();
		} else {
			adjustMode.value = true;
			whichWayToast.showToast("[驶舰之向] 已进入武将卡立绘调整：拖动改位置、滚轮缩放、方向键微调，再按 F 退出", 3200);
		}
		return;
	}
	if (!adjustMode.value) return;
	if (key === "Escape") {
		event.preventDefault();
		event.stopPropagation();
		exitAdjustMode();
		return;
	}
	const step = event.shiftKey ? 0.02 : 0.005;
	const pos = getCharCardPos(props.name, skinName.value, portraitMode.value);
	switch (key) {
		case "ArrowLeft":
			event.preventDefault();
			applyPortraitPos({ ...pos, x: pos.x - step });
			break;
		case "ArrowRight":
			event.preventDefault();
			applyPortraitPos({ ...pos, x: pos.x + step });
			break;
		case "ArrowUp":
			event.preventDefault();
			applyPortraitPos({ ...pos, y: pos.y - step });
			break;
		case "ArrowDown":
			event.preventDefault();
			applyPortraitPos({ ...pos, y: pos.y + step });
			break;
		case "+":
		case "=":
			event.preventDefault();
			zoomPortraitBy(event.shiftKey ? 1.05 : 1.02);
			break;
		case "-":
		case "_":
			event.preventDefault();
			zoomPortraitBy(event.shiftKey ? 1 / 1.05 : 1 / 1.02);
			break;
	}
}

/** 配音：当前语言 / 可选语言 / 折叠状态 */
const audioLang = ref(whichWayAudio.getCharacterLang(props.name));
const audioLangs = computed(() => whichWayAudio.getCharacterAvailableLang(props.name) || []);
const audioText = computed(() => whichWayAudio.getCharacterLang(props.name, true));
const audioCollapsed = ref(true);
const langText = lang => whichWayArknight.getVoiceLangTranslation(lang);
async function selectLang(lang) {
	if (lang === audioLang.value) return;
	//不是本扩展的武将无法更改配音
	if (!window.whichWaySave.hasChar(props.name)) {
		whichWayToast.showToast("[驶舰之向] 请勿修改非驶舰之向的武将配音！");
		return;
	}
	await whichWayAudio.setCustomAudio(props.name, lang);
	audioLang.value = lang;
}

/** 换肤（皮肤面板发出）：更新立绘、动皮状态与场上玩家 */
async function onSkinChange({ skinName: name, path }) {
	if (props.preview) return;
	skinName.value = name;
	//立绘路径随选中的皮肤一起手动同步（见 skinPath 处的注释）
	skinPath.value = whichWaySkin.getCurrentSkinPath(props.name);
	refreshDynamicSkin();
	await mountDyc();
	whichWaySkin.refreshSkin();
}

/**
 * 更换武将卡背景（背景面板发出）：配置与高亮立即写入，画面等新图解码完再切。
 * `background.value === value` 的判断是为了连点：只有最后一次选择才允许往画面上盖，
 * 否则先解码完的那张会把后选的那张顶掉。
 */
function onBackgroundSelect(value) {
	if (value === background.value) return;
	background.value = value;
	backgroundBroken.value = false;
	whichWayUtil.saveConfig("characterCardBackground", value);
	const image = new Image();
	image.decoding = "async";
	image.src = whichWayFile.compilePath(value);
	const apply = () => {
		if (background.value !== value) return;
		backgroundBroken.value = false;
		shownBackground.value = value;
	};
	const fail = () => {
		if (background.value === value) backgroundBroken.value = true;
	};
	//decode() 失败（图片损坏/已删除）时回退到默认背景，不能继续引用坏 URL
	image.decode().then(apply, fail);
}

/** 开关动皮 */
async function toggleDynamicSkin() {
	if (props.preview) return;
	const skin = whichWaySkin.getCurentSkin(props.name);
	await spineWorker.toggleDycSkin(props.name, skin);
	refreshDynamicSkin();
	await mountDyc();
	//场上玩家按 name1 / name2 对齐重绘。
	//⚠️ 原来这里手写 `get.name(player) === props.name`：`get.name` 是取**牌名**的函数
	//（apps/core/noname/get/index.js），传 Player 进去没有角色 id 语义，判据恒为 false，
	//整个循环一次都不执行 ⇒ 卡面关了动皮、玩家头像上那份没人管。
	//`refreshSkin()` 内部按 `player.name1 || player.name` 与 `player.name2` 分别处理（双将/变身也正确），
	//是「场上动皮对齐」的唯一正确入口，换肤路径（onSkinChange）用的也是它。
	whichWaySkin.refreshSkin();
}

function close() {
	if (typeof props.onClose === "function") props.onClose();
}

onMounted(async () => {
	//首屏立即适配一次（onMounted 同步执行，浏览器还没绘制，不会闪一下大字）
	fitCharName();
	//名字容器宽度随窗口 / 界面缩放变化：ResizeObserver 跟随重算（旧环境退回 resize 监听）
	if (typeof ResizeObserver === "function") {
		charNameResizeObserver = new ResizeObserver(() => fitCharName());
		if (charNameWrapperEl.value) charNameResizeObserver.observe(charNameWrapperEl.value);
	} else {
		window.addEventListener("resize", fitCharName);
	}
	//dy_sjzx 是扩展自定义字体，晚于首次布局加载完成时字宽会变，加载完补算一次
	document.fonts?.ready?.then(() => fitCharName());
	//预检一次背景图：配置里的路径可能是旧目录的残留（或玩家改过存档），加载失败就退回默认背板
	if (shownBackground.value !== DEFAULT_BACKGROUND) {
		const probe = new Image();
		probe.onerror = () => {
			if (shownBackground.value !== DEFAULT_BACKGROUND) backgroundBroken.value = true;
		};
		probe.src = backgroundUrl.value;
	}
	//普通卡才监听 F：预览卡的调整开关由开发面板控制，避免面板里按 F 误改别的状态
	if (!props.preview) window.addEventListener("keydown", onWindowKeyDown, true);
	refreshDynamicSkin();
	await mountDyc();
});

onBeforeUnmount(() => {
	charNameResizeObserver?.disconnect();
	charNameResizeObserver = null;
	window.removeEventListener("resize", fitCharName);
	window.removeEventListener("keydown", onWindowKeyDown, true);
	adjustPointers.clear();
	//把 300ms 防抖内还没写完的位移 / 缩放立刻落盘（普通卡关闭、预览面板卸载都走这里）
	flushCharCardPos();
});

//面板外部点了「关闭拖拽」等导致 previewAdjust 变 false 时，清掉可能残留的指针状态
watch(
	() => props.previewAdjust,
	value => {
		if (!value) {
			adjustPointers.clear();
			adjustPinchDistance = 0;
		}
	}
);

/** AI提示 */
const llm = computed(() => getLLM(props.name))
const LLM_name = computed(() => llm.value ?? '占位符')
const LLM_icon = computed(() => {
  const name = llm.value?.split('-')[0]
  return decUrl((name || 'deepseek') + ".png");
})
</script>

<style scoped>
.container-CC-SJZX {
	width: 100%;
	height: 100%;
	background-size: 100% 100%;
	z-index: 20;
	position: absolute;
	left: 0;
	top: 0;
}

.container-CC-SJZX .imageLimit {
	max-width: 100%;
	max-height: 100%;
}

/* 武将卡挂在 body 下、不在引擎的 #window 容器里，引擎的 `#window noname-poptip` 规则命不中；
   这里默认给卡片内的 poptip 提示加上加粗和下划线，明确提示它可以点击查看。 */
.container-CC-SJZX :deep(noname-poptip) {
	font-weight: bolder;
	text-decoration: underline;
}

.UseLLMTips-wrapper {
	display: flex;
	align-items: center;
	position: absolute;
	width: 18%;
	right: -0.5%;
	top: 7.5%;
	height: 8%;
	background-size: 100% 100%;
	padding: 1%;
	background-image: url("../../image/ui/characterCard/use_ai_bg.png");
	background-size: 100% 100%;
}

.UseLLMTips-wrapper .LLM-wrapper {
	position: relative;
	height: 96%;
	width: 33%;
	margin: 2%;
}

.UseLLMTips-wrapper .LLM-wrapper .LLM-Icon {
	position: relative;
	width: 100%;
	height: 60%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.UseLLMTips-wrapper .LLM-wrapper .LLM-Text {
	position: relative;
	width: 100%;
	font-size: 9px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.UseLLMTips-wrapper .LLM-Content {
	position: relative;
	height: 96%;
	width: 66%;
	font-size: 15px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.camplogo-wrapper {
	position: absolute;
	width: 256px;
	height: 256px;
	left: 1%;
	top: 8.3%;
	z-index: -1;
	pointer-events: none;
}

.camplogo-wrapper .arknightCamp {
	filter: invert(1);
	opacity: 0.3;
}

.camplogo-wrapper .img-def {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background-size: contain;
	background-repeat: no-repeat;
	background-position: center;
}

.camplogo-wrapper .img-def .group-text {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	font-size: 160px;
	font-weight: bolder;
	font-family: huangcao, xinwei;
	color: #000000;
	-webkit-text-stroke: 0.5px rgb(255, 255, 255);
	display: flex;
	justify-content: center;
	align-items: center;
}

.skinnameAudio-wrapper {
	position: absolute;
	bottom: 180px;
	left: 1%;
	width: 250px;
	transition: all 0.3s ease-in-out;
}

.skinnameAudio-wrapper .imageWrapper {
	position: absolute;
	top: 0;
	left: 0;
	width: 30px;
	height: 30px;
	display: flex;
	justify-content: center;
	align-items: center;
}

.skinnameAudio-wrapper .textWrapper {
	position: absolute;
	top: 0;
	left: 25px;
	width: calc(100% - 30px);
	height: 30px;
	font-size: 16px;
	line-height: 30px;
	text-align: center;
	color: #f5f5f5;
}

.skinnameAudio-wrapper .collapseWrapper {
	position: absolute;
	top: 0;
	right: 0;
	height: 30px;
	aspect-ratio: 1 / 1;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;
}

.skinnameAudio-wrapper > .skinnameWrapper,
.skinnameAudio-wrapper > .designerWrapper,
.skinnameAudio-wrapper > .audioWrapper {
	width: 250px;
	height: 30px;
	background-color: rgba(0, 0, 0, 0.6);
	overflow: hidden;
	transition: all 0.3s ease-in-out;
	position: relative;
}

.skinnameAudio-wrapper > .skinnameWrapper,
.skinnameAudio-wrapper > .designerWrapper {
	margin-bottom: 10px;
}

.skinnameAudio-wrapper > .skinnameWrapper > .titleWrapper,
.skinnameAudio-wrapper > .designerWrapper > .titleWrapper,
.skinnameAudio-wrapper > .audioWrapper > .audioTitleWrapper {
	width: 100%;
	height: 100%;
}

.skinnameAudio-wrapper > .audioWrapper > .content {
	position: absolute;
	width: 100%;
	top: 40px;
	left: 0;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper {
	width: 100%;
	height: 30px;
	position: relative;
	margin-bottom: 10px;
	cursor: pointer;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper .selectTextSJZX {
	position: absolute;
	top: 0;
	left: 15px;
	height: 28px;
	font-size: 14px;
	line-height: 28px;
	color: #f5f5f5;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper > .nochoice-contentTextWrapper {
	position: absolute;
	top: 0;
	left: 20px;
	width: calc(100% - 30px);
	height: 30px;
	background-image: linear-gradient(to left, rgba(0, 0, 0, 0.4), transparent);
	background-repeat: no-repeat;
	border: 1px solid;
	border-image: linear-gradient(to left, rgba(255, 255, 255, 0.6), transparent) 1;
	box-sizing: border-box;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper > .choice-contentTextWrapper {
	position: absolute;
	top: 0;
	left: 20px;
	width: calc(100% - 30px);
	height: 30px;
	background-color: #0097da;
	border: 1px solid #1ac2fd;
	box-sizing: border-box;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper > .nochoice {
	position: absolute;
	top: 5px;
	left: 10px;
	width: 20px;
	height: 20px;
	background-size: 100% 100%;
	background-color: rgba(0, 0, 0, 0.2);
	z-index: 1;
	border: 1px solid rgba(255, 255, 255, 0.5);
	box-sizing: border-box;
}

.skinnameAudio-wrapper > .audioWrapper > .content > .selectWrapper > .choice {
	position: absolute;
	top: 5px;
	left: 10px;
	width: 20px;
	height: 20px;
	background-color: rgba(0, 0, 0, 0.2);
	background-image: url("../../image/ui/check.png");
	background-size: 100% 100%;
	z-index: 1;
	box-shadow: 0 0 5px #f5f5f5;
}

.charName-wrapper {
	position: absolute;
	transition: all 0.3s ease-in-out;
	width: 25%;
	bottom: 2%;
	left: 1%;
}

.charName-wrapper > .hpWrapper {
	position: relative;
	width: 100%;
	height: 25px;
	display: flex;
}

.charName-wrapper > .hpWrapper > .hpNumWrapper {
	position: relative;
	height: 100%;
	display: flex;
	align-items: center;
	margin-right: 2%;
}

.charName-wrapper > .hpWrapper > .hpNumWrapper > .hpNumText {
	position: relative;
	margin-left: 4%;
	font-size: 20px;
	display: flex;
	align-items: center;
}

.charName-wrapper > .hpWrapper .actualHpSJZX {
	position: relative;
	width: 25px;
	height: 25px;
	background-size: 100% 100%;
	background-image: url("../../image/ui/actualHp.png");
}

.charName-wrapper > .hpWrapper .emptyHpSJZX {
	position: relative;
	width: 25px;
	height: 25px;
	background-size: 100% 100%;
	background-image: url("../../image/ui/emptyHp.png");
}

.charName-wrapper > .hpWrapper .shieldSJZX {
	position: relative;
	width: 25px;
	height: 25px;
	background-size: 100% 100%;
	background-image: url("../../image/ui/shield.png");
}

.charName-wrapper > .charNameTextWrapper {
	position: relative;
	width: 100%;
	height: 60px;
	white-space: nowrap;
	/* 不再横向滚动（原来是 overflow-x:auto，长名字会被裁掉一截）；缩字号交给脚本，这里只兜底防止溢出显示 */
	overflow: hidden;
	overflow-y: hidden;
	/* 抵消引擎全局 div { transition: all 0.5s }，避免容器/字号变化出现滞后动画 */
	transition: none;
}

.charName-wrapper > .charNameTextWrapper > .charNameText {
	position: relative;
	/* 引擎全局 `div` 是 inline-block + absolute：这里显式写死，宽度按内容自然撑开，供 fitCharName 量真实文字宽度 */
	display: inline-block;
	width: max-content;
	font-size: 52px;
	line-height: 60px;
	font-family: dy_sjzx;
	color: #fff;
	text-shadow:
		-2px -2px 0 rgba(0, 0, 0, 0.3),
		2px -2px 0 rgba(0, 0, 0, 0.3),
		-2px 2px 0 rgba(0, 0, 0, 0.3),
		2px 2px 0 rgba(0, 0, 0, 0.3);
	/* 字号由脚本直接写内联样式，必须禁用过渡：否则全局 `transition: all` 会把缩字变成动画，
	   测量时读到的还是过渡前的宽度，也会出现「先大再慢慢缩」的闪现 */
	transition: none !important;
	white-space: nowrap;
}

.charName-wrapper > .charNameTitleWrapper {
	position: relative;
	width: 100%;
	height: 22px;
	white-space: nowrap;
	overflow-x: auto;
	overflow-y: hidden;
}

.charName-wrapper > .charNameTitleWrapper > .charNameTitle {
	position: relative;
	font-size: 21px;
	line-height: 21px;
	font-family: sans-serif;
	color: #fff;
	transition: all 0.3s ease-in-out;
	overflow-x: auto;
	overflow-y: hidden;
	white-space: nowrap;
}

.charImageWrapper {
	position: absolute;
    height: 90%;
    bottom: 0;
    width: 50%;
    right: 32%;
    display: inline-block;
	z-index: -1;
	transform-origin: center center;
	/* 位移随拖拽即时更新，绝不能走引擎全局 div 的 transition: all .5s */
	transition: none !important;
}

/* 动皮容器：横向仍以官方立绘中心（43%）为轴，但画布放大到 60% 宽 / 100% 高并垂直居中，
   v-if 与静态立绘互斥。这里不放静态立绘 —— 有动皮时只画动皮。
   不再沿用手上稿的 30% 窄框，也不再套遮罩：动皮要像官方静态皮肤一样透明、完整地展示。
   真实内容尺寸由 spineWork 的 setSkeletonPosition 按骨骼包围盒等比缩进这个区域（留安全边距），
   所以换屏/缩放后既不会顶出这个 60%×100% 的上限，也不会被裁掉。 */
.charDycWrapper {
	position: absolute;
	height: 100%;
	top: 0;
	width: 60%;
	/* 中心仍落在画面 43% 处（与 .charImageWrapper 的视觉中心一致） */
	right: 27%;
	display: inline-block;
	/* 与官方静态立绘 `.charImageWrapper` 同一层：压在皮肤名 / 右侧面板下面，
	   避免放大后的完整动皮盖住面板文字（父层建立层叠上下文后，内部 spine 的 z-index 只在其中生效） */
	z-index: -1;
	transform-origin: center center;
}

/* 动皮挂载元素：铺满整个放大后的展示区域，不再固定 2:3，也不再带径向遮罩。
   动皮容器由 spineWorker 贴成它的大小，画布本身是透明底（`backgroundColor: #00000000`），
   骨骼由 `data-dyc-fit="contain"` 触发完整等比适配 —— 背景不加 `.bg` 场景图，直接露出动皮。 */
.charDycWrapper > .charDyc {
	width: 100%;
	height: 100%;
	position: relative;
}

/* 无名杀的全局样式会给 div 加 `transition: all 0.5s`，主题/其它扩展也可能给 div / canvas 上滤镜；
   动皮这几层显式复位，保证缩放立即生效、canvas 颜色不被滤镜或混合模式改变。 */
.charDycWrapper,
.charDycWrapper > .charDyc,
.charDycWrapper :deep(.sjzxDycWrapper),
.charDycWrapper :deep(.spine-player),
.charDycWrapper :deep(.spine-player-canvas) {
	transition: none !important;
	animation: none !important;
	filter: none !important;
	mix-blend-mode: normal !important;
}

/* 立绘大小存在 --char-card-scale 上：缩放内层 .spine-player 而不是外层容器，
   避免改变 .sjzxDycWrapper 的 getBoundingClientRect 让 spineWorker.fit() 误判尺寸。
   与静态立绘一致：位移在外层 wrapper、缩放在内层画面，视觉上等价于整框 translate + scale。 */
.charDycWrapper :deep(.spine-player) {
	transform: scale(var(--char-card-scale, 1));
	transform-origin: center center;
}

/* 兜底：即使有旧的 .bg 被创建，也不在武将卡里显示场景背景 */
.charDycWrapper > .charDyc :deep(.sjzxDycWrapper .bg) {
	display: none;
}

.charImageWrapper > .charImage {
	width: 100%;
	height: 100%;
	background-size: contain;
	background-position: center center;
	background-repeat: no-repeat;
	/* 与动皮一致：位移在外层 wrapper，缩放留在内层画面 */
	transform: scale(var(--char-card-scale, 1));
	transform-origin: center center;
	transition: none !important;
}

/* 非实装干员（剧情 / 自创）：保留收窄的 30% 立绘框与径向遮罩。
   理由：这类立绘是自制素材，长宽比与四周留白都不统一，实装干员那套「50% 宽 + contain」
   画出来会明显偏大，而且边缘是硬切（本色/白底直接露在背板上）。
   这里把它收进窄框（30% 宽、right:42%、2/3 比例）并套 radial-gradient：
   `contain` 保证整张图不裁掉（自制素材主体位置不固定，用 cover 会切头切脚），
   渐变遮罩把四边吃掉。注意：这是非官方静态皮肤专用的历史样式，动皮已不再套用它。 */
.charImageWrapper-plot {
	width: 30%;
	right: 42%;
}

.charImageWrapper-plot > .charImage {
	width: 100%;
	/* 高度交给 aspect-ratio 保持 2/3 比例；父容器是 90% 高，这里不能再写 100% */
	height: auto;
	aspect-ratio: 2/3;
	background-size: contain;
	mask-image: radial-gradient(circle at center, rgba(255, 255, 255, 1) 60%, rgba(255, 255, 255, 0) 80%);
	mask-repeat: no-repeat;
	mask-size: 100% 100%;
	-webkit-mask-image: radial-gradient(circle at center, rgba(255, 255, 255, 1) 60%, rgba(255, 255, 255, 0) 80%);
	-webkit-mask-repeat: no-repeat;
	-webkit-mask-size: 100% 100%;
}

/* 动皮开关：从 charImageWrapper 里提到根容器下（与两个立绘/动皮容器平级），
   否则关闭动皮时 charImageWrapper 被 v-if 卸掉，按钮会跟着消失、再也打不开。
   尺寸换算回根容器：原来在 30% 宽 / 90% 高的 charImageWrapper 里占 100% 宽 10% 高，
   即根容器的 30% 宽、9% 高，bottom/right 落点不变。
   z-index 必须高于动皮层（`css/variable.css` 的 `--SJZX-dyc-index: 2`）：动皮容器是绝对定位 + 那个层级，
   不给按钮更高的层，开启动皮后按钮就被动皮那层盖住、点不到也看不见。 */
.charSkinBottomUIWrapper {
	position: absolute;
	width: 30%;
	height: 9%;
	bottom: 0;
	right: 42%;
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 3;
}

.charSkinBottomUIWrapper > .buttonWrapper {
	width: 200px;
	height: 38px;
	background-color: rgba(0, 0, 0, 0.6);
	cursor: pointer;
	vertical-align: top;
	position: relative;
	border: 1px solid grey;
	border-radius: 2px;
	box-sizing: border-box;
	display: flex;
	justify-content: center;
	align-items: center;
}

.charSkinBottomUIWrapper > .buttonWrapper-enableSkinBG {
	background-color: rgba(26, 194, 253, 0.6) !important;
}

.charSkinBottomUIWrapper > .buttonText {
	display: flex;
	justify-content: center;
	align-items: center;
	color: white;
	font-family: dy_sjzx;
	font-size: 20px;
	font-weight: bolder;
}

.displayArenaSJZX {
	position: absolute;
	width: 40%;
	right: 0;
	bottom: 0;
	height: 80%;
	overflow-y: auto;
	overflow-x: hidden;
}

.topMenu-wrapper {
	position: absolute;
	left: 10px;
	width: 60%;
	height: 8%;
	transition: all 0.3s ease-in-out;
	display: flex;
	align-items: center;
}

.topMenu-wrapper > .btn-back {
	position: relative;
	width: 38px;
	height: 38px;
	background-color: rgba(0, 0, 0, 0.7);
	cursor: pointer;
	display: inline-block;
	box-sizing: border-box;
	transition: 0.3s ease-in-out;
	border-radius: 2px;
	border-width: 1px;
	border-style: solid;
	border-color: rgb(153, 153, 153);
	border-image: initial;
}

.topMenu-wrapper > .btn-back > .imageBox {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
}

.topMenu-wrapper > .btn-background {
	width: 100px;
	height: 38px;
	background-color: rgba(0, 0, 0, 0.6);
	cursor: pointer;
	display: inline-block;
	vertical-align: top;
	margin-left: 15px;
	position: relative;
	border: 1px solid grey;
	border-radius: 2px;
	box-sizing: border-box;
}

.topMenu-wrapper > .btn-selected-SJZX {
	background-color: rgb(0 133 255 / 80%) !important;
	border: 2px solid rgb(255 203 0) !important;
}

.topMenu-wrapper > .btn-background > .btn-enSJZX {
	position: absolute;
	top: 2px;
	left: 30px;
	width: auto;
	height: 18px;
	line-height: 18px;
	font-size: 18px;
	font-weight: 700;
	color: transparent;
	-webkit-text-stroke: 1px #999;
	font-family: sans-serif;
	transform: skewX(-20deg);
	transition: all 0.3s ease-in-out;
	filter: drop-shadow(0 0 3px #000);
	z-index: 0;
}

.topMenu-wrapper > .btn-background > .btn-cnSJZX {
	position: absolute;
	top: 15px;
	left: 40px;
	width: auto;
	height: 22px;
	line-height: 22px;
	font-size: 22px;
	color: #f5f5f5;
	font-family: dy_sjzx;
	filter: drop-shadow(0 0 3px #000);
	transition: all 0.3s ease-in-out;
	z-index: 2;
}

.topMenu-wrapper > .btn-background > .btnImage-wrapper {
	position: absolute;
	top: -10px;
	left: -5px;
	width: 50px;
	height: 50px;
	display: flex;
	align-items: center;
	transition: all 0.3s ease-in-out;
}

/* 图标框 50×50，但按钮本身只有 38px 高：方形图标（back_switch.png 36×36）按 50px 宽渲染会长成 50×50 溢出按钮，
   而非方形的图标（skill/skin/mode/resume.png 60×45）按 50px 宽渲染出来是 50×37.5。
   夹住高度后两者观感一致：60×45 的仍是 50×37.5，方形的被压到 38×38；scale-down 保证不把小图放大糊掉。 */
.topMenu-wrapper > .btn-background > .btnImage-wrapper > .btn-img {
	width: 50px;
	max-height: 38px;
	object-fit: scale-down;
	object-position: center;
	filter: drop-shadow(0 0 3px #000);
	z-index: 1;
}

/* 面板预览调整中：不渲染覆盖层 / HUD，只给整卡一个可拖动光标并禁用触摸滚动 */
.container-CC-SJZX.charCardAdjustingPreview {
	cursor: move;
	touch-action: none;
	user-select: none;
}

/* ============================ 立绘调整覆盖层（游戏内 F 模式） ============================ */
/* 按 F（或开发面板开启拖拽）后整张卡面由透明层接管指针；HUD 在最上层显示读数与重置/退出按钮。
   引擎全局给 div 设了 inline-block / absolute / transition all，所以每层都显式钉住布局与过渡。 */
.charCardAdjustLayer {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	display: block;
	z-index: 50;
	cursor: move;
	touch-action: none;
	user-select: none;
	background: rgba(10, 132, 255, 0.06);
	box-shadow: inset 0 0 0 2px rgba(26, 194, 253, 0.85);
	transition: none !important;
}

.charCardAdjustHud {
	position: absolute;
	left: 12px;
	top: 12px;
	display: flex;
	flex-direction: column;
	gap: 4px;
	width: auto;
	max-width: calc(100% - 24px);
	padding: 10px 12px;
	background: rgba(6, 16, 28, 0.92);
	border: 1px solid rgba(26, 194, 253, 0.8);
	border-radius: 6px;
	color: #f5f5f5;
	font-family: dy_sjzx, sans-serif;
	font-size: 15px;
	line-height: 1.4;
	text-align: left;
	box-sizing: border-box;
	cursor: default;
	transition: none !important;
}

.charCardAdjustTitle {
	position: relative;
	display: block;
	font-size: 18px;
	font-weight: bold;
	color: #7fe3ff;
}

.charCardAdjustLine,
.charCardAdjustTip {
	position: relative;
	display: block;
	white-space: normal;
	word-break: break-word;
}

.charCardAdjustTip {
	font-size: 13px;
	color: #c9d8e6;
}

.charCardAdjustButtons {
	position: relative;
	display: flex;
	gap: 8px;
	margin-top: 4px;
}

.charCardAdjustBtn {
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	height: 28px;
	padding: 0 12px;
	background: rgba(0, 151, 218, 0.35);
	border: 1px solid rgba(26, 194, 253, 0.85);
	border-radius: 3px;
	color: #fff;
	font-family: dy_sjzx, sans-serif;
	font-size: 14px;
	cursor: pointer;
	box-sizing: border-box;
	transition: none !important;
}

.charCardAdjustBtn:hover {
	background: #1ac2fd;
	color: #00121f;
}
</style>

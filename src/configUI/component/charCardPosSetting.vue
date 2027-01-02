<template>
	<div class="char-card-pos-setting">
		<!-- 左：搜索 + 干员武将卡列表（每张卡 = 干员名 + 全部皮肤，含动皮与是否调过） -->
		<div class="picker-col">
			<charPicker v-model="selected" :names="names" @filtered="candidates = $event">
				<template #item="{ char, active, pick }">
					<div class="listCard" :class="{ listCardActive: active }" @click="pick(char)">
						<div class="listHead">
							<div class="listName">{{ charDisplayName(char) }}</div>
							<div class="listId">{{ char }}</div>
						</div>
						<!-- 皮肤清单就在卡上：点这一行选皮肤。@click.stop 防止冒泡到卡片本体又走一次 pick(char) -->
						<div class="listSkins">
							<div
								v-for="skin in skinsOf(char)"
								:key="skin.name"
								class="listSkin"
								:class="{ listSkinActive: active && skin.name === currentSkin }"
								@click.stop="chooseSkin(char, skin.name)"
							>
								<div class="listSkinName">{{ skin.name }}</div>
								<div class="skinKind" :class="`skinKind-${skin.kind}`">{{ skinKindLabel(skin.kind) }}</div>
								<div class="skinFlags">
									<div v-if="skin.kind !== 'dynamic'" class="skinFlag" :class="{ skinFlagOn: skin.modifiedStatic }" title="静态立绘参数">静{{ skin.modifiedStatic ? "已调" : "未调" }}</div>
									<div v-if="skin.kind !== 'static'" class="skinFlag" :class="{ skinFlagOn: skin.modifiedDynamic }" title="动态立绘参数">动{{ skin.modifiedDynamic ? "已调" : "未调" }}</div>
								</div>
							</div>
							<div v-if="!skinsOf(char).length" class="listSkinEmpty">无皮肤数据</div>
						</div>
					</div>
				</template>
			</charPicker>
		</div>

		<!-- 右：工具行 + 皮肤行 + 静/动皮切换 + 与真实武将卡同组件的预览舞台 -->
		<div class="stage-col">
			<div class="toolRow">
				<div class="toolBtn" :class="{ toolBtnActive: dragOn }" @click="toggleDrag">{{ dragOn ? "关闭拖拽调整" : "开启拖拽调整" }}</div>
				<div class="toolBtn" title="只重置当前预览的静皮或动皮参数" @click="resetCurrent">重置当前</div>
				<div class="toolBtn" @click="copyPosJson">复制 charCardPos.json</div>
				<div class="toolHint">右键{{ dragOn ? "" : " / 长按两秒" }}切到下一个皮肤，没有则切到下一个干员</div>
			</div>

			<div class="skinRow">
				<div v-for="skin in skinList" :key="skin.name" class="skinBtn" :class="{ skinBtnActive: skin.name === currentSkin }" @click="currentSkin = skin.name">
					{{ skin.name }}
					<span v-if="skin.kind !== 'static'" class="skinBtnDyn">动</span>
				</div>
			</div>

			<div v-if="currentEntry" class="modeRow">
				<div class="modeLabel">当前预览：{{ selected }} · {{ currentSkin }} · {{ currentKindLabel }}</div>
				<div v-if="currentEntry.kind === 'both'" class="modeBtns">
					<div class="modeBtn" :class="{ modeBtnActive: currentMode === 'dynamic' }" @click="currentMode = 'dynamic'">动皮预览</div>
					<div class="modeBtn" :class="{ modeBtnActive: currentMode === 'static' }" @click="currentMode = 'static'">静皮预览</div>
				</div>
				<div v-else class="modeOnly">{{ currentEntry.kind === "dynamic" ? "这张皮肤只有动皮数据" : "这张皮肤只有静态立绘" }}</div>
			</div>

			<div
				class="stage"
				:class="{ stageDragging: dragOn }"
				@contextmenu.prevent="onStageContextMenu"
				@pointerdown="onStagePointerDown"
				@pointerup="onStagePointerUp"
				@pointerleave="onStagePointerUp"
				@pointercancel="onStagePointerUp"
			>
				<!-- 预览直接复用真实武将卡组件（preview 模式）：背景、立绘/动皮容器、spine 挂载与 F 调整的几何完全一致 -->
				<div class="previewCardHost">
					<CharacterCard
						v-if="selected"
						:name="selected"
						:preview="true"
						:preview-skin="currentSkin"
						:preview-dynamic="previewDynamic"
						:preview-adjust="dragOn"
					/>
					<div v-else class="previewEmpty">未选择干员</div>
				</div>

				<div class="stageSide">
					<div class="sideTop">
						<div class="sideName">{{ displayName }} <span class="sideId">{{ selected }}</span></div>
						<div class="sideSkin">{{ currentSkin }} <span class="sideMode">{{ currentKindLabel }}</span></div>
					</div>
					<div class="readRow">
						<div class="readItem"><span class="readLabel">X 偏移</span><span class="readVal">{{ pos.x.toFixed(3) }}</span></div>
						<div class="readItem"><span class="readLabel">Y 偏移</span><span class="readVal">{{ pos.y.toFixed(3) }}</span></div>
						<div class="readItem"><span class="readLabel">缩放倍率</span><span class="readVal">{{ pos.scale.toFixed(2) }}×</span></div>
					</div>
					<div class="sideTip">
						设定按「干员 + 静/动皮 + 皮肤名」分别存进 json/charCardPos.json：同名静皮与动皮各用一套参数，互不影响。拖动 / 松手即落盘。
					</div>
					<div class="sideTip">
						X / Y 是相对立绘框宽高的比例；缩放范围 0.20× ~ 5.00×。开启拖拽后在预览上拖动改位置、滚轮缩放；「重置当前」只重置当前预览的静/动皮这一套。
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
/**
 * 「武将卡立绘调整」开发面板（仅开发者模式在 `main.vue` 注册），与「皮肤位置调整」并列。
 *
 * 调整的是**驶舰之向样式卡**（`CharacterCard.vue`）里的角色立绘 / 动皮区域：
 * 数据存 `json/charCardPos.json`：干员 id → `static` / `dynamic` → 皮肤名 → `{ x, y, scale }`，
 * 同名皮肤的静态立绘与动态立绘各存一套参数，切换静/动皮预览、拖动、缩放、重置都只影响当前这一套。
 * 与场上皮肤位置的 `pos.json` 相互独立 —— 这里只动样式卡，不动场上头像。
 *
 * 右侧预览直接挂载真实 `CharacterCard` 的 preview 模式：不另写一套近似画法，
 * 卡面背景、立绘 / 动皮容器位置、spine 的 contain 适配与 F 调整的 translate + scale 都是同一份代码，
 * 所以这里调出来的位置 / 大小就是打开武将卡（按 F）看到的效果。
 *
 * 左列 + 右侧皮肤行同时列出该干员的**静态皮肤**与 `dycSave.assets` 里的**全部动态皮肤**：
 * 同名静/动皮合并为一条（标记「静/动」，右侧可切换动皮 / 静皮预览），动皮独有名称单独列为「动皮」，
 * 静皮独有名称列为「静皮」。每条皮肤同时标出静皮、动皮各自的参数是否已调整。
 * 预览强制按选中的皮肤名加载，不修改玩家全局 `skinConfig`，也不受其
 * 动皮总开关 / 单皮肤禁用影响。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { whichWayFile } from "../../file.js";
import { whichWaySkin } from "../../skin/index.ts";
import { DEFAULT_SKIN_NAME } from "../../skin/portraitPos.js";
import { whichWayToast } from "../../toast/index.ts";
import { charDisplayName } from "../charSearch.js";
import CharPicker from "./charPicker.vue";
import CharacterCard from "../../characterCard/CharacterCard.vue";
import {
	charCardPosVersion,
	flushCharCardPos,
	getCharCardPos,
	getCharCardPosData,
	hasCharCardPos,
	loadCharCardPos,
	resetCharCardPos,
	serializeCharCardPosFile,
} from "../../characterCard/charCardPos.ts";

/** 候选：全部驶舰之向干员（样式卡支持「扩展角色」范围；与「皮肤位置调整」按混合背景筛选不同） */
const names = computed(() => [...(window.whichWaySave?.allCharacters ?? [])]);
const selected = ref(names.value[0] || "");
/** 当前搜索结果的干员列表（轮切按它走） */
const candidates = ref([]);
const displayName = computed(() => (selected.value ? charDisplayName(selected.value) : "（未选择干员）"));

/** 面板可能在从未打开过武将卡时进入：主动读一次 charCardPos.json，读完版本号自增触发重读 */
void loadCharCardPos();

function isAdjusted(charId, skin, mode) {
	return hasCharCardPos(charId, skin, mode);
}

function skinKindLabel(kind) {
	if (kind === "both") return "静/动";
	if (kind === "dynamic") return "动皮";
	return "静皮";
}

/**
 * 某干员的皮肤清单：静态皮肤来自 `whichWaySkin.getCharacterSkin`，
 * 动态皮肤来自 `window.whichWaySave.dycSave.assets[charId]`（包含动皮独有名称）。
 * 函数里读版本号，拖完松手后左列与「已调 / 未调」标记一起重算。
 */
function skinsOf(charId) {
	void charCardPosVersion.value;
	if (!charId) return [];
	const staticSkins = whichWaySkin.getCharacterSkin(charId) || {};
	const dynamicAssets = window.whichWaySave?.dycSave?.assets?.[charId] || {};
	const list = [];
	const hasClassic = Object.prototype.hasOwnProperty.call(staticSkins, DEFAULT_SKIN_NAME);
	const makeEntry = (name, path, kind) => ({
		name,
		path,
		kind,
		// 静皮与动皮分别查各自的参数：可双形态的皮肤两枚标记彼此独立
		modifiedStatic: kind !== "dynamic" && isAdjusted(charId, name, "static"),
		modifiedDynamic: kind !== "static" && isAdjusted(charId, name, "dynamic"),
	});
	if (!hasClassic) {
		list.push(makeEntry(DEFAULT_SKIN_NAME, whichWayFile.getCharacterPortraitPath(charId), dynamicAssets[DEFAULT_SKIN_NAME] ? "both" : "static"));
	}
	for (const name in staticSkins) {
		list.push(makeEntry(name, staticSkins[name], dynamicAssets[name] ? "both" : "static"));
	}
	for (const name in dynamicAssets) {
		if (Object.prototype.hasOwnProperty.call(staticSkins, name)) continue;
		if (!hasClassic && name === DEFAULT_SKIN_NAME) continue;
		list.push(makeEntry(name, "", "dynamic"));
	}
	return list;
}

const skinList = computed(() => skinsOf(selected.value));
const currentSkin = ref(DEFAULT_SKIN_NAME);
/** 当前预览的是动皮还是静皮（只有 kind === "both" 时可在面板切换） */
const currentMode = ref("static");

const currentEntry = computed(() => skinList.value.find(item => item.name === currentSkin.value) || null);
const currentKindLabel = computed(() => {
	const kind = currentEntry.value?.kind;
	if (currentMode.value === "dynamic" && (kind === "dynamic" || kind === "both")) return "动皮预览";
	return kind === "dynamic" ? "动皮" : "静态立绘";
});
const previewDynamic = computed(() => {
	const kind = currentEntry.value?.kind;
	return currentMode.value === "dynamic" && (kind === "dynamic" || kind === "both");
});

/** 当前预览实际使用的参数分组：静皮只读写 static，动皮只读写 dynamic（同名静/动皮互不共用） */
const currentPortraitMode = computed(() => {
	const kind = currentEntry.value?.kind;
	if (kind === "dynamic") return "dynamic";
	if (kind === "both") return currentMode.value === "dynamic" ? "dynamic" : "static";
	return "static";
});

/** 先选皮肤再换干员：currentSkin 先落定，换干员后若新干员确实有这张皮肤就不复位 */
function chooseSkin(charId, skin) {
	if (!skin) return;
	currentSkin.value = skin;
	if (selected.value !== charId) selected.value = charId;
}

/** 换干员时皮肤复位到第一项（静态皮肤优先） */
watch(
	selected,
	() => {
		if (!skinList.value.some(item => item.name === currentSkin.value)) {
			currentSkin.value = skinList.value[0]?.name || DEFAULT_SKIN_NAME;
		}
	},
	{ immediate: true }
);

/** 换皮肤 / 换干员时默认优先展示动皮（静皮独有的就显示静皮）；手动切换静动皮不会重新触发这里 */
watch(
	[selected, currentSkin],
	() => {
		const entry = currentEntry.value;
		if (!entry) {
			currentMode.value = "static";
			return;
		}
		currentMode.value = entry.kind === "static" ? "static" : "dynamic";
	},
	{ immediate: true }
);

/** 轮切/点选换人后把该干员的卡滚进可视区 */
watch(selected, async () => {
	await nextTick();
	document.querySelector(".listCardActive")?.scrollIntoView({ block: "nearest" });
});

const dragOn = ref(false);
function toggleDrag() {
	if (!selected.value) return;
	dragOn.value = !dragOn.value;
}

const pos = computed(() => {
	void charCardPosVersion.value;
	if (!selected.value) return { x: 0, y: 0, scale: 1 };
	return getCharCardPos(selected.value, currentSkin.value, currentPortraitMode.value);
});

function resetCurrent() {
	if (!selected.value) return;
	const mode = currentPortraitMode.value;
	const modeLabel = mode === "dynamic" ? "动皮" : "静皮";
	const existed = resetCharCardPos(selected.value, currentSkin.value, mode);
	flushCharCardPos();
	whichWayToast.showToast(
		existed ? `[驶舰之向] 已重置 ${selected.value} · ${currentSkin.value} 的${modeLabel}立绘调整` : `[驶舰之向] 当前${modeLabel}立绘已是默认位置 / 大小`,
		2200
	);
}

/** 轮切干员：按当前搜索结果取下一个（到底回绕） */
function nextChar() {
	const list = candidates.value.length ? candidates.value : names.value;
	if (!list.length) return;
	const index = list.indexOf(selected.value);
	selected.value = list[index + 1 >= list.length ? 0 : index + 1];
}

/**
 * 右键 / 长按轮切：先把当前干员的皮肤按列表顺序切到下一张；
 * 已经是最后一张（或该干员没有皮肤数据）时，才切到下一名干员。
 */
function nextSkinOrChar() {
	const skins = skinList.value;
	const index = skins.findIndex(item => item.name === currentSkin.value);
	if (index >= 0 && index + 1 < skins.length) {
		currentSkin.value = skins[index + 1].name;
		return;
	}
	nextChar();
}

/** 右键切下一个皮肤，皮肤已轮完则换下一名干员；拖拽调整中也始终可用 */
function onStageContextMenu() {
	nextSkinOrChar();
}

/**
 * 长按舞台两秒与右键一致：优先切当前干员的下一张皮肤，轮完再换下一名干员。
 * 开着拖拽时长按是要拿来拖的，所以这时不启用；只在「按下不动」时触发，一旦移动立刻取消计时。
 */
let holdTimer;
function onStagePointerDown(event) {
	if (dragOn.value || event.button !== 0) return;
	holdTimer = setTimeout(nextSkinOrChar, 2000);
}
function onStagePointerUp() {
	clearTimeout(holdTimer);
	holdTimer = void 0;
}

/** 复制 charCardPos.json 的完整内容（与落盘那份同形：{ schema, data }） */
async function copyPosJson() {
	flushCharCardPos();
	const text = serializeCharCardPosFile();
	try {
		await navigator.clipboard.writeText(text);
	} catch (e) {
		//剪贴板 API 需要安全上下文，file:// 之类的旧环境会 reject；退回到临时 textarea + execCommand
		const box = document.createElement("textarea");
		box.value = text;
		box.style.position = "fixed";
		box.style.opacity = "0";
		document.body.appendChild(box);
		box.select();
		const ok = document.execCommand("copy");
		box.remove();
		if (!ok) {
			console.log("[whichWayCharCardPosEditor] 复制失败，内容如下：\n", text);
			whichWayToast.showToast("[驶舰之向] 复制失败，已打印到控制台", 3000);
			return;
		}
	}
	whichWayToast.showToast(`[驶舰之向] 已复制 charCardPos.json（${Object.keys(getCharCardPosData()).length} 名干员）`, 2500);
}

onBeforeUnmount(() => {
	clearTimeout(holdTimer);
	flushCharCardPos();
});
</script>

<style scoped>
/**
 * 与「皮肤位置调整」面板同样的注意点：引擎全局给 div 设了
 * `display:inline-block; position:absolute; transition:all .5s`，
 * 所以本面板内每个参与布局的 div 都显式写 position / display，竖排容器写 flex-direction: column。
 */
.char-card-pos-setting {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	gap: 12px;
	padding: 12px;
	box-sizing: border-box;
	color: #f5f5f5;
}

.picker-col {
	position: relative;
	width: 52%;
	height: 100%;
	min-width: 0;
}

.stage-col {
	position: relative;
	width: 48%;
	height: 100%;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

/* ===== 左列：干员卡（charPicker 的 #item 插槽内容） ===== */
.listCard {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 5px;
	width: 30cqw;
	max-width: 100%;
	padding: 8px;
	box-sizing: border-box;
	background: rgba(0, 0, 0, 0.45);
	border: 1px solid #888;
	border-radius: 6px;
	cursor: pointer;
	user-select: none;
}

.listCard:hover {
	background: rgba(64, 158, 255, 0.22);
}

.listCardActive {
	border-color: #1ac2fd;
	box-shadow: 0 0 6px rgba(26, 194, 253, 0.6);
}

.listHead {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 1px;
}

.listName {
	position: relative;
	font-size: 16px;
	word-break: break-all;
}

.listId {
	position: relative;
	font-size: 12px;
	color: #bbb;
	word-break: break-all;
}

.listSkins {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 3px;
}

.listSkin {
	position: relative;
	display: flex;
	align-items: center;
	gap: 5px;
	padding: 3px 6px;
	background: rgba(0, 0, 0, 0.35);
	border: 1px solid #6d6d6d;
	border-radius: 4px;
}

.listSkin:hover {
	background: rgba(64, 158, 255, 0.3);
}

.listSkinActive {
	border-color: #1ac2fd;
	background: rgba(0, 151, 218, 0.45);
}

.listSkinName {
	position: relative;
	flex: 1 1 auto;
	min-width: 0;
	font-size: 13px;
	word-break: break-all;
}

/* 动皮 / 静皮标签：一眼区分这张皮肤能预览什么 */
.skinKind {
	position: relative;
	flex: none;
	font-size: 10px;
	line-height: 16px;
	padding: 0 4px;
	border-radius: 3px;
	border: 1px solid #666;
	color: #bbb;
}

.skinKind-both {
	color: #ffd166;
	border-color: #ad8835;
}

.skinKind-dynamic {
	color: #ff9bd0;
	border-color: #a94f86;
}

.skinKind-static {
	color: #9ad8ff;
	border-color: #487796;
}

.skinFlags {
	position: relative;
	display: flex;
	flex: none;
	align-items: center;
	gap: 3px;
}

/* 「已调」= charCardPos.json 的 static / dynamic 分组里分别有这条「干员 + 皮肤」的设定 */
.skinFlag {
	position: relative;
	flex: none;
	font-size: 11px;
	color: #9a9a9a;
	border: 1px solid #666;
	border-radius: 3px;
	padding: 0 4px;
}

.skinFlagOn {
	color: #1ac2fd;
	border-color: #1ac2fd;
}

.listSkinEmpty {
	position: relative;
	font-size: 12px;
	color: #999;
}

/* ===== 右列：工具行 + 皮肤行 + 模式行 + 预览舞台 ===== */
.toolRow {
	position: relative;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	flex: none;
}

.toolBtn {
	position: relative;
	padding: 7px 11px;
	background: rgba(0, 0, 0, 0.5);
	border: 1px solid #888;
	border-radius: 4px;
	cursor: pointer;
	user-select: none;
	font-size: 14px;
}

.toolBtn:hover {
	background: rgba(64, 158, 255, 0.3);
}

.toolBtnActive {
	background: #0097da;
	border-color: #1ac2fd;
}

.toolHint {
	position: relative;
	font-size: 13px;
	color: #bbb;
	margin-left: auto;
}

.skinRow {
	position: relative;
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	flex: none;
	max-height: 84px;
	overflow: auto;
}

.skinBtn {
	position: relative;
	display: inline-flex;
	align-items: center;
	gap: 4px;
	padding: 4px 10px;
	font-size: 14px;
	background: rgba(0, 0, 0, 0.4);
	border: 1px solid #777;
	border-radius: 4px;
	cursor: pointer;
	user-select: none;
}

.skinBtnActive {
	background: #0097da;
	border-color: #1ac2fd;
}

.skinBtnDyn {
	position: relative;
	display: inline-block;
	font-size: 10px;
	line-height: 14px;
	padding: 0 3px;
	border-radius: 2px;
	background: rgba(255, 155, 208, 0.25);
	color: #ffb7dd;
}

.modeRow {
	position: relative;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	flex: none;
	font-size: 13px;
}

.modeLabel {
	position: relative;
	color: #cfe7f7;
	word-break: break-all;
}

.modeBtns {
	position: relative;
	display: inline-flex;
	gap: 5px;
}

.modeBtn {
	position: relative;
	padding: 3px 9px;
	background: rgba(0, 0, 0, 0.4);
	border: 1px solid #666;
	border-radius: 4px;
	cursor: pointer;
	user-select: none;
	font-size: 13px;
}

.modeBtn:hover {
	background: rgba(64, 158, 255, 0.25);
}

.modeBtnActive {
	background: #0097da;
	border-color: #1ac2fd;
}

.modeOnly {
	position: relative;
	font-size: 12px;
	color: #aaa;
}

.stage {
	position: relative;
	flex: 1 1 auto;
	min-height: 0;
	display: flex;
	flex-direction: column;
	align-items: stretch;
	gap: 10px;
	background: rgba(0, 0, 0, 0.35);
	border: 1px solid #666;
	border-radius: 6px;
	padding: 12px;
	box-sizing: border-box;
	overflow: auto;
}

/* 开着拖拽时提亮舞台边缘，一眼看出现在可以拖动预览里的立绘 */
.stageDragging {
	background: rgba(26, 194, 253, 0.1);
	border-color: #1ac2fd;
}

/* 与真实武将卡同比例（16:9）；CharacterCard 根是 absolute + 100%，所以这里必须有定位与明确尺寸 */
.previewCardHost {
	position: relative;
	width: 100%;
	max-width: 720px;
	aspect-ratio: 16 / 9;
	flex: none;
	align-self: center;
	border-radius: 8px;
	overflow: hidden;
	background: #05111c;
	border: 1px solid #555;
	box-sizing: border-box;
	isolation: isolate;
}

.previewEmpty {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #999;
	font-size: 15px;
}

.stageSide {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 6px;
	width: 100%;
	max-width: 720px;
	align-self: center;
	min-width: 0;
}

.sideTop {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.sideName {
	position: relative;
	font-size: 16px;
	font-weight: bold;
	word-break: break-all;
}

.sideId {
	position: relative;
	font-size: 12px;
	font-weight: normal;
	color: #9fb7ca;
	margin-left: 6px;
}

.sideSkin {
	position: relative;
	font-size: 13px;
	color: #cfe7f7;
	word-break: break-all;
}

.sideMode {
	position: relative;
	display: inline-block;
	margin-left: 5px;
	padding: 0 5px;
	font-size: 11px;
	color: #7fe3ff;
	border: 1px solid #2c6d8c;
	border-radius: 3px;
}

.readRow {
	position: relative;
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
}

.readItem {
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	min-width: 112px;
	padding: 3px 8px;
	background: rgba(0, 0, 0, 0.35);
	border: 1px solid #4d5d69;
	border-radius: 4px;
	box-sizing: border-box;
}

.readLabel {
	position: relative;
	font-size: 11px;
	color: #9ad8ff;
}

.readVal {
	position: relative;
	font-size: 14px;
	color: #fff;
	font-variant-numeric: tabular-nums;
}

.sideTip {
	position: relative;
	font-size: 12px;
	color: #bbb;
	line-height: 1.5;
}
</style>

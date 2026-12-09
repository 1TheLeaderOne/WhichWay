<template>
	<div class="terra-selection">
		<div class="terra-arrow terra-arrowPrev" :class="{ 'terra-arrowDisabled': items.length < 2 }" @click="prev">&lt;</div>

		<div class="terra-cardBox">
			<div class="terra-card" :style="cardStyle" @click="pick">
				<div class="terra-cardEnter">点击进入</div>
			</div>
			<div class="terra-cardInfo">
				<div class="terra-cardName">{{ current.name }}</div>
				<div class="terra-cardDesc">{{ current.desc }}</div>
			</div>
			<div class="terra-dots">
				<span v-for="(item, index) in items" :key="item.id" class="terra-dot" :class="{ 'terra-dotActive': index === currentIndex }" @click="select(index)"></span>
			</div>
		</div>

		<div class="terra-arrow terra-arrowNext" :class="{ 'terra-arrowDisabled': items.length < 2 }" @click="next">&gt;</div>
	</div>
</template>

<script setup>
/**
 * 泰拉大典 · 模式选择（旧版 `mode/start/selection.vue` 的 Vue3 移植）。
 *
 * 与旧版的差异：封面/标题/描述不再从 modeInfo 里现查，而是由父组件按
 * `WHICHWAY_MODE_METAS` 算好后传进来（模式清单只有一个来源）。
 *
 * 注意：引擎 layout.css 有全局 `div { position: absolute; display: inline-block }`，
 * 下面每个 class 都显式写了 position（class 选择器特异性高于 div），否则整块会塌成绝对定位。
 */
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps({
	/** 模式条目：{ id, name, desc, cover } */
	items: { type: Array, required: true },
	/** 初始选中的模式 id */
	initial: { type: String, default: "" },
});

const emit = defineEmits(["pick"]);

/** 当前下标（找不到初始值时回落到第一个） */
const currentIndex = ref(Math.max(0, props.items.findIndex(item => item.id === props.initial)));

const current = computed(() => props.items[currentIndex.value] || props.items[0] || { id: "", name: "", desc: "", cover: "" });

/** 封面做成卡片背景 */
const cardStyle = computed(() => (current.value.cover ? { backgroundImage: `url("${current.value.cover}")` } : {}));

function select(index) {
	if (index < 0 || index >= props.items.length) return;
	currentIndex.value = index;
}

function prev() {
	if (props.items.length < 2) return;
	currentIndex.value = (currentIndex.value - 1 + props.items.length) % props.items.length;
}

function next() {
	if (props.items.length < 2) return;
	currentIndex.value = (currentIndex.value + 1) % props.items.length;
}

function pick() {
	if (current.value?.id) emit("pick", current.value.id);
}

/** ← → 切换，回车进入 */
function handleKey(event) {
	if (event.key === "ArrowLeft") prev();
	else if (event.key === "ArrowRight") next();
	else if (event.key === "Enter") pick();
}

onMounted(() => window.addEventListener("keydown", handleKey));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKey));
</script>

<style scoped>
.terra-selection {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 32px;
	width: 100%;
	height: 100%;
}

/* 左右箭头 */
.terra-arrow {
	position: relative;
	width: 58px;
	height: 58px;
	line-height: 54px;
	text-align: center;
	font-size: 30px;
	color: rgba(255, 255, 255, 0.85);
	border: 2px solid rgba(255, 255, 255, 0.35);
	border-radius: 50%;
	background-color: rgba(6, 10, 18, 0.45);
	cursor: pointer;
	user-select: none;
	transition: background-color 0.2s, transform 0.2s, border-color 0.2s;
	flex-shrink: 0;
}

.terra-arrow:hover {
	background-color: rgba(240, 60, 60, 0.55);
	border-color: rgba(255, 120, 120, 0.9);
	transform: scale(1.06);
}

.terra-arrowDisabled {
	opacity: 0.3;
	pointer-events: none;
}

/* 卡片 + 文字区 */
.terra-cardBox {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.terra-card {
	position: relative;
	width: min(46vw, 820px);
	aspect-ratio: 16 / 9;
	box-sizing: border-box;
	border: 4px solid rgba(240, 60, 60, 0.92);
	border-radius: 6px;
	background-color: rgba(4, 8, 14, 0.85);
	background-size: cover;
	background-position: center;
	box-shadow: 0 10px 34px rgba(0, 0, 0, 0.65), 0 0 22px rgba(240, 60, 60, 0.25) inset;
	cursor: pointer;
	overflow: hidden;
	transition: transform 0.18s ease-out, box-shadow 0.18s ease-out;
}

.terra-card:hover {
	transform: translateY(-4px);
	box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7), 0 0 26px rgba(255, 90, 90, 0.45);
}

/* 「点击进入」提示：hover 时浮出，不挡点击 */
.terra-cardEnter {
	position: absolute;
	left: 50%;
	top: 50%;
	display: none;
	padding: 10px 26px;
	font-size: 18px;
	letter-spacing: 4px;
	color: #fff;
	background-color: rgba(240, 60, 60, 0.82);
	border-radius: 4px;
	box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
	transform: translate(-50%, -50%);
	pointer-events: none;
}

.terra-card:hover .terra-cardEnter {
	display: block;
}

.terra-cardInfo {
	position: relative;
	margin-top: 16px;
	text-align: center;
	min-height: 66px;
}

.terra-cardName {
	position: relative;
	font-family: dy_sjzx, sans-serif;
	font-size: 30px;
	font-weight: bold;
	letter-spacing: 4px;
	color: #ffffff;
	text-shadow: 0 2px 8px rgba(0, 0, 0, 0.85);
}

.terra-cardDesc {
	position: relative;
	margin-top: 6px;
	font-size: 15px;
	color: rgba(255, 255, 255, 0.78);
	text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
}

/* 底部小方块指示器（旧版的斜切方块） */
.terra-dots {
	position: relative;
	display: flex;
	gap: 10px;
	margin-top: 14px;
}

.terra-dot {
	position: relative;
	display: inline-block;
	width: 26px;
	height: 7px;
	background-color: rgba(255, 255, 255, 0.22);
	transform: skewX(-30deg);
	cursor: pointer;
	transition: background-color 0.25s, transform 0.25s;
}

.terra-dot:hover {
	background-color: rgba(255, 255, 255, 0.55);
}

.terra-dotActive {
	background-color: #ffffff;
	transform: skewX(-30deg) scale(1.15);
}
</style>

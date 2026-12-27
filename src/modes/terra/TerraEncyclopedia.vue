<template>
	<div class="terra-encyclopedia" :style="bgStyle">
		<div class="terra-mask"></div>

		<div class="terra-header">
			<div class="terra-title">泰拉大典</div>
			<div class="terra-subtitle">选择游玩的模式</div>
		</div>

		<div class="terra-stage">
			<TerraSelection :items="items" :initial="initialMode" @pick="handlePick" />
		</div>

		<div class="terra-footer">
			<span class="terra-tipItem">← → 切换模式</span>
			<span class="terra-tipSep">·</span>
			<span class="terra-tipItem">点击封面或按回车进入</span>
		</div>
	</div>
</template>

<script setup>
/**
 * 泰拉大典 · 模式界面外框（旧版 `mode/App.vue` 的 Vue3 移植）。
 *
 * 由 `modes/terra/mode.ts`（terraEncyclopedia 模式本体）挂到全屏容器上：
 * 选择模式后回调 `onPick`，由外层保存 `lib.config.mode` 并 `game.reload()` 进入。
 *
 * 同样注意全局 `div { position: absolute; display: inline-block }`：
 * 每个 class 都显式声明了 position / display。
 */
import { computed } from "vue";
import TerraSelection from "./TerraSelection.vue";

const props = defineProps({
	/** 模式条目：{ id, name, desc, cover } */
	items: { type: Array, required: true },
	/** 初始选中模式 */
	initialMode: { type: String, default: "" },
	/** 背景图 URL */
	background: { type: String, default: "" },
});

const emit = defineEmits(["pick"]);

/** 背景图（引擎给的 ext: 路径已由外层解析成 URL） */
const bgStyle = computed(() => (props.background ? { backgroundImage: `url("${props.background}")` } : {}));

function handlePick(mode) {
	emit("pick", mode);
}
</script>

<style scoped>
.terra-encyclopedia {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	display: block;
	background-color: #07090f;
	background-size: cover;
	background-position: center;
	overflow: hidden;
	color: #ffffff;
}

.terra-mask {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	background: radial-gradient(ellipse at center, rgba(4, 7, 12, 0.22) 0%, rgba(4, 7, 12, 0.72) 100%);
	pointer-events: none;
}

.terra-header {
	position: absolute;
	left: 0;
	top: 5%;
	width: 100%;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	z-index: 2;
	pointer-events: none;
}

.terra-title {
	position: relative;
	font-family: dy_sjzx, sans-serif;
	font-size: 54px;
	font-weight: bold;
	letter-spacing: 12px;
	color: #ffffff;
	text-shadow: 0 4px 18px rgba(0, 0, 0, 0.85), 0 0 40px rgba(240, 60, 60, 0.35);
}

.terra-subtitle {
	position: relative;
	font-size: 17px;
	letter-spacing: 6px;
	color: rgba(255, 255, 255, 0.72);
}

.terra-stage {
	position: absolute;
	left: 0;
	top: 0;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1;
}

.terra-footer {
	position: absolute;
	left: 0;
	bottom: 4%;
	width: 100%;
	text-align: center;
	font-size: 13px;
	color: rgba(255, 255, 255, 0.6);
	z-index: 2;
	pointer-events: none;
}

.terra-tipItem {
	position: relative;
	display: inline;
}

.terra-tipSep {
	position: relative;
	display: inline;
	margin: 0 10px;
	opacity: 0.6;
}
</style>

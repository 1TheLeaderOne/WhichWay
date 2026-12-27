<template>
	<div class="achUnlock" :style="rootStyle" @click="handleClose" @mouseenter="pause" @mouseleave="resume">
		<img class="achUnlockEmblem" :src="imageUrl" :alt="displayName" />
		<div class="achUnlockBody">
			<div class="achUnlockLabel">获得蚀刻章：</div>
			<div class="achUnlockName">{{ displayName }}</div>
		</div>
	</div>
</template>

<script setup>
/**
 * 成就解锁提示（Vue3）。
 *
 * 只负责画一张提示条：数据、排队、音效、挂载容器都在 ../unlock.ts 里。
 * 位置由外层（unlock.ts）的挂载层决定 —— 挂载层在 <html> 下，
 * 因为游戏会按界面缩放给 <body> 加 transform，body 里的 position: fixed 会跟着缩放错位。
 *
 * 版式（对齐旧版 ShowGetAch 的位置与需求图示）：
 * - 画面右上角，贴右边缘（right: 0），距顶部 100px（按界面缩放换算）；
 * - 左侧是成就蚀刻章（icon），右侧两行：灰色「获得蚀刻章：」+ 成就名；
 * - 旧版「及其它X枚蚀刻章」一行不需要（这里本来就要展示全部成就）。
 */
import { computed, onBeforeUnmount, onMounted } from "vue";
import { game } from "noname";
import { getAchievementImageUrl } from "./data.ts";

const props = defineProps({
	/** 成就数据（AchievementUnlock 只管展示） */
	achievement: { type: Object, required: true },
	/** 关闭回调（自动消失 / 点击都走它） */
	onClose: { type: Function, default: () => {} },
});

/** 自动消失时长（鼠标悬停时暂停） */
const AUTO_CLOSE_MS = 6000;

const imageUrl = computed(() => getAchievementImageUrl(props.achievement.id));

/** 成就名可能带 <font> 之类的标签，展示只取纯文本；与设置页一致用 『』 包裹 */
const displayName = computed(() => {
	const name = String(props.achievement.name ?? "").replace(/<[^>]+>/g, "");
	return name.startsWith("『") ? name : `『${name}』`;
});

/**
 * 定位与缩放。
 *
 * 旧版把提示直接 append 到 <body>（受 body 的 scale(zoom) 影响），写的是 right: 0; top: 100px。
 * 现在挂在 <html> 下不受 body transform 影响，因此手动按 game.documentZoom 换算：
 * 视觉 top = 100px × zoom，整体以右上角为原点等比缩放，保证与旧版/界面缩放后的位置一致。
 */
const rootStyle = computed(() => {
	const zoom = Number(game?.documentZoom) || 1;
	return { top: `${100 * zoom}px`, transform: `scale(${zoom})` };
});

let timer = null;
const clearTimer = () => {
	if (timer !== null) {
		window.clearTimeout(timer);
		timer = null;
	}
};
const startTimer = () => {
	clearTimer();
	timer = window.setTimeout(() => props.onClose(), AUTO_CLOSE_MS);
};
const pause = () => clearTimer();
const resume = () => startTimer();
const handleClose = () => {
	clearTimer();
	props.onClose();
};

onMounted(startTimer);
onBeforeUnmount(clearTimer);
</script>

<style scoped>
/* 引擎 layout.css 的全局 `div { position: absolute; display: inline-block }` 会把提示条内部
   的文字块一起抽成绝对定位，这里统一恢复普通流。 */
.achUnlock div {
	position: static;
}

.achUnlock {
	position: fixed;
	right: 0;
	/* top 由 script 的 rootStyle 按界面缩放给出（100px × zoom） */
	top: 100px;
	transform-origin: top right;
	display: flex;
	align-items: center;
	gap: 10px;
	box-sizing: border-box;
	min-width: 220px;
	max-width: 320px;
	padding: 10px 16px 10px 10px;
	overflow: hidden;
	border-left: 2px solid rgba(120, 200, 255, 0.65);
	border-radius: 6px 0 0 6px;
	background: linear-gradient(90deg, rgba(12, 16, 24, 0.94), rgba(12, 16, 24, 0.82));
	box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
	cursor: pointer;
	z-index: 30;
	animation: achUnlockFade 0.28s ease-out;
}

.achUnlockEmblem {
	width: 60px;
	height: 60px;
	flex-shrink: 0;
	object-fit: contain;
	filter: drop-shadow(0 0 6px rgba(120, 200, 255, 0.35));
}

.achUnlockBody {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 2px;
	color: #ffffff;
}

.achUnlockLabel {
	font-size: 13px;
	line-height: 1.35;
	letter-spacing: 0.5px;
	color: #a9adb6;
}

.achUnlockName {
	font-family: dy_sjzx, sans-serif;
	font-size: 20px;
	font-weight: bold;
	line-height: 1.3;
	color: #ffffff;
	word-break: break-word;
}

@keyframes achUnlockFade {
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
}
</style>

<template>
	<div class="achUnlock" :style="layerStyle" @click="handleClose" @mouseenter="pause" @mouseleave="resume">
		<img class="achUnlockEmblem" :src="imageUrl" :alt="achievement.name" />
		<div class="achUnlockBody">
			<div class="achUnlockName">{{ achievement.name }}</div>
			<div class="achUnlockText">{{ description }}</div>
		</div>
		<div class="achUnlockHint">点击关闭</div>
	</div>
</template>

<script setup>
/**
 * 成就解锁弹窗（Vue3）。
 *
 * 只负责画一张卡片：数据、排队、音效、挂载容器都在 ../unlock.ts 里。
 * 位置由外层（unlock.ts）的挂载层决定 —— 挂载层在 <html> 下，
 * 因为游戏会按界面缩放给 <body> 加 transform，body 里的 position: fixed 会跟着缩放错位。
 */
import { computed, onBeforeUnmount, onMounted } from "vue";
import { UNLOCK_POPUP_IMAGE, getAchievementImageUrl, getAchievementPlainIntro, resolveAchievementAsset } from "./data.ts";

const props = defineProps({
	/** 成就数据（AchievementUnlock 只管展示） */
	achievement: { type: Object, required: true },
	/** 关闭回调（自动消失 / 点击都走它） */
	onClose: { type: Function, default: () => {} },
});

/** 自动消失时长（鼠标悬停时暂停） */
const AUTO_CLOSE_MS = 6000;

const imageUrl = computed(() => getAchievementImageUrl(props.achievement.id));

/** 旧版 ShowGetAch 那张 200x50 的「获得蚀刻章」底图，铺满整张卡片 */
const layerStyle = computed(() => ({
	backgroundImage: `url("${resolveAchievementAsset(UNLOCK_POPUP_IMAGE)}")`,
}));

/** 优先展示文案（旧版 tooltip 同口径：有 intro 用 intro，没有才用 condition） */
const description = computed(() => {
	const intro = getAchievementPlainIntro(props.achievement).join(" ");
	if (intro) return intro;
	return typeof props.achievement.condition === "string" ? props.achievement.condition : "";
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
.achUnlock {
	position: fixed;
	right: 24px;
	bottom: 24px;
	width: 360px;
	min-height: 96px;
	padding: 10px 12px;
	box-sizing: border-box;
	background-size: 100% 100%;
	border: 1px solid rgba(255, 255, 255, 0.35);
	box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
	display: flex;
	align-items: center;
	gap: 10px;
	cursor: pointer;
	z-index: 30;
	animation: achUnlockIn 0.28s ease-out;
}

.achUnlockEmblem {
	width: 72px;
	height: 72px;
	object-fit: contain;
	flex-shrink: 0;
	filter: drop-shadow(0 0 6px rgba(120, 200, 255, 0.55));
}

.achUnlockBody {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 2px;
	color: #ffffff;
}

.achUnlockName {
	font-family: dy_sjzx, sans-serif;
	font-size: 18px;
	font-weight: bold;
	line-height: 1.25;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.achUnlockText {
	font-size: 12px;
	line-height: 1.4;
	max-height: 46px;
	overflow: hidden;
	color: rgba(255, 255, 255, 0.86);
	text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
}

.achUnlockHint {
	position: absolute;
	right: 10px;
	bottom: 6px;
	font-size: 10px;
	color: rgba(255, 255, 255, 0.55);
}

@keyframes achUnlockIn {
	from {
		transform: translateY(24px);
		opacity: 0;
	}
	to {
		transform: translateY(0);
		opacity: 1;
	}
}
</style>

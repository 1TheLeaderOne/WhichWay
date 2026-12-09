<template>
	<div class="achUnlock" @click="handleClose" @mouseenter="pause" @mouseleave="resume">
		<div class="achUnlockBanner" :style="bannerStyle"></div>
		<div class="achUnlockContent">
			<img class="achUnlockEmblem" :src="imageUrl" :alt="achievement.name" />
			<div class="achUnlockBody">
				<div class="achUnlockName">{{ achievement.name }}</div>
				<div class="achUnlockText">{{ description }}</div>
			</div>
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
 *
 * 版式说明：旧版把 200×50 的「获得蚀刻章」横幅整张拉伸成卡片背景，再把成就名压在上面，
 * 横幅自带的标题字和成就名会叠在一起（看起来就是「文字糊成一团」）。这里把横幅裁成顶部
 * 一条装饰带（只露蓝色标题条），内容区独立排布，两者不再互相遮挡。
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

/** 横幅底图（只用于顶部装饰带，见下面 .achUnlockBanner 的裁剪说明） */
const bannerStyle = computed(() => ({ backgroundImage: `url("${resolveAchievementAsset(UNLOCK_POPUP_IMAGE)}")` }));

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
/* 引擎 layout.css 的全局 `div { position: absolute; display: inline-block }` 会把弹窗内部
   的横幅 / 内容区 / 文案一起抽成绝对定位（宽度塌成 0、文字叠在一起），这里统一恢复普通流；
   需要绝对定位的 .achUnlockHint 用更高特异性单独写回。 */
.achUnlock div {
	position: static;
}

.achUnlock {
	position: fixed;
	right: 24px;
	bottom: 24px;
	width: 380px;
	box-sizing: border-box;
	display: block;
	overflow: hidden;
	border: 1px solid rgba(120, 200, 255, 0.5);
	border-radius: 6px;
	background-color: rgba(10, 14, 22, 0.92);
	box-shadow: 0 8px 22px rgba(0, 0, 0, 0.6);
	cursor: pointer;
	z-index: 30;
	animation: achUnlockIn 0.28s ease-out;
}

/* 横幅裁成顶部装饰带：背景按宽度缩放（200×50 → 380×95），只露最上面的标题条 */
.achUnlockBanner {
	display: block;
	width: 100%;
	height: 32px;
	background-repeat: no-repeat;
	background-position: center top;
	background-size: 100% auto;
	border-bottom: 1px solid rgba(120, 200, 255, 0.25);
}

.achUnlockContent {
	display: flex;
	align-items: flex-start;
	gap: 12px;
	padding: 10px 12px 12px;
}

.achUnlockEmblem {
	width: 64px;
	height: 64px;
	flex-shrink: 0;
	object-fit: contain;
	margin-top: -22px;
	filter: drop-shadow(0 0 6px rgba(120, 200, 255, 0.55));
}

.achUnlockBody {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 4px;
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
	color: #ffffff;
}

.achUnlockText {
	font-size: 12px;
	line-height: 1.45;
	max-height: 52px;
	overflow: hidden;
	color: rgba(255, 255, 255, 0.86);
}

.achUnlock .achUnlockHint {
	position: absolute;
	right: 10px;
	bottom: 5px;
	font-size: 10px;
	color: rgba(255, 255, 255, 0.45);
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

<template>
	<div class="achievementBox" :class="{ hiddenBox: unlocked && item.hidden, lockedBox: !unlocked }" :title="tooltip">
		<div class="achImage"><img :src="imageUrl" :alt="unlocked ? plainName : ''" /></div>
		<div class="achInfo">
			<div class="achName">{{ displayName }}</div>
			<template v-if="unlocked">
				<div v-if="item.condition" class="achCondition">{{ plain(item.condition) }}</div>
				<div v-for="(line, index) in introLines" :key="index" class="achIntro">{{ line }}</div>
				<div v-if="showChar && relatedCharName" class="achChar">{{ relatedCharName }}</div>
			</template>
			<div v-else class="achCondition">{{ lockedCondition }}</div>
		</div>
	</div>
</template>

<script setup>
/**
 * 成就卡片：设置界面「成就」页签与干员卡「简介」面板共用的同一张展示卡。
 *
 * 展示规则对齐旧版 createAch：
 * - 已解锁：亮大图 + 名字 + 条件 + 文案，隐藏成就加金色边框；
 * - 未解锁：统一 locked.png，隐藏成就**不剧透**名字与条件（显示「这是一个隐藏成就」）。
 * 两处共用本组件，保证「未解锁与成就界面展示的方法一致」。
 */
import { computed } from "vue";
import { get } from "noname";
import { LOCKED_IMAGE, getAchievementImageUrl, getAchievementPlainIntro, resolveAchievementAsset } from "./data.ts";

const props = defineProps({
	/** 成就数据（注册表条目） */
	item: { type: Object, required: true },
	/** 是否已解锁 */
	unlocked: { type: Boolean, required: true },
	/** 是否显示关联干员的名字（干员卡简介里本身就是该干员，不需要重复） */
	showChar: { type: Boolean, default: true },
});

/** 成就名可能带 <font> 之类的标签，展示只要纯文本 */
const plain = text => String(text ?? "").replace(/<[^>]+>/g, "");
const plainName = computed(() => plain(props.item.name));
const lockedImageUrl = resolveAchievementAsset(LOCKED_IMAGE);

const imageUrl = computed(() => (props.unlocked ? getAchievementImageUrl(props.item.id) : lockedImageUrl));

/** 展示名：旧版用 『』 包一层；隐藏成就未解锁时只给占位 */
const displayName = computed(() => {
	if (!props.unlocked && props.item.hidden) return "『???』";
	return plainName.value.startsWith("『") ? plainName.value : `『${plainName.value}』`;
});

/** 未解锁条件：隐藏成就不剧透 */
const lockedCondition = computed(() => (props.item.hidden ? "这是一个隐藏成就" : plain(props.item.condition || "")));

/** 已解锁时的文案（未解锁不展示） */
const introLines = computed(() => (props.unlocked ? getAchievementPlainIntro(props.item) : []));

/** 关联干员的中文名（packs 已注册；未注册时 get.translation 原样返回 id，这里就不再显示） */
const relatedCharName = computed(() => {
	if (!props.showChar || !props.item.relation || props.item.char === false) return "";
	const name = plain(get.translation(props.item.relation));
	return name && name !== props.item.relation ? name : "";
});

/** 卡片 title 提示；隐藏成就未解锁时只能用占位文案，避免悬停剧透 */
const tooltip = computed(() => {
	if (!props.unlocked && props.item.hidden) return "『???』\n这是一个隐藏成就";
	const lines = [plain(props.item.name)];
	if (props.item.condition) lines.push(plain(props.item.condition));
	if (props.unlocked) lines.push(...getAchievementPlainIntro(props.item));
	return lines.join("\n");
});
</script>

<style scoped>
/* 引擎 layout.css 的全局 `div { position: absolute; display: inline-block }` 会把卡片内部
   抽成绝对定位，这里统一恢复普通流（根节点自身也声明 position 以在角色卡简介里正常参与布局）。 */
.achievementBox {
	position: relative;
	display: flex;
	gap: 10px;
	padding: 10px;
	min-height: 104px;
	box-sizing: border-box;
	border: 1px solid rgba(120, 200, 255, 0.55);
	border-radius: 4px;
	background-color: rgba(0, 0, 0, 0.55);
}

.achievementBox div {
	position: static;
}

.hiddenBox {
	border-color: #e8c860;
	background-color: rgba(70, 58, 18, 0.55);
}

.lockedBox {
	border-color: rgba(200, 90, 90, 0.6);
	opacity: 0.85;
}

.achImage {
	width: 76px;
	height: 84px;
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
}

.achImage img {
	max-width: 100%;
	max-height: 100%;
	object-fit: contain;
}

.achInfo {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	gap: 3px;
}

.achName {
	font-family: dy_sjzx, sans-serif;
	font-size: 16px;
	font-weight: bold;
	color: #ffffff;
}

.achCondition {
	font-size: 12px;
	line-height: 1.4;
	color: #a9d7ff;
}

.achIntro {
	font-family: yuanli, sans-serif;
	font-size: 12px;
	line-height: 1.4;
	color: #dedede;
}

.achChar {
	font-size: 11px;
	color: #9f9f9f;
}
</style>

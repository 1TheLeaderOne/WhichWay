<template>
	<div class="charInfoWrapper">
		<div class="charTitle">干员档案</div>
		<div class="charInfo" v-html="intro"></div>
		<!-- 光荣之路：只展示与该干员关联（relation === 干员 id）的成就；未解锁/隐藏成就的展示规则与成就页共用 AchievementCard -->
		<template v-if="achievements.length">
			<div class="charTitle">光荣之路</div>
			<div class="gloryList">
				<AchievementCard v-for="item in achievements" :key="item.id" :item="item" :unlocked="isUnlocked(item.id)" :show-char="false" />
			</div>
		</template>
	</div>
</template>

<script setup>
/** 简介面板（原 `click.ts` 的 showResumeChar）：武将介绍 + 该干员关联的成就（旧版「光荣之路」） */
import { computed } from "vue";
import { get } from "noname";
import AchievementCard from "../../achievement/AchievementCard.vue";
import { listAllAchievements } from "../../achievement/data.ts";
import { isUnlocked } from "../../achievement/storage.ts";

const props = defineProps({ name: { type: String, required: true } });

const intro = computed(() => get.characterIntro(props.name) || "");

/** 与旧版 getAch(name, true) 同口径：relation === 干员 id，顺序沿用注册表展示顺序 */
const achievements = computed(() => listAllAchievements().filter(item => item.relation === props.name));
</script>

<style scoped>
.charInfoWrapper {
	position: relative;
	width: 90%;
	background-color: rgba(143, 143, 143, 0.5);
	overflow: hidden;
	box-shadow: 0 0 5px #313131;
	margin-bottom: 5px;
	margin-right: 5px;
	cursor: pointer;
}

.charInfoWrapper > .charTitle {
	position: relative;
	width: 100%;
	height: 40px;
	background-color: rgb(0, 0, 0);
	overflow: hidden;
	cursor: pointer;
	font-family: SJZX_hanyi;
	font-size: 30px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.charInfoWrapper > .charInfo {
	position: relative;
	width: 100%;
	height: 90%;
	overflow: hidden;
	cursor: pointer;
	margin-top: 10px;
	font-size: 20px;
	font-family: SJZX_youyuan;
	margin-left: 5px;
	margin-bottom: 5px;
}

/* 引擎 layout.css 的全局 `div { position: absolute; display: inline-block }` 会打乱卡片排布 */
.gloryList {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 8px;
	width: 100%;
	box-sizing: border-box;
	padding: 10px 6px 12px;
}
</style>

<template>
	<div class="achievement-panel">
		<div class="achHead">
			<div class="achTitleBox">
				<div class="achTitleText">光荣之路</div>
				<div class="achSubText">已获得蚀刻章 <b>{{ unlockedTotal }}</b> / {{ total }}</div>
			</div>
			<div class="achSearchBox">
				<input v-model="query" class="achSearch" type="text" placeholder="搜索成就名称 / 编号" />
			</div>
		</div>

		<div class="achProgress">
			<div class="achProgressBar" :style="{ width: percent + '%' }"></div>
		</div>

		<div v-if="!enabled" class="achDisabled">成就模式已关闭（选项 → 扩展 → 驶舰之向 → 成就模式），本局不会记录新成就。</div>

		<div class="achSectionTitle">已获得蚀刻章（{{ unlockedList.length }}）</div>
		<div class="achGrid">
			<div v-for="item in unlockedList" :key="item.id" class="achievementBox" :class="{ hiddenBox: item.hidden }" :title="tooltip(item)">
				<div class="achImage"><img :src="imageOf(item)" :alt="item.name" /></div>
				<div class="achInfo">
					<div class="achName">{{ displayName(item) }}</div>
					<div v-if="item.condition" class="achCondition">{{ item.condition }}</div>
					<div v-for="(line, index) in introOf(item)" :key="index" class="achIntro">{{ line }}</div>
					<div v-if="charName(item)" class="achChar">{{ charName(item) }}</div>
				</div>
			</div>
			<div v-if="!unlockedList.length" class="achEmpty">{{ query ? "没有匹配的已解锁成就" : "还没有获得任何蚀刻章" }}</div>
		</div>

		<div class="achSectionTitle">未获得蚀刻章（{{ lockedList.length }}）</div>
		<div class="achGrid">
			<div v-for="item in lockedList" :key="item.id" class="achievementBox lockedBox" :title="tooltip(item)">
				<div class="achImage"><img :src="lockedImageUrl" alt="" /></div>
				<div class="achInfo">
					<div class="achName">{{ displayName(item) }}</div>
					<div class="achCondition">{{ lockedCondition(item) }}</div>
				</div>
			</div>
			<div v-if="!lockedList.length" class="achEmpty">{{ query ? "没有匹配的未解锁成就" : "全部蚀刻章已收集完毕" }}</div>
		</div>
	</div>
</template>

<script setup>
/**
 * 设置界面 →「成就」页签（旧版 ui/configUI.js 的「光荣之路」）。
 *
 * 展示规则对齐旧版 createAch：
 * - 已解锁：亮大图 + 名字 + 条件 + 文案，隐藏成就加金色边框；
 * - 未解锁：统一 locked.png，隐藏成就**不剧透**名字与条件（显示「这是一个隐藏成就」）。
 * 数据与存档直接复用 src/achievement/ 的 data/storage，不在这里维护第二份。
 */
import { computed, onMounted, ref } from "vue";
import { get } from "noname";
import { ACHIEVEMENTS, ACHIEVEMENT_IDS, LOCKED_IMAGE, getAchievementImageUrl, getAchievementPlainIntro, resolveAchievementAsset } from "../../achievement/data.ts";
import { ensureAchievementStorage, isAchievementEnabled, unlockedCount, totalCount } from "../../achievement/storage.ts";

const emit = defineEmits(["loaded"]);

const enabled = isAchievementEnabled();
const total = totalCount();

/** 解锁表（引用 lib.config 里的同一个对象；进页面时补一次缺省位） */
const state = ensureAchievementStorage();
const unlockedTotal = unlockedCount();
const percent = total ? Math.round((unlockedTotal / total) * 100) : 0;

const lockedImageUrl = resolveAchievementAsset(LOCKED_IMAGE);

const query = ref("");

/** 成就名可能带 <font> 之类的标签，展示与检索都只要纯文本 */
const plain = text => String(text ?? "").replace(/<[^>]+>/g, "");

/** 是否已解锁（隐藏成就未解锁时，名字/条件/文案一律不许出现在任何地方） */
const isUnlockedItem = item => state[item.id] === true;

/** 关联干员的中文名（packs 已注册；未注册时 get.translation 原样返回 id，这里就不再显示） */
const charName = item => {
	if (!item.relation || item.char === false) return "";
	const name = plain(get.translation(item.relation));
	return name && name !== item.relation ? name : "";
};

/** 展示名：旧版用 『』 包一层；隐藏成就未解锁时只给占位 */
const displayName = item => {
	if (!isUnlockedItem(item) && item.hidden) return "『???』";
	const name = plain(item.name);
	return name.startsWith("『") ? name : `『${name}』`;
};

/** 未解锁条件：隐藏成就不剧透 */
const lockedCondition = item => (item.hidden ? "这是一个隐藏成就" : plain(item.condition || ""));

const imageOf = item => (isUnlockedItem(item) ? getAchievementImageUrl(item.id) : lockedImageUrl);

const introOf = item => (isUnlockedItem(item) ? getAchievementPlainIntro(item) : []);

/**
 * 卡片 title 提示。
 * 隐藏成就未解锁时只能用占位文案：旧版没有 tooltip，直接照抄真实名字/条件
 * 会让「悬停一下」就把隐藏成就剧透干净。
 */
const tooltip = item => {
	if (!isUnlockedItem(item) && item.hidden) return "『???』\n这是一个隐藏成就";
	const lines = [plain(item.name)];
	if (item.condition) lines.push(plain(item.condition));
	if (isUnlockedItem(item)) lines.push(...getAchievementPlainIntro(item));
	return lines.join("\n");
};

/** 搜索：名称 / id / 条件 / 文案 / 关联干员名，全部按纯文本小写匹配 */
const matches = item => {
	const keyword = query.value.trim().toLowerCase();
	if (!keyword) return true;
	//隐藏成就未解锁时只能按占位文案命中 —— 否则搜真实名字/编号就能把「隐藏」试出来
	//（旧版只检索卡片标题，隐藏成就的标题是 ???）。
	if (!isUnlockedItem(item) && item.hidden) return "『???』 这是一个隐藏成就".includes(keyword);
	const hay = [plain(item.name), item.id, item.condition, charName(item), ...getAchievementPlainIntro(item)].map(text => plain(text).toLowerCase()).join(" ");
	return hay.includes(keyword);
};

/** 按展示顺序（ACHIEVEMENT_IDS）分成已解锁 / 未解锁两组 */
const allItems = ACHIEVEMENT_IDS.map(id => ACHIEVEMENTS[id]).filter(Boolean);

const unlockedList = computed(() => allItems.filter(item => state[item.id] && matches(item)));
const lockedList = computed(() => allItems.filter(item => !state[item.id] && matches(item)));

onMounted(() => emit("loaded"));
</script>

<style scoped>
.achievement-panel {
	position: relative;
	/* 引擎的 layout.css 有全局 `div { position: absolute; display: inline-block }`，
	   面板根节点自己给了 relative，但内部所有 div 仍会被那条规则抽成绝对定位 ——
	   表现就是「文字挤成一条竖线、卡片互相重叠」。这里统一把内部恢复成普通流。 */
	display: block;
	width: 100%;
	min-height: 100%;
	box-sizing: border-box;
	padding: 12px 16px 24px;
	overflow: auto;
	color: #f2f2f2;
}

/* 必须写在前面：下面各条自带 display:flex/grid 的规则特异性更高，会正常覆盖它 */
.achievement-panel div {
	position: static;
}

.achHead {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 16px;
	flex-wrap: wrap;
}

.achTitleBox {
	display: flex;
	align-items: baseline;
	gap: 14px;
}

.achTitleText {
	font-family: dy_sjzx, sans-serif;
	font-size: 26px;
	font-weight: bold;
	letter-spacing: 2px;
	text-shadow: 0 2px 4px rgba(0, 0, 0, 0.7);
}

.achSubText {
	font-size: 14px;
	color: #d8d8d8;
}

.achSubText b {
	font-size: 18px;
}

.achSearchBox {
	position: relative;
}

.achSearch {
	width: 220px;
	height: 30px;
	padding: 0 10px;
	box-sizing: border-box;
	border: 1px solid #8a8a8a;
	border-radius: 4px;
	background-color: rgba(0, 0, 0, 0.45);
	color: #ffffff;
	font-size: 14px;
	outline: none;
}

.achSearch:focus {
	border-color: #1ac2fd;
}

.achProgress {
	position: relative;
	display: block;
	width: 100%;
	height: 8px;
	margin: 10px 0 4px;
	background-color: rgba(0, 0, 0, 0.5);
	border-radius: 4px;
	overflow: hidden;
}

.achProgressBar {
	height: 100%;
	background: linear-gradient(90deg, #1ac2fd, #7ce0b0);
	transition: width 0.3s ease-out;
}

.achDisabled {
	display: block;
	margin-top: 10px;
	padding: 8px 12px;
	font-size: 13px;
	border-left: 3px solid #e0a33a;
	background-color: rgba(0, 0, 0, 0.45);
	color: #ffd98a;
}

.achSectionTitle {
	position: relative;
	display: block;
	margin: 16px 0 8px;
	padding-bottom: 6px;
	font-size: 17px;
	font-weight: bold;
	border-bottom: 1px solid rgba(255, 255, 255, 0.28);
}

.achGrid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
	gap: 10px;
}

.achievementBox {
	display: flex;
	gap: 10px;
	padding: 10px;
	min-height: 104px;
	box-sizing: border-box;
	border: 1px solid rgba(120, 200, 255, 0.55);
	border-radius: 4px;
	background-color: rgba(0, 0, 0, 0.55);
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

.achEmpty {
	grid-column: 1 / -1;
	padding: 18px;
	text-align: center;
	font-size: 14px;
	color: #c9c9c9;
	background-color: rgba(0, 0, 0, 0.35);
	border: 1px dashed rgba(255, 255, 255, 0.25);
	border-radius: 4px;
}
</style>

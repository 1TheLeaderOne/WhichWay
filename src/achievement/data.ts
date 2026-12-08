/**
 * src/achievement/data.ts —— 「光荣之路」成就数据
 *
 * 数据来源：旧版驶舰之向 v0.6.4.1 的 extension/achievement.js 里的 ach_outline。
 * 旧版共 **22 条**成就（含 3 条隐藏成就），逐条原样恢复；任务描述里的「25 条」与源码不符：
 * image/gloryroad 下 25 个文件里，另外 3 个是解锁音效、弹窗底图与未解锁占位图，不是成就数据。
 *
 * 与旧版的两处差异（都是旧版自身的不一致，不是本次改动）：
 * - relation：旧版存的是旧干员 id，现版本角色 id 已改成明日方舟 uid，这里换成新 id
 *   （映射表 json/legacyCharIds.json）。kelisitengmrfz / shuangwangmrfz 现版本仍用原名，保持不动。
 * - image：旧版拼的是 extension/驶舰之向/image/gloryroad/...，这里统一换成引擎的
 *   ext:WhichWay/image/gloryroad/...（实际文件名与磁盘逐一核对过）。
 */
import { get } from "noname";
import { whichWayFile } from "../file.js";

/** 一条成就数据 */
export interface WhichWayAchievement {
	/** 成就 id（存档键、解锁凭据） */
	id: string;
	/** 成就名（展示名） */
	name: string;
	/** 旧版的 name2 字段：与 id 相同，保留以对齐旧存档与旧成就列表 */
	name2: string;
	/** 成就大图（ext:WhichWay/image/gloryroad/<实际文件名>） */
	image: string;
	/** 解锁条件（未解锁的隐藏成就不会展示） */
	condition?: string;
	/** 文案 / 引言，可为多段 */
	intro?: string | string[];
	/** 隐藏成就：未解锁时不剧透名字与条件 */
	hidden?: boolean;
	/** 关联干员（现版本 id，用于按干员归档） */
	relation?: string;
	/** false 表示与具体干员无关（胜场类） */
	char?: boolean;
}

/** 扩展内资源前缀 */
const EXT_PREFIX = "ext:WhichWay/";

/** 成就图片目录（相对扩展根） */
const IMAGE_DIR = "image/gloryroad/";

/** 拼一条成就素材的 ext: 路径 */
function img(fileName: string): string {
	return EXT_PREFIX + IMAGE_DIR + fileName;
}

/** 未解锁占位图 */
export const LOCKED_IMAGE = img("locked.png");

/** 解锁弹窗底图 */
export const UNLOCK_POPUP_IMAGE = img("getSKZ2_mrfz.png");

/** 解锁音效 */
export const UNLOCK_SOUND = img("getSKZ_mrfz.mp3");

/**
 * 全部成就。对象的键顺序即展示顺序（对齐旧版 ach_outline）。
 */
export const ACHIEVEMENTS: Record<string, WhichWayAchievement> = {
	// ———— 隐藏成就 ————
	FTLmrfz: {
		id: "FTLmrfz",
		name: "FasterThanLight",
		name2: "FTLmrfz",
		image: img("FTL_mrfz.png"),
		intro: "<b><i>‘无需先祖预示，吾辈自会探索深空’</i></b>",
		hidden: true,
		relation: "kelisitengmrfz",
	},

	naishuaiwangmrfz: {
		id: "naishuaiwangmrfz",
		name: "耐摔王",
		name2: "naishuaiwangmrfz",
		image: img("naishuaiwang_mrfz.png"),
		intro: "<b><i>It's been a long day without you frend~</i></b>",
		hidden: true,
		relation: "char_173_slchan",
	},

	juebushiyanmrfz: {
		id: "juebushiyanmrfz",
		name: "绝不食言",
		name2: "juebushiyanmrfz",
		image: img("juebushiyan_mrfz.png"),
		intro: "一份与罗德岛继续同行的承诺，这是现在的她唯一能给予你的东西。你知道她一定会践行诺言。",
		hidden: true,
		relation: "char_4134_cetsyr",
	},

	// ———— 胜场成就 ————
	lose120mrfz: {
		id: "lose120mrfz",
		name: "千锤百炼的棋手",
		name2: "lose120mrfz",
		image: img("lose120_mrfz.png"),
		condition: "在身份局以任意身份累计失败120场",
		char: false,
	},

	win100mrfz: {
		id: "win100mrfz",
		name: "百日的思索与决策",
		name2: "win100mrfz",
		image: img("win100_mrfz.png"),
		condition: "在身份局以任意身份累计获得100场胜利",
		char: false,
	},

	// ———— 干员专属成就 ————
	huhuhumrfz: {
		id: "huhuhumrfz",
		name: "呼呼呼",
		name2: "huhuhumrfz",
		image: img("huhuhumrfz.png"),
		condition: "使用提丰在身份局击杀莱伊",
		intro: "怎么会有攻击范围跟dick一样的干员？",
		relation: "char_2012_typhon",
	},

	kuangkuangkuangmrfz: {
		id: "kuangkuangkuangmrfz",
		name: "哐哐哐",
		name2: "kuangkuangkuangmrfz",
		image: img("kuangkuangkuangmrfz.png"),
		condition: "使用莱伊在身份局击杀提丰",
		intro: "你知道满配丰神，暖好机，不触发天赋的丰神二技能打一个0-2重的小兵DPS是多少吗？",
		relation: "char_4117_ray",
	},

	heyipipingmrfz: {
		id: "heyipipingmrfz",
		name: "何以丕平",
		name2: "heyipipingmrfz",
		image: img("heyipipingmrfz.png"),
		condition: "使用爱布拉娜在身份局对反贼或焰影苇草发动一次【造王】",
		intro:
			"冠冕，由丕平之手成就永恒。律法，由先王之智缔造太平。所以，若你继承的冠冕无法遮蔽风雨，你遵循的旧制不能滋养大地——你也当回到源头，继续追寻。觅一方基石、一束麦穗、一曲颂歌……即使那只是一枚铜币、一道龟裂的纹章，与一段被遗忘的箴言。",
		relation: "char_450_necras",
	},

	baiguchangqingmrfz: {
		id: "baiguchangqingmrfz",
		name: "百谷长青",
		name2: "baiguchangqingmrfz",
		image: img("baiguchangqingmrfz.png"),
		condition: "使用黍在身份局在一回合内发动至少三次【垦野】",
		relation: "char_2025_shu",
	},

	wugenzhiyumrfz: {
		id: "wugenzhiyumrfz",
		name: "无根之雨",
		name2: "wugenzhiyumrfz",
		image: img("wugenzhiyu_mrfz.png"),
		condition: "使用缪尔赛思作为内奸获得一局游戏的胜利",
		relation: "char_249_mlyss",
	},

	huizhangmrfz: {
		id: "huizhangmrfz",
		name: "徽章",
		name2: "huizhangmrfz",
		image: img("huizhang_mrfz.png"),
		condition: "使用涤火杰西卡胜利一局（内奸除外）且你和队友均未阵亡",
		relation: "char_1034_jesca2",
	},

	shengshengbuximrfz: {
		id: "shengshengbuximrfz",
		name: "生生不息",
		name2: "shengshengbuximrfz",
		image: img("shengshengbuxi_mrfz.png"),
		condition: "在身份模式使用麦哲伦在一局游戏中发动3次【勘查】且于一回合内造成至少5点伤害",
		relation: "char_248_mgllan",
	},

	nancaiderenmrfz: {
		id: "nancaiderenmrfz",
		name: "难猜的人",
		name2: "nancaiderenmrfz",
		image: img("nancaideren_mrfz.png"),
		condition: "在身份模式使用银灰在一局游戏中因【雪变】造成两次伤害",
		relation: "char_172_svrash",
	},

	denghuoweimingmrfz: {
		id: "denghuoweimingmrfz",
		name: "灯火微明",
		name2: "denghuoweimingmrfz",
		image: img("denghuoweiming_mrfz.png"),
		condition: "在身份模式使用艾丽妮在一局游戏中发动过3次【执灯】且每次至少有两名其他角色因此摸牌",
		relation: "char_4009_irene",
	},

	zongxiazhiyuanmrfz: {
		id: "zongxiazhiyuanmrfz",
		name: "总辖之愿",
		name2: "zongxiazhiyuanmrfz",
		image: img("zongxiazhiyuan_mrfz.png"),
		condition: "使用克丽斯腾作为主公开局，在自己死亡的情况下获得胜利",
		intro: "晚安，克里斯滕。",
		relation: "kelisitengmrfz",
	},

	huoshanmrfz: {
		id: "huoshanmrfz",
		name: "火山",
		name2: "huoshanmrfz",
		image: img("huoshan_mrfz.png"),
		condition: "使用艾雅法拉于身份模式在一回合内造成至少5点伤害",
		relation: "char_180_amgoat",
	},

	duzouqumrfz: {
		id: "duzouqumrfz",
		name: "独奏曲",
		name2: "duzouqumrfz",
		image: img("duzouqu_mrfz.png"),
		condition: "使用号角于身份模式胜利（内奸除外）且胜利时队友均死亡",
		relation: "char_4039_horn",
	},

	bolangujuanmrfz: {
		id: "bolangujuanmrfz",
		name: "博览古卷",
		name2: "bolangujuanmrfz",
		image: img("bolangujuan_mrfz.png"),
		condition: "使用莎草在身份模式中【览卷】至少记录了27个内容",
		relation: "char_4139_papyrs",
	},

	mowuzhuanjiamrfz: {
		id: "mowuzhuanjiamrfz",
		name: "魔物专家",
		name2: "mowuzhuanjiamrfz",
		image: img("mowuzhuanjiamrfz_mrfz.png"),
		condition: "使用莱欧斯在身份模式中【识魔】记录所有基本牌和普通锦囊牌",
		relation: "char_4142_laios",
	},

	gongmaiqianchaomrfz: {
		id: "gongmaiqianchaomrfz",
		name: "功迈前朝",
		name2: "gongmaiqianchaomrfz",
		image: img("gongmaiqianchao_mrfz.png"),
		condition: "使用特蕾西娅&特雷西斯获得技能【大同】。",
		intro: "巴别塔的理想不会停歇",
		relation: "shuangwangmrfz",
	},

	guililixiangmrfz: {
		id: "guililixiangmrfz",
		name: "瑰丽理想",
		name2: "guililixiangmrfz",
		image: img("guililixiang_mrfz.png"),
		condition: "使用特蕾西娅&特雷西斯在身份模式中作为主公时，场上存在6个忠臣。",
		intro: "如有博施于民，而能济众，何如？可谓仁乎？",
		relation: "shuangwangmrfz",
	},

	yesezhongdediyibumrfz: {
		id: "yesezhongdediyibumrfz",
		name: "夜色中的第一步",
		name2: "yesezhongdediyibumrfz",
		image: img("yesezhongdediyibu.png"),
		condition: "使用纯烬艾雅法拉在一回合内使用至少八张牌。",
		intro: ["地幔缓慢移动，岩石与大地彼端的岩石碰撞，", "它们相隔数百公里，却有着同一种炽热的生命。", "经过漫长的黑暗，它们迎来辉煌的一瞬。 "],
		relation: "char_1016_agoat2",
	},
};

/** 全部成就 id（顺序同展示顺序） */
export const ACHIEVEMENT_IDS: string[] = Object.keys(ACHIEVEMENTS);

/**
 * 取一条成就数据。
 * @param id 成就 id
 */
export function getAchievement(id: string): WhichWayAchievement | undefined {
	return ACHIEVEMENTS[id];
}

/**
 * 把 ext:WhichWay/... 解析成可直接塞进 img[@src] / CSS 的绝对地址。
 *
 * 不能直接交给 whichWayFile.compileAbsolutePath：它不认识 ext: 前缀，会把整个字符串
 * 当成「已经是绝对地址」原样返回（浏览器加载不到）。这里显式剥掉前缀再拼扩展根目录。
 * @param path 资源路径
 */
export function resolveAchievementAsset(path: string): string {
	if (typeof path !== "string" || !path.length) return "";
	if (path.startsWith(EXT_PREFIX)) return whichWayFile.extDir + path.slice(EXT_PREFIX.length);
	return whichWayFile.compileAbsolutePath(path);
}

/**
 * 成就大图的可用地址。
 * @param id 成就 id
 */
export function getAchievementImageUrl(id: string): string {
	const info = getAchievement(id);
	return info ? resolveAchievementAsset(info.image) : resolveAchievementAsset(LOCKED_IMAGE);
}

/**
 * 成就的纯文本介绍（去掉 <b> 之类的标签），供弹窗与列表使用。
 * @param info 成就数据
 */
export function getAchievementPlainIntro(info: WhichWayAchievement): string[] {
	const intro = info.intro;
	if (intro === undefined) return [];
	const list = Array.isArray(intro) ? intro : [intro];
	return list.map(text => {
		const raw = String(text);
		if (raw.includes("<") && typeof get?.plainText === "function") {
			try {
				return get.plainText(raw);
			} catch (e) {
				// 解析失败就退回正则去标签（数据都是本地静态文本，不需要严格 HTML 语义）
			}
		}
		return raw.replace(/<[^>]+>/g, "");
	});
}

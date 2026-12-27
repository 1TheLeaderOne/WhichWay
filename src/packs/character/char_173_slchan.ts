import { lib, game, ui, get, ai, _status } from "noname";
import { character, skill, translate, characterTitle, characterIntro, addAchievement } from "../hooks.ts";
import { recording, isLocalPlayer, inIdentityMode, isUnlocked, unlockAchievement } from "../../achievement/helpers.ts";

character("char_173_slchan", { pack: "epicSJZX", sex: "female", group: "xiemrfz", hp: 4, skills: ["lingdingmrfz", "yabengmrfz"] });

skill({
	lingdingmrfz: {
		init: (player, skill) => {
			/*
					[记录的牌的数量,[]中的数字]
					*/
			player.storage[skill] = [0, 1];
		},
		mark: true,
		intro: {
			content: (event, player, storage) => {
				return `${player.storage[storage][0]}/${player.storage[storage][1]}`;
			},
		},
		audio: ["完成高难行动","作战中4"],
		direct: true,
		trigger: {
			player: ["respond", "useCard"],
		},
		async content(event, trigger, player) {
			player.storage.lingdingmrfz[0]++;
			let usenum = player.storage.lingdingmrfz[0],
				num = player.storage.lingdingmrfz[1];
			if (usenum < num) return;
			const { bool } = await player
				.chooseBool({
					prompt:`【凌顶】:你可以摸${num}张牌`
				})
				.set("frequentSkill", "lingdingmrfz")
				.set("prompt2", get.prompt2("lingdingmrfz").substring(get.prompt2("lingdingmrfz").indexOf("###", get.prompt2("lingdingmrfz").indexOf("###") + 3) + 3))
				.forResult();
			if (!bool) return;
			player.storage.lingdingmrfz[0] = 0;
			if (player.storage.lingdingmrfz[1] < player.maxHp) player.storage.lingdingmrfz[1]++;
			player.draw(num);
			//@ts-ignore
			player.logSkill("lingdingmrfz");
		},
	},
	yabengmrfz: {
		audio: ["戳一下","行动出发"],
		trigger: { player: "dying" },
		forced: true,
		async content(event, trigger, player) {
			player.draw(Math.min(2, player.storage.lingdingmrfz[0]));
			player.storage.lingdingmrfz = [0, 0];
		},
	},
});

translate({
	char_173_slchan: "崖心",
	lingdingmrfz: "凌顶",
	lingdingmrfz_info: "当你使用或打出牌时，你记录之，然后若你记录的牌数不小于 [ 1 ]，你可以摸 [ 1 ] 张牌，然后你令 [ ] 中的数字+1（不能超过你的体力上限）并清除此技能你记录的牌",
	yabengmrfz: "崖崩",
	yabengmrfz_info: "锁定技，当你进入濒死状态时，你重置【凌顶】并摸X张牌。（X=【凌顶】记录的牌的数量，X至多为2）",
});

characterIntro("char_173_slchan", "崖心，谢拉格出身，现罗德岛干员。攀岩与登山方面的专家，能熟练使用各种攀爬工具。现于罗德岛接受矿石病治疗。");

characterTitle("char_173_slchan","登山者");

// ———— 光荣之路成就 ————
addAchievement({
	id: "naishuaiwangmrfz",
	name: "耐摔王",
	image: "ext:WhichWay/image/gloryroad/naishuaiwang_mrfz.png",
	intro: "<b><i>It's been a long day without you frend~</i></b>",
	hidden: true,
	relation: "char_173_slchan",
	order: 1,
	skill: {
		trigger: { player: "yabengmrfzAfter" },
		filter(event: any, player: any) {
			if (!recording() || !isLocalPlayer(player) || !inIdentityMode()) return false;
			if (player.name !== "char_173_slchan" || isUnlocked("naishuaiwangmrfz")) return false;
			if (event.player !== player) return false;
			return player.countMark("_WhichWayAchSkill_naishuaiwangmrfz") < 3;
		},
		async content(event, trigger, player) {
			player.addMark("_WhichWayAchSkill_naishuaiwangmrfz", 1, false);
			if (player.countMark("_WhichWayAchSkill_naishuaiwangmrfz") >= 3) unlockAchievement("naishuaiwangmrfz");
		},
	},
});

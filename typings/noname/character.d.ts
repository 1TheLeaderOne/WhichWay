import { Character } from "@/library/element";

declare module "@/library/element" {
	interface Character {
		whichWay?: WhichWayCharConfig;
		/** 是否启用混合背景（自动两层背景）；注册阶段补全，官方干员缺省为 true，其余缺省 false */
		mixedBackground?: boolean;
	}
}

import type { TAPIChecker } from "../../../../rgt/types/api/TAPI.js";
import type { IBug, TBugLogType } from "../../data/project/TBugs.js";

export type TAPIBugCreate = Pick<IBug, "name"> &
	Partial<Pick<IBug, "description" | "importance" | "difficulty">>;
export type TAPIBugEdit = Partial<Pick<IBug, "name" | "description" | "importance" | "difficulty">>;
export type TAPIBugAddLog = { type: TBugLogType; description: string };

export interface IAPIBug {
	bug: IBug;
}
export interface IAPIBugs {
	bugs: IBug[];
}

export const TAPIBugCreateChecker: TAPIChecker = {
	name: { type: "string" },
	description: { type: "string", optional: true },
	importance: { type: "number", optional: true },
	difficulty: { type: "number", optional: true },
};

export const TAPIBugEditChecker: TAPIChecker = {
	name: { type: "string", optional: true },
	description: { type: "string", optional: true },
	importance: { type: "number", optional: true },
	difficulty: { type: "number", optional: true },
};

export const TAPIBugAddLogChecker: TAPIChecker = {
	type: { type: "string" },
	description: { type: "string" },
};

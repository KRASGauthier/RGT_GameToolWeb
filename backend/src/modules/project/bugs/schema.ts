import { HydratedDocument, Model, Schema, Types } from "mongoose";
import { IDBData } from "../../../../rgt/types/db/TDBTypes.js";
import { appDB } from "../../../../rgt/middleware/db.js";
import { getDefaultSchema } from "../../../../rgt/util/USchema.js";

export const TBugStatusConsts = ["notTreated", "checked", "found", "fixed", "patched"] as const;
export type TBugStatus = (typeof TBugStatusConsts)[number];

export const TBugLogTypeConsts = [
	"note",
	"checked",
	"found",
	"blocked",
	"fixed",
	"patched",
] as const;
export type TBugLogType = (typeof TBugLogTypeConsts)[number];

export interface IBugLog {
	uid: string;
	type: TBugLogType;
	description: string;
	created: Date | string;
}

export interface IBug {
	uid: string;
	project: string;
	number: number;
	name: string;
	description: string;
	importance: number;
	difficulty: number;
	bestResolve: Date | string;
	status: TBugStatus;
	images: string[];
	logs: IBugLog[];
	created: Date | string;
}

export interface IBugLogDB extends Omit<IBugLog, "uid" | "created"> {
	_id?: Types.ObjectId;
	created: Date;
}

export interface IBugDB
	extends Omit<IBug, "uid" | "project" | "created" | "bestResolve" | "logs">, IDBData {
	project: Types.ObjectId;
	createdAt: Date;
	bestResolve: Date;
	logs: IBugLogDB[];
}

const bugLogSchema = new Schema<IBugLogDB>({
	type: { type: String, enum: TBugLogTypeConsts, required: true },
	description: { type: String, required: true, trim: true },
	created: { type: Date, default: Date.now },
});

const bugSchema = new Schema<IBugDB, Model<IBugDB>>(
	{
		project: { type: Schema.Types.ObjectId, ref: "project", required: true },
		number: { type: Number, required: true, unique: true },
		name: { type: String, required: true, trim: true },
		description: { type: String, default: "", trim: true },
		importance: { type: Number, required: true, min: 1, max: 10, default: 5 },
		difficulty: { type: Number, required: true, min: 1, max: 10, default: 5 },
		status: { type: String, enum: TBugStatusConsts, default: "notTreated" },
		images: { type: [String], default: [] },
		logs: { type: [bugLogSchema], default: [] },
		bestResolve: { type: Date },
		...getDefaultSchema(0),
	},
	{ timestamps: true },
);

bugSchema.pre<IBugDB>("save", function () {
	const importanceWeight = 11 - this.importance; // Higher importance = sooner
	const difficultyWeight = this.difficulty; // Higher difficulty = more time
	const daysToAdd = importanceWeight * 3 + difficultyWeight * 2; // Example formula
	this.bestResolve = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);
});

export function bugGetJSON(bug: HydratedDocument<IBugDB>): IBug {
	return {
		uid: bug._id.toString(),
		project: bug.project.toString(),
		number: bug.number,
		name: bug.name,
		description: bug.description,
		importance: bug.importance,
		difficulty: bug.difficulty,
		bestResolve: bug.bestResolve.toISOString(),
		status: bug.status,
		images: bug.images,
		logs: bug.logs.map((log) => {
			if (!log._id) throw new Error("Bug log is missing its ID");
			return {
				uid: log._id.toString(),
				type: log.type,
				description: log.description,
				created: log.created.toISOString(),
			};
		}),
		created: bug.createdAt.toISOString(),
	};
}

bugSchema.set("toJSON", {
	transform: (doc) => bugGetJSON(doc),
});

export const MBug = appDB.main.model("bug", bugSchema);

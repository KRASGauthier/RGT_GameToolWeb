import type { Request, Response } from "express";
import { MBugCounter } from "./counterSchema.js";
import { bugGetJSON, MBug } from "./schema.js";
import { hasBug, hasProject } from "../../../util/UError.js";
import { checkApi } from "../../../../rgt/util/UApi.js";
import {
	TAPIBugAddLogChecker,
	TAPIBugCreateChecker,
	TAPIBugEditChecker,
	type IAPIBug,
	type IAPIBugs,
	type TAPIBugAddLog,
	type TAPIBugCreate,
	type TAPIBugEdit,
} from "../../../types/api/project/TAPIBugs.js";
import {
	TBugLogTypeConsts,
	type TBugLogType,
	type TBugStatus,
} from "../../../types/data/project/TBugs.js";

//--------------------------------------------------
//                     ACCESS
//--------------------------------------------------
export const bugsGet = async (req: Request, res: Response): Promise<void> => {
	hasProject(req);
	const bugs = await MBug.find({ project: req.project._id }).sort({ number: 1 });
	const response: IAPIBugs = { bugs: bugs.map(bugGetJSON) };
	res.status(200).json(response);
};

//--------------------------------------------------
//                     SINGLE
//--------------------------------------------------
export const bugGet = async (req: Request, res: Response): Promise<void> => {
	hasProject(req);
	hasBug(req);
	const response: IAPIBug = { bug: bugGetJSON(req.bug) };
	res.status(200).json(response);
};

//--------------------------------------------------
//                     CREATE
//--------------------------------------------------
export const bugCreate = async (req: Request, res: Response): Promise<void> => {
	hasProject(req);
	const data = checkApi<TAPIBugCreate>(req.body, TAPIBugCreateChecker);
	const counter = await MBugCounter.findByIdAndUpdate(
		"bug_number",
		{ $inc: { sequence_value: 1 } },
		{ new: true, upsert: true },
	);
	if (!counter) throw { code: 500, message: "Could not allocate bug number" };

	const bug = await MBug.create({
		project: req.project._id,
		number: counter.sequence_value,
		name: data.name,
		description: data.description ?? "",
		importance: data.importance ?? 5,
		difficulty: data.difficulty ?? 5,
		status: "notTreated",
		images: [],
		logs: [],
	});

	const response: IAPIBug = { bug: bugGetJSON(bug) };
	res.status(201).json(response);
};

//--------------------------------------------------
//                     EDIT
//--------------------------------------------------
export const bugEdit = async (req: Request, res: Response): Promise<void> => {
	hasProject(req);
	hasBug(req);

	const edit = checkApi<TAPIBugEdit>(req.body, TAPIBugEditChecker);
	req.bug.set(edit);
	await req.bug.save();

	const response: IAPIBug = { bug: bugGetJSON(req.bug) };
	res.status(200).json(response);
};

//--------------------------------------------------
//                     LOGS
//--------------------------------------------------
export const bugAddLog = async (req: Request, res: Response): Promise<void> => {
	hasProject(req);
	hasBug(req);

	const data = checkApi<TAPIBugAddLog>(req.body, TAPIBugAddLogChecker);
	if (!TBugLogTypeConsts.includes(data.type)) {
		throw { code: 400, message: "Invalid bug log type" };
	}

	req.bug.logs.push({
		type: data.type,
		description: data.description,
		created: new Date(),
	});

	const statusMap: Partial<Record<TBugLogType, TBugStatus>> = {
		checked: "checked",
		found: "found",
		fixed: "fixed",
		patched: "patched",
	};
	const status = statusMap[data.type];
	if (status) req.bug.status = status;

	await req.bug.save();
	const response: IAPIBug = { bug: bugGetJSON(req.bug) };
	res.status(200).json(response);
};

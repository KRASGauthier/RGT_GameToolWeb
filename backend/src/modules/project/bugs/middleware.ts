import type { NextFunction, Request, Response } from "express";
import { hasProject } from "../../../util/UError.js";
import { MBug } from "./schema.js";

export const verifyBug = async (
	req: Request,
	_res: Response,
	next: NextFunction,
): Promise<void> => {
	hasProject(req);
	if (!req.params.bugid) throw { code: 400, message: "Missing bug UID" };

	const bug = await MBug.findOne({
		_id: req.params.bugid,
		project: req.project._id,
	});
	if (!bug) throw { code: 404, message: "Bug not found" };

	req.bug = bug;
	next();
};

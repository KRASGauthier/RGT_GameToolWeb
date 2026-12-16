import { Router } from "express";
import { bugCreate, bugEdit, bugGet, bugsGet, bugAddLog } from "./controller.js";
import { API_BUGS_TARGET, API_BUGS_LOGS } from "../../../consts.js";
import { verifyBug } from "./middleware.js";

const bugRouter = Router();

bugRouter.get("/", bugsGet);
bugRouter.post("/", bugCreate);
bugRouter.get(API_BUGS_TARGET, verifyBug, bugGet);
bugRouter.patch(API_BUGS_TARGET, verifyBug, bugEdit);
bugRouter.post(API_BUGS_TARGET + API_BUGS_LOGS, verifyBug, bugAddLog);
export default bugRouter;

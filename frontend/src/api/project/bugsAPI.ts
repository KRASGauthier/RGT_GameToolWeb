import { generatePath } from "react-router";
import { apiCheckReponse, apiGetData, apiPostData } from "../../../rgt/api/shared";
import type { IAPIData } from "../../../rgt/types/api/TAPI";
import type { IAppNotif } from "../../../rgt/types/TEvents";
import { API_BUGS, API_PROJECT, API_PROJECT_TARGET } from "../../consts";
import type { IAPIBug, IAPIBugs, TAPIBugCreate } from "../../types/api/project/TAPIBugs";
import type { IBug } from "../../types/data/project/TBugs";

const bugPath = (project: string, bug?: string): string =>
	generatePath(API_PROJECT + API_PROJECT_TARGET + API_BUGS + (bug ? "/:bugid" : ""), {
		uid: project,
		bugid: bug,
	});

export const apiBugsGet = async (
	project: string,
	push: (notif: IAppNotif) => void,
): Promise<IBug[] | undefined> => {
	const data: IAPIData<IAPIBugs> = await apiGetData<IAPIBugs>(bugPath(project), "notif");
	if (!apiCheckReponse(data, "bugs", { type: "notif", handler: push })) return;
	return data.data?.bugs;
};

export const apiBugGet = async (
	project: string,
	bug: string,
	push: (notif: IAppNotif) => void,
): Promise<IBug | undefined> => {
	const data: IAPIData<IAPIBug> = await apiGetData<IAPIBug>(bugPath(project, bug), "notif");
	if (!apiCheckReponse(data, "bug", { type: "notif", handler: push })) return;
	return data.data?.bug;
};

export const apiBugCreate = async (
	project: string,
	bug: TAPIBugCreate,
	push: (notif: IAppNotif) => void,
): Promise<IBug | undefined> => {
	const data: IAPIData<IAPIBug> = await apiPostData<TAPIBugCreate, IAPIBug>(
		bugPath(project),
		bug,
		"notif",
	);
	if (!apiCheckReponse(data, "bug", { type: "notif", handler: push })) return;
	return data.data?.bug;
};

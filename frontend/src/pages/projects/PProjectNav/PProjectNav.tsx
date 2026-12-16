import { generatePath, Navigate, useNavigate, useParams } from "react-router";
import {
	HomeRounded,
	FolderRounded,
	ChecklistRounded,
	BugReportRounded,
	RouteRounded,
	SettingsRounded,
	TuneRounded,
	Person as PersonIcon,
	Groups as GroupsIcon,
} from "@mui/icons-material";
import { Stack } from "@mui/material";
import { useMemo } from "react";
import CDrawerMenu from "../../../../rgt/components/navigation/drawers/CDrawerMenu";
import type { TListMenuCompData } from "../../../../rgt/components/data/lists/subs/CListMenuComp";
import type { TListMenuGroupData } from "../../../../rgt/components/data/lists/subs/CListMenuGroup";
import { ROUTE_PROJECT, ROUTE_PROJECT_ID, ROUTE_PROJECT_SECCTION } from "../../../consts";
import CProjectProvider from "../../../context/CProjectContext";
import PProjectSettings from "../PProjectSettings/PProjectSettings";
import PProjectUsers from "../PProjectUsers/PProjectUsers";
import PProjectGroups from "../PProjectGroups/PProjectGroups";
import PProjectBugs from "../PProjectBugs/PProjectBugs";

//--------------------------------------------------
//                     SECTIONS
//--------------------------------------------------
export const EProjectSections = {
	home: "home",
	project: "project",
	todo: "todo",
	bugs: "bugs",
	roadmap: "roadmap",
	settings: "settings",
	options: "options",
	users: "users",
	groups: "groups",
} as const satisfies Record<string, string>;

export const DProjectMenuComp: TListMenuCompData[] = [
	{
		value: EProjectSections.home,
		display: "Home",
		icon: <HomeRounded />,
		color: { normal: "secondary" },
	},
];

export const DProjectMenuGroups: TListMenuGroupData[] = [
	{
		value: EProjectSections.project,
		display: "Project",
		icon: <FolderRounded />,
		color: { normal: "tertiary" },
		comps: [
			{
				value: EProjectSections.todo,
				display: "Todo",
				icon: <ChecklistRounded />,
			},
			{
				value: EProjectSections.bugs,
				display: "Bugs",
				icon: <BugReportRounded />,
			},
			{
				value: EProjectSections.roadmap,
				display: "Roadmap",
				icon: <RouteRounded />,
			},
		],
	},
	{
		value: EProjectSections.settings,
		display: "Settings",
		icon: <SettingsRounded />,
		color: { normal: "grey" },
		comps: [
			{
				value: EProjectSections.options,
				display: "Options",
				icon: <TuneRounded />,
			},
			{
				value: EProjectSections.users,
				display: "Users",
				icon: <PersonIcon />,
			},
			{
				value: EProjectSections.groups,
				display: "Groups",
				icon: <GroupsIcon />,
			},
		],
	},
];

//--------------------------------------------------
//                       NODE
//--------------------------------------------------
export interface PProjectNavProps {}

function PProjectNavSub({}: PProjectNavProps) {
	//====================== DATA ======================
	const { tab, section } = useParams();
	const navigate = useNavigate();

	//====================== FUNCTIONS ======================
	const handleChange = (value: string) => {
		navigate(
			generatePath(ROUTE_PROJECT + ROUTE_PROJECT_ID + ROUTE_PROJECT_SECCTION, {
				tab,
				section: value,
			}),
		);
	};
	const current = useMemo(() => {
		switch (section) {
			case EProjectSections.options:
				return <PProjectSettings />;
			case EProjectSections.users:
				return <PProjectUsers />;
			case EProjectSections.groups:
				return <PProjectGroups />;
			case EProjectSections.bugs:
				return <PProjectBugs />;
		}
	}, [section]);

	if (!section)
		return (
			<Navigate
				to={generatePath(ROUTE_PROJECT + ROUTE_PROJECT_ID + ROUTE_PROJECT_SECCTION, {
					tab,
					section: EProjectSections.home,
				})}
			/>
		);
	return (
		<Stack direction={"row"} sx={{ flex: 1, overflow: "hidden" }}>
			<CDrawerMenu
				saveID="projectMenu"
				onValueChange={handleChange}
				value={section}
				comps={DProjectMenuComp}
				groups={DProjectMenuGroups}
			/>
			{current}
		</Stack>
	);
}

function PProjectNav({ ...other }: PProjectNavProps) {
	return (
		<CProjectProvider>
			<PProjectNavSub {...other} />
		</CProjectProvider>
	);
}

export default PProjectNav;

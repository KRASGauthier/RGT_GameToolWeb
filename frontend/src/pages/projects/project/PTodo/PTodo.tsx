import { Stack } from "@mui/material";
import CFilter, {
	CFILTER_INVERSE_SUFFIX,
	CFILTER_NULL_SUFFIX,
	CFILTER_UNION_SUFFIX,
	type TFilterOut,
} from "../../../../../rgt/components/inputs/filters/CFilter";
import { appTheme } from "../../../../style/theme";
import { useEffect, useState } from "react";
import {
	apiTodoAdd,
	apiTodoDelete,
	apiTodoEdit,
	apiTodoGet,
	apiTodoSetState,
} from "../../../../api/project/todoAPI";
import { useProject } from "../../../../context/CProjectContext";
import { useNotif } from "../../../../../rgt/context/app/CAppNotifContext";
import type { ITodo, TTodoState } from "../../../../types/data/project/TTodo";
import PTodoNode from "./PTodoNode";
import type { TUID } from "../../../../../rgt/types/TShared";
import CDialogConfirm from "../../../../../rgt/components/feedback/dialogs/CDialogConfirm";
import type { ISliderEntry } from "../../../../../rgt/components/inputs/bars/CSlider";

const importanceEntries: ISliderEntry[] = [
	{
		value: 0,
		display: "---",
		color: appTheme.colors.valid[5],
	},
	{
		value: 1,
		display: "-",
		color: appTheme.colors.valid[7],
	},
	{
		value: 2,
		display: "~",
		color: appTheme.colors.warning[6],
	},
	{
		value: 3,
		display: "!",
		color: appTheme.colors.error[7],
	},
	{
		value: 4,
		display: "!!!",
		color: appTheme.colors.error[5],
	},
];

const difficultyEntries: ISliderEntry[] = [
	{
		value: 0,
		display: "Very easy",
		color: appTheme.colors.valid[5],
	},
	{
		value: 1,
		display: "Easy",
		color: appTheme.colors.valid[7],
	},
	{
		value: 2,
		display: "Medium",
		color: appTheme.colors.warning[6],
	},
	{
		value: 3,
		display: "Hard",
		color: appTheme.colors.error[7],
	},
	{
		value: 4,
		display: "Vary hard",
		color: appTheme.colors.error[5],
	},
];

export interface PTodoProps {}

function PTodo({}: PTodoProps) {
	//====================== DATA ======================
	const { project, usersEntries, groupEntries } = useProject();
	const [todos, setTodos] = useState<ITodo[]>([]);
	const [toDelete, setToDelete] = useState<ITodo | undefined>();

	const [filters, setFilters] = useState<TFilterOut>({});

	const { push } = useNotif();

	//====================== EVENTS ======================
	useEffect(() => {
		if (!project) return;
		apiTodoGet(project.uid, setTodos, push);
	}, [project, push]);

	//====================== HANDLERS ======================
	const handleEvent = async (event: string) => {
		if (!project) return;
		switch (event) {
			case "add":
				apiTodoAdd(project.uid, setTodos, push);
		}
	};

	const handleEdit = async (uid: TUID, todo: Partial<ITodo>): Promise<boolean> => {
		if (!project) return false;
		return apiTodoEdit(project.uid, uid, todo, setTodos, push);
	};
	const handleStateChange = async (uid: TUID, state: TTodoState) => {
		if (!project) return false;
		apiTodoSetState(project.uid, uid, state, setTodos, push);
	};

	const handleOnRequestDelete = (todo: ITodo) => {
		if (!project) return;
		if (todo.state != "current") {
			apiTodoDelete(project.uid, todo.uid, setTodos, push);
			setToDelete(undefined);
			return;
		}
		setToDelete(todo);
		return;
	};
	const handleOnDelete = () => {
		if (!toDelete || !project) return;
		apiTodoDelete(project.uid, toDelete.uid, setTodos, push);
		setToDelete(undefined);
	};

	//====================== NODES ======================
	const getList = () => {
		const filtered = todos.filter((todo: ITodo) => {
			//SEARCH
			if (
				filters.search &&
				typeof filters.search == "string" &&
				!todo.name.toLowerCase().includes(filters.search.toLowerCase())
			)
				return false;

			//USERS
			if (Array.isArray(filters.users) && filters.users.length > 0 && todo.users.length > 0) {
				if (!filters["users" + CFILTER_UNION_SUFFIX]) {
					if (!todo.users.some((user) => (filters.users as string[]).includes(user)))
						return false;
				} else {
					if (
						todo.users.filter((user) => (filters.users as string[]).includes(user))
							.length != filters.users.length
					)
						return false;
				}
			}
			if (!filters["users" + CFILTER_NULL_SUFFIX] && todo.users.length == 0) return false;

			//GROUPS
			if (
				Array.isArray(filters.groups) &&
				filters.groups.length > 0 &&
				todo.groups.length > 0
			) {
				if (!filters["groups" + CFILTER_UNION_SUFFIX]) {
					if (!todo.groups.some((user) => (filters.groups as string[]).includes(user)))
						return false;
				} else {
					if (
						todo.groups.filter((user) => (filters.groups as string[]).includes(user))
							.length != filters.groups.length
					)
						return false;
				}
			}
			if (!filters["groups" + CFILTER_NULL_SUFFIX] && todo.groups.length == 0) return false;

			//DATE
			if (
				typeof filters["date"] == "object" &&
				!Array.isArray(filters["date"]) &&
				!(filters["date"] instanceof Date) &&
				filters["date"].start &&
				filters["date"].end &&
				(todo.date.getTime() < filters["date"].start.getTime() ||
					filters["date"].end.getTime() < todo.date.getTime())
			)
				return false;

			//TAGS
			if (Array.isArray(filters.tags) && filters.tags.length > 0 && todo.tags.length > 0) {
				if (!filters["tags" + CFILTER_UNION_SUFFIX]) {
					if (!todo.tags.some((user) => (filters.tags as string[]).includes(user)))
						return false;
				} else {
					if (
						todo.tags.filter((user) => (filters.tags as string[]).includes(user))
							.length != filters.tags.length
					)
						return false;
				}
			}
			if (!filters["tags" + CFILTER_NULL_SUFFIX] && todo.tags.length == 0) return false;

			//IMPORTANCE
			if(Array.isArray(filters.importance) && filters.importance.every(imp => typeof imp == "number") && filters.importance.length >= 2  && (todo.importance < Math.min(...filters.importance) || todo.importance > Math.max(...filters.importance) ))
				return false

			
			//IMPORTANCE
			if(Array.isArray(filters.difficulty) && filters.difficulty.every(imp => typeof imp == "number") && filters.difficulty.length >= 2  && (todo.difficulty < Math.min(...filters.difficulty) || todo.difficulty > Math.max(...filters.difficulty) ))
				return false

			if(!filters.cancelled && todo.state == "canceled")
				return false;

			if(!filters.done && todo.state == "done")
				return false;

			return true;
		}).sort((todo1: ITodo, todo2: ITodo) => {
			if(!filters.sort || typeof filters.sort != "string" || filters.sort == "name")
			{
				if(todo1.name < todo2.name)
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? 1 : -1
				else if(todo1.name > todo2.name)
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? -1 : 1
				return 0
			}
			else if(filters.sort == "date")
			{
				if(todo1.date.getTime() < todo2.date.getTime())
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? 1 : -1
				else if(todo1.date.getTime() > todo2.date.getTime())
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? -1 : 1
				return 0
			}
			else if(filters.sort == "importance" || filters.sort == "difficulty")
			{
				if(todo1[filters.sort] < todo2[filters.sort])
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? 1 : -1
				else if(todo1[filters.sort] > todo2[filters.sort])
					return filters[`sort${CFILTER_INVERSE_SUFFIX}`] ? -1 : 1
				return 0
			}
			return 0
		});

		return filtered.map((todo: ITodo) => {
			return (
				<PTodoNode
					importances={importanceEntries}
					difficulties={difficultyEntries}
					key={todo.uid}
					onStateChange={handleStateChange}
					onEdit={handleEdit}
					onDelete={handleOnRequestDelete}
					todo={todo}
				/>
			);
		});
	};

	return (
		<Stack
			spacing={appTheme.shapes.spacing.medium}
			sx={{ flex: 1, m: appTheme.shapes.spacing.main, overflow: "hidden" }}
		>
			<CFilter
				actions={["add"]}
				onEvent={handleEvent}
				onChange={setFilters}
				resetButton
				entries={[
					{
						type: "date",
						field: "date",
						range: true,
					},
					{
						type: "spacer",
						field: "date_spacer",
						size: "flex"
					},
					{
						type: "selectorIcon",
						field: "users",
						label: "No user",
						selectorEntries: usersEntries,
						union: true,
						null: true,
						default: [[], true, true],
					},
					{
						type: "selectorIcon",
						field: "groups",
						label: "No groups",
						selectorEntries: groupEntries,
						union: true,
						null: true,
						default: [[], true, true],
					},
					{
						type: "selectorTag",
						field: "tags",
						label: "No tags",
						union: true,
						null: true,
						default: [[], true, true],
					},
					{
						type: "spacer",
						field: "range_spacer",
						size: "flex"
					},
					{
						type: "range",
						field: "importance",
						size: "medium",
						min: 0,
						max: 4,
						step: 1,
						rangeEntries: importanceEntries,
						label: "Importance",
					},
					{
						type: "range",
						field: "difficulty",
						size: "medium",
						min: 0,
						max: 4,
						step: 1,
						rangeEntries: difficultyEntries,
						label: "Difficulty",
					},
					{
						type: "text",
						size: "flex",
						icon: "search",
						field: "search",
						row: 2
					},
					{
						default: "date",
						type: "sort",
						field: "sort",
						row: 2,
						selectValues: [
							{
								value: "name",
								display: "Name",
							},
							{
								value: "date",
								display: "Date",
							},
							{
								value: "importance",
								display: "Importance",
							},
							{
								value: "difficulty",
								display: "Difficulty",
							},
						],
						size: "medium",
					},
					{
						type: "toggle",
						field: "cancelled",
						label: "Cancelled",
						row: 2,
					},
					{
						type: "toggle",
						field: "done",
						label: "Done",
						row: 2,
					},
				]}
			/>
			<Stack spacing={"2px"}>{getList()}</Stack>
			<CDialogConfirm
				type={"Todo"}
				name={toDelete?.name}
				open={toDelete ? true : false}
				onYes={handleOnDelete}
				onNo={() => setToDelete(undefined)}
			/>
		</Stack>
	);
}

export default PTodo;

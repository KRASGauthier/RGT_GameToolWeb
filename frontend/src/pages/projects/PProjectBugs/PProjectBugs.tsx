import { Stack } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { generatePath, useNavigate, useParams } from "react-router";
import CCard from "../../../../rgt/components/surfaces/CCard";
import CFilter, {
	CFILTER_INVERSE_SUFFIX,
	type TFilterOut,
} from "../../../../rgt/components/inputs/filters/CFilter";
import CStack from "../../../../rgt/components/layout/CStack";
import CText from "../../../../rgt/components/text/CText";
import CButtonIconText from "../../../../rgt/components/inputs/buttons/CButtonIconText";
import { useNotif } from "../../../../rgt/context/app/CAppNotifContext";
import { DIconLibraryTsx } from "../../../icons/IIconLibrary";
import { useProject } from "../../../context/CProjectContext";
import { apiBugCreate, apiBugGet, apiBugsGet } from "../../../api/project/bugsAPI";
import {
	ROUTE_PROJECT,
	ROUTE_PROJECT_BUG_ID,
	ROUTE_PROJECT_ID,
	ROUTE_PROJECT_SECCTION,
} from "../../../consts";
import type { IBug } from "../../../types/data/project/TBugs";
import { appTheme } from "../../../style/theme";

const priorityColor = (importance: number): string => {
	const value = Math.max(1, Math.min(10, importance));
	const ratio = (value - 1) / 9;
	const green = [78, 169, 84];
	const red = [244, 81, 79];
	const rgb = green.map((channel, index) => Math.round(channel + (red[index] - channel) * ratio));
	return `rgb(${rgb.join(", ")})`;
};

const statusLabel = (status: IBug["status"]): string =>
	({
		notTreated: "Not treated",
		checked: "Checked",
		found: "Found",
		fixed: "Fixed",
		patched: "Patched",
	})[status];

function PProjectBugs() {
	const [filters, setFilters] = useState<TFilterOut>({});
	const [bugResult, setBugResult] = useState<{
		projectUid: string;
		bugs?: IBug[];
		failed: boolean;
	}>();
	const [detailResult, setDetailResult] = useState<{
		projectUid: string;
		bugUid: string;
		bug?: IBug;
		failed: boolean;
	}>();
	const { project } = useProject();
	const { push } = useNotif();
	const { tab, bugId } = useParams();
	const navigate = useNavigate();
	const bugs = useMemo(
		() => (bugResult && bugResult.projectUid === project?.uid ? (bugResult.bugs ?? []) : []),
		[bugResult, project?.uid],
	);
	const loading = !project || !bugResult || bugResult.projectUid !== project.uid;
	const loadFailed = !!bugResult && bugResult.projectUid === project?.uid && bugResult.failed;
	const selectedBug =
		detailResult && detailResult.projectUid === project?.uid && detailResult.bugUid === bugId
			? detailResult.bug
			: undefined;
	const detailFailed =
		!!detailResult &&
		detailResult.projectUid === project?.uid &&
		detailResult.bugUid === bugId &&
		detailResult.failed;

	useEffect(() => {
		if (!project) return;
		let active = true;
		apiBugsGet(project.uid, push).then((result) => {
			if (!active) return;
			setBugResult({
				projectUid: project.uid,
				bugs: result,
				failed: !result,
			});
		});
		return () => {
			active = false;
		};
	}, [project, push]);

	useEffect(() => {
		if (!project || !bugId) return;
		let active = true;
		apiBugGet(project.uid, bugId, push).then((bug) => {
			if (!active) return;
			setDetailResult({
				projectUid: project.uid,
				bugUid: bugId,
				bug,
				failed: !bug,
			});
		});
		return () => {
			active = false;
		};
	}, [bugId, project, push]);

	const sortedBugs = useMemo(() => {
		const search = typeof filters.name === "string" ? filters.name.trim().toLowerCase() : "";
		const sortField = typeof filters.sort === "string" ? filters.sort : "number";
		const inverse = Boolean(filters["sort" + CFILTER_INVERSE_SUFFIX]);
		return bugs
			.filter((bug) => !search || bug.name.toLowerCase().includes(search))
			.slice()
			.sort((left, right) => {
				let comparison: number;
				switch (sortField) {
					case "name":
						comparison = left.name.localeCompare(right.name);
						break;
					case "created":
						comparison =
							new Date(left.created).getTime() - new Date(right.created).getTime();
						break;
					case "bestResolve":
						comparison =
							new Date(left.bestResolve).getTime() -
							new Date(right.bestResolve).getTime();
						break;
					case "importance":
						comparison = left.importance - right.importance;
						break;
					case "difficulty":
						comparison = left.difficulty - right.difficulty;
						break;
					case "status":
						comparison = left.status.localeCompare(right.status);
						break;
					default:
						comparison = left.number - right.number;
				}
				return inverse ? -comparison : comparison;
			});
	}, [bugs, filters]);

	const openBug = (uid: string): void => {
		navigate(
			generatePath(
				ROUTE_PROJECT + ROUTE_PROJECT_ID + ROUTE_PROJECT_SECCTION + ROUTE_PROJECT_BUG_ID,
				{ tab, section: "bugs", bugId: uid },
			),
		);
	};

	const handleAdd = async (): Promise<void> => {
		if (!project) return;
		const bug = await apiBugCreate(project.uid, { name: "New bug" }, push);
		if (!bug) return;
		setBugResult((current) => ({
			projectUid: project.uid,
			bugs: [...(current?.projectUid === project.uid ? (current.bugs ?? []) : []), bug],
			failed: false,
		}));
		openBug(bug.uid);
	};

	const navigateToList = (): void => {
		navigate(
			generatePath(ROUTE_PROJECT + ROUTE_PROJECT_ID + ROUTE_PROJECT_SECCTION, {
				tab,
				section: "bugs",
			}),
		);
	};

	if (bugId) {
		return (
			<Stack sx={{ flex: 1, m: appTheme.shapes.spacing.main, overflow: "auto" }}>
				<CButtonIconText onClick={navigateToList} sx={{ alignSelf: "flex-start" }}>
					Back to bugs
				</CButtonIconText>
				<CStack
					styling="deep"
					direction="column"
					spacing={appTheme.shapes.spacing.small}
					sx={{
						flex: 1,
						p: appTheme.shapes.spacing.medium,
						mt: appTheme.shapes.spacing.small,
					}}
				>
					{selectedBug ? (
						<>
							<CText size="lg" weight={7}>
								Bug #{selectedBug.number}: {selectedBug.name}
							</CText>
							<CText>UID: {selectedBug.uid}</CText>
							<CText>Status: {statusLabel(selectedBug.status)}</CText>
							<CText>Created: {new Date(selectedBug.created).toLocaleString()}</CText>
							<CText>{selectedBug.description || "No description yet."}</CText>
						</>
					) : detailFailed ? (
						<CText>Could not load this bug.</CText>
					) : (
						<CText>Loading bug...</CText>
					)}
				</CStack>
			</Stack>
		);
	}

	return (
		<Stack sx={{ flex: 1, m: appTheme.shapes.spacing.main, overflow: "hidden" }}>
			<CFilter
				library={DIconLibraryTsx}
				actions={["add"]}
				entries={[
					{
						type: "text",
						field: "name",
						icon: "search",
						placeHolder: "Search bugs",
						size: "flex",
					},
					{
						type: "sort",
						field: "sort",
						selectValues: [
							{ value: "number", display: "Bug number" },
							{ value: "name", display: "Name" },
							{ value: "created", display: "Creation date" },
							{ value: "bestResolve", display: "Best resolve" },
							{ value: "importance", display: "Importance" },
							{ value: "difficulty", display: "Difficulty" },
							{ value: "status", display: "Status" },
						],
						size: "long",
					},
				]}
				onChange={setFilters}
				onEvent={(event) => {
					if (event === "add") void handleAdd();
				}}
			/>
			<CStack
				styling="deep"
				spacing={appTheme.shapes.spacing.tiny}
				sx={{
					flex: 1,
					p: appTheme.shapes.spacing.tiny,
					mt: appTheme.shapes.spacing.small,
					overflow: "auto",
				}}
				direction="column"
			>
				{loading ? (
					<CText>Loading bugs...</CText>
				) : loadFailed ? (
					<CText>Could not load bugs. Check the backend connection and try again.</CText>
				) : sortedBugs.length ? (
					sortedBugs.map((bug) => (
						<CCard
							key={bug.uid}
							onClick={() => openBug(bug.uid)}
							sx={{
								cursor: "pointer",
								borderLeft: `5px solid ${
									bug.status === "patched"
										? appTheme.colors.greys[5]
										: priorityColor(bug.importance)
								}`,
							}}
						>
							<Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
								<CText weight={7}>Bug #{bug.number}</CText>
								<CText sx={{ flex: 1 }}>{bug.name}</CText>
								<CText>{statusLabel(bug.status)}</CText>
								<CText>Importance {bug.importance}/10</CText>
							</Stack>
						</CCard>
					))
				) : (
					<CText>
						{bugs.length
							? "No bugs match your search."
							: "No bugs yet. Use Add to create one."}
					</CText>
				)}
			</CStack>
		</Stack>
	);
}

export default PProjectBugs;

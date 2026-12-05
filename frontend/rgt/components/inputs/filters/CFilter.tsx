import { Box, Stack } from "@mui/material";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import CPaper, { type CPaperProps } from "../../surfaces/CPaper";
import CButtonIconText from "../buttons/CButtonIconText";
import CButtonIcon from "../buttons/CButtonIcon";
import CButtonText from "../buttons/CButtonText";
import CSplitterRow from "../../splitters/CSplitterRow";
import { appTheme } from "../../../../src/style/theme";
import CTextFieldOutlined from "../text/CTextFieldOutlined";
import {
	CFilterEntryStyle,
	CFilterStyle,
	type IFilterStyle,
} from "../../../style/components/inputs/CFilterStyle";
import { sxMerger } from "../../../util/UStyles";
import CSelectOutlined, { type ISelectOutlinedValues } from "../select/CSelectOutlined";
import { DIconLibraryTsx } from "../../../../src/icons/IIconLibrary";
import type { TIconLibrary } from "../../../../src/types/icons/TIconLibrary";
import CSelectorButtonIcon from "../selectors/CSelectorButtonIcon";
import type { ISelectorEntry } from "../popover/CSelector";
import CDateButton from "../buttons/popovers/CDateButton";
import type { TDate } from "../../../types/components/inputs/CDateSelector";
import CTagButton from "../buttons/popovers/CTagButton";
import CSlider, { type ISliderEntry } from "../bars/CSlider";
import CText from "../../text/CText";

//--------------------------------------------------
//                     CONST
//--------------------------------------------------
export const CFILTER_INVERSE_SUFFIX = "_inverse";
export const CFILTER_UNION_SUFFIX = "_itersection";
export const CFILTER_NULL_SUFFIX = "_null";

//--------------------------------------------------
//                     TYPES
//--------------------------------------------------
export interface IFilterAction {
	name: string;
	icon?: TIconLibrary;
	display?: string;
	row?: number;
}

export type TFilterEntryType =
	"spacer" | "text" | "sort" | "toggle" | "selectorIcon" | "selectorTag" | "date" | "range";
export type TFilterEntrySize = "dafault" | "flex" | "small" | "medium" | "long" | "xlong";
export type TFilterAllowdTypes = string | boolean | string[] | TDate | number[] | number;
export type TFilterOut = Record<string, TFilterAllowdTypes>;
export interface IFilterEntry {
	type: TFilterEntryType;
	selectValues?: ISelectOutlinedValues[];
	field: string;
	label?: string;
	placeHolder?: string;
	icon?: TIconLibrary;
	size?: TFilterEntrySize;
	default?: TFilterAllowdTypes | TFilterAllowdTypes[]; //Array is for when there is suffixes
	row?: number;

	//Selector
	selectorEntries?: ISelectorEntry[];
	union?: boolean;
	null?: boolean;

	//Range
	min?: number;
	max?: number;
	step?: number;
	rangeEntries?: ISliderEntry[];

	//Date
	range?: boolean;
}

//--------------------------------------------------
//                   LIBRARY
//--------------------------------------------------
const actionsLibrary: Record<string, IFilterAction> = {
	add: {
		name: "add",
		icon: "add",
		display: "Add",
	},
};

//--------------------------------------------------
//                     NODE
//--------------------------------------------------
export interface CFilterProps extends Omit<CPaperProps, "onChange"> {
	actions?: (IFilterAction | string)[];
	entries?: IFilterEntry[];
	resetButton?: boolean;

	onEvent?: (event: string) => void;
	onChange?: (filter: TFilterOut) => void;
}

function CFilter({ actions, entries, resetButton, onChange, onEvent, sx, ...other }: CFilterProps) {
	//====================== HELPERS ======================
	const getDefault = (
		def: TFilterAllowdTypes | TFilterAllowdTypes[] | undefined,
		index: number = 0,
	): TFilterAllowdTypes | undefined => {
		if (def == undefined) return;
		if (Array.isArray(def)) {
			if (def.length <= index) return;
			return def[index];
		}
		if (index == 0) return def;
		return undefined;
	};
	const getDefaults = () => {
		if (!entries) return {};
		const out: TFilterOut = {};
		for (const entry of entries) {
			if (entry.type == "sort") {
				const inverse = getDefault(entry.default, 1);
				if (inverse != undefined) out[entry.field + CFILTER_INVERSE_SUFFIX] = inverse;
			} else if (entry.type == "selectorIcon" || entry.type == "selectorTag") {
				const union = getDefault(entry.default, 1);
				if (union != undefined) out[entry.field + CFILTER_UNION_SUFFIX] = union;
				const empty = getDefault(entry.default, 2);
				if (empty != undefined) out[entry.field + CFILTER_NULL_SUFFIX] = empty;
			}

			const def = getDefault(entry.default);
			if (def != undefined) out[entry.field] = def;
		}
		return out;
	}

	//====================== DATA ======================
	const [filter, setFilter] = useState<TFilterOut>(getDefaults);
	const style: IFilterStyle = useMemo(() => {
		return CFilterStyle({});
	}, []);

	//====================== HANDLERS ======================]
	useEffect(() => {
		onChange?.(filter);
	}, [filter, onChange]);

	//====================== NODES ======================
	const getEvent = (action: IFilterAction): ReactNode => {
		const click = () => {
			onEvent?.(action.name);
		};

		if (action.icon && action.display)
			return (
				<CButtonIconText
					onClick={click}
					key={action.name}
					startIcon={DIconLibraryTsx[action.icon]}
				>
					{action.display}
				</CButtonIconText>
			);
		if (action.icon)
			return (
				<CButtonIcon
					onClick={click}
					key={action.name}
					icon={DIconLibraryTsx[action.icon]}
				/>
			);
		return (
			<CButtonText onClick={click} key={action.name}>
				{action.display ?? action.name}
			</CButtonText>
		);
	};
	const getEvents = (): ReactNode => {
		if (actions == undefined || actions.length == 0) return;
		const maxRow = Math.max(
			...actions.map((action: IFilterAction | string) => (typeof action == "string" || !action.row || action.row < 1 ? 1 : action.row)),
		);
		return Array.from({ length: maxRow }, (_, row: number) => {
			return (
				<Stack spacing={appTheme.shapes.spacing.medium} direction={"row"}>
					{actions?.map((action: IFilterAction | string | undefined) => {
						if (!action) return;
						if ((typeof action == "string" || !action.row || action.row < 1 ? 1 : action.row) != row + 1) return;
						if (typeof action == "string") action = actionsLibrary[action] as IFilterAction;
						return getEvent(action);
					})}
				</Stack>
			);
		});
	}

	//--------------------- Entries ---------------------
	const getUnionEmpty = (entry: IFilterEntry): ReactNode => {
		return (
			<>
				{entry.union && (
					<CButtonText
						onClick={() => {
							setFilter((prev) => {
								return {
									...prev,
									[entry.field + CFILTER_UNION_SUFFIX]: filter[
										entry.field + CFILTER_UNION_SUFFIX
									]
										? false
										: true,
								};
							});
						}}
						textProps={{ size: "md", weight: 9 }}
						padding={"3px 12px"}
						sx={{ alignSelf: "center", minWidth: 0 }}
					>
						{filter[entry.field + CFILTER_UNION_SUFFIX] ? "∩" : "∪"}
					</CButtonText>
				)}
				{entry.null && (
					<CButtonText
						styling="grey-dark"
						checkedStyling="light"
						onClick={() => {
							setFilter((prev) => {
								return {
									...prev,
									[entry.field + CFILTER_NULL_SUFFIX]: filter[
										entry.field + CFILTER_NULL_SUFFIX
									]
										? false
										: true,
								};
							});
						}}
						checked={filter[entry.field + CFILTER_NULL_SUFFIX] ? true : false}
						padding={"5px 12px"}
						sx={{ alignSelf: "center", textTransform: "none" }}
					>
						Empty
					</CButtonText>
				)}
			</>
		);
	};
	const getEntry = (entry: IFilterEntry): ReactNode => {
		if (entry.type == "sort") {
			if (!entry.selectValues) return;
			return (
				<Stack  direction={"row"} key={entry.field} sx={{ alignItems: "Center" }}>
					<CSelectOutlined
						sx={CFilterEntryStyle({ size: entry.size }).main}
						value={filter[entry.field] ? filter[entry.field] : entry.selectValues[0].value}
						selection={entry.selectValues}
						onChange={(e) => {
							setFilter((prev) => {
								return {
									...prev,
									[entry.field]: e.target.value as string,
								};
							});
						}}
					/>
					<CButtonIcon
						size="lg"
						onClick={() => {
							setFilter((prev) => {
								return {
									...prev,
									[entry.field + CFILTER_INVERSE_SUFFIX]:
										!prev[entry.field + CFILTER_INVERSE_SUFFIX],
								};
							});
						}}
						icon={
							DIconLibraryTsx[
								(filter[entry.field + CFILTER_INVERSE_SUFFIX]
									? "upArrow"
									: "downArrow") as TIconLibrary
							]
						}
					/>
				</Stack>
			);
		} else if (entry.type == "toggle") {
			return (
				<CButtonText key={entry.field} 
					sx={{ alignSelf: "center", textTransform: "none" }}
					borderRadius={appTheme.shapes.radius.small}
					onClick={() => {
						setFilter((prev) => {
							return {
								...prev,
								[entry.field]: filter[entry.field] ? false : true,
							};
						});
					}}
					checkedStyling="light"
					styling="grey-dark"
					checked={filter[entry.field] ? true : false}
				>
					{entry.label ?? entry.field}
				</CButtonText>
			);
		} else if (entry.type == "selectorIcon") {
			if (entry.selectorEntries == undefined) return;
			let values = filter[entry.field];
			if (!Array.isArray(values)) values = [];
			if (Array.isArray(values) && !values.every((value) => typeof value == "string"))
				return;
			return (
				<Stack key={entry.field}  spacing={"4px"} direction={"row"}>
					<CSelectorButtonIcon
						values={values}
						entries={entry.selectorEntries}
						emptyText={entry.label}
						onSelected={(value) => {
							setFilter((prev) => {
								let prevArr = prev[entry.field];
								if (!Array.isArray(prevArr)) prevArr = [];			
								if (Array.isArray(prevArr) && !prevArr.every((value) => typeof value == "string"))
									return prev;
								prevArr = [...prevArr, value];
								return {
									...prev,
									[entry.field]: prevArr,
								};
							});
						}}
						onUnselected={(value) => {
							setFilter((prev) => {
								let prevArr = prev[entry.field];
								if (!Array.isArray(prevArr)) prevArr = [];	
								if (Array.isArray(prevArr) && !prevArr.every((value) => typeof value == "string"))
									return prev;
								prevArr = prevArr.filter((valueCheck) => valueCheck != value);
								return {
									...prev,
									[entry.field]: prevArr,
								};
							});
						}}
					/>
					{getUnionEmpty(entry)}
				</Stack>
			);
		} else if (entry.type == "selectorTag") {
			let values = filter[entry.field];
			if (!Array.isArray(values)) values = [];
			if (Array.isArray(values) && !values.every((value) => typeof value == "string"))
				return;
			return (
				<Stack  key={entry.field}  spacing={"4px"} direction={"row"}>
					<CTagButton
						values={values}
						emptyText={entry.label}
						onChange={(value) => {
							setFilter((prev) => {
								return {
									...prev,
									[entry.field]: value,
								};
							});
						}}
					/>
					{getUnionEmpty(entry)}
				</Stack>
			);
		} else if (entry.type == "date") {
			let current = filter[entry.field];
			if (
				current != undefined &&
				!(
					current instanceof Date ||
					(typeof current == "object" &&
						!Array.isArray(current) &&
						current.start instanceof Date &&
						current.end instanceof Date)
				)
			)
				return;
			if (!current)
				current = entry.range
					? {
							start: new Date(
								new Date().getFullYear() - 1,
								new Date().getMonth(),
								new Date().getDate(),
								0,
								0,
								0,
								0,
							),
							end: new Date(
								new Date().getFullYear() + 1,
								new Date().getMonth(),
								new Date().getDate(),
								0,
								0,
								0,
								0,
							),
						}
					: new Date();
			return (
				<CDateButton key={entry.field} 
					onChange={(date: TDate) =>
						setFilter((prev) => {
							return {
								...prev,
								[entry.field]: date,
							};
						})
					}
					value={current}
				/>
			);
		} else if (entry.type == "range") {
			const current = filter[entry.field] ?? [entry.min ?? 0, entry.max ?? 100];
			if (!Array.isArray(current) || !current.every((value) => typeof value == "number"))
				return;
			return (
				<Stack key={entry.field} direction={"column"}>
					{entry.label && <CText weight={6} size="xs">{entry.label}</CText>}
					<CSlider
						min={entry.min ?? 0}
						max={entry.max ?? 100}
						step={entry.step}
						value={current}
						sx={CFilterEntryStyle({ size: entry.size }).main}
						onChange={(_, numbers) => {
							if (!Array.isArray(numbers)) numbers = [entry.min ?? 0, numbers];
							setFilter((prev) => {
								return {
									...prev,
									[entry.field]: numbers,
								};
							});
						}}
						entries={entry.rangeEntries}
						displayText
						colorAware
						size="small"
					/>
				</Stack>
			);
		} else if (entry.type == "spacer") {
			return <Box key={entry.field} sx={CFilterEntryStyle({ size: entry.size }).main}></Box>
		}
		return (
			<CTextFieldOutlined
				key={entry.field}
				startIcon={entry.icon ? DIconLibraryTsx[entry.icon] : undefined}
				label={entry.label}
				placeholder={entry.placeHolder}
				sx={CFilterEntryStyle({ size: entry.size }).main}
				value={filter[entry.field] ?? ""}
				onChange={(e) => {
					setFilter((prev) => {
						return {
							...prev,
							[entry.field]: e.target.value,
						};
					});
				}}
			/>
		);
	};

	const getEntries = (): ReactNode => {
		if (entries == undefined || entries.length == 0) return;
		const maxRow = Math.max(
			...entries.map((entry: IFilterEntry) => (!entry.row || entry.row < 1 ? 1 : entry.row)),
		);
		return Array.from({ length: maxRow }, (_, row: number) => {
			return (
				<Stack spacing={appTheme.shapes.spacing.medium} direction={"row"}>
					{entries?.map((entry: IFilterEntry) => {
						if ((!entry.row || entry.row < 1 ? 1 : entry.row) != row + 1) return;
						return getEntry(entry);
					})}
				</Stack>
			);
		});
	};

	return (
		<CPaper sx={sxMerger(style.main, sx ? sx : {})} {...other}>
			<Stack spacing={appTheme.shapes.spacing.medium} direction={"row"}>
				<Stack
					direction={"column"}
					spacing={appTheme.shapes.spacing.small}
				>
					{getEvents()}
				</Stack>
				{actions && actions.length > 0 && (
					<CSplitterRow sx={{ mx: "10px" }} color={appTheme.colors.primary[2]} />
				)}
				<Stack
					direction={"column"}
					spacing={appTheme.shapes.spacing.small}
					sx={{ flex: 1 }}
				>
					{getEntries()}
				</Stack>
				{resetButton && (
					<CSplitterRow sx={{ mx: "10px" }} color={appTheme.colors.primary[2]} />
				)}
				{resetButton && (
					<CButtonIcon
						onClick={() => setFilter(getDefaults())}
						size="lg"
						sx={{ alignSelf: "center" }}
						icon={DIconLibraryTsx["reset"]}
					/>
				)}
			</Stack>
		</CPaper>
	);
}

export default CFilter;

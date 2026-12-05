import { Slider, type SliderProps } from "@mui/material";
import type { GCompProps } from "../../shared/ccommon";
import {
	CSliderStyle,
	type ISliderStyle,
	type TSliderStylingTypes,
	type TSlideSize,
} from "../../../style/components/inputs/CSliderStyle";
import { sxMerger } from "../../../util/UStyles";

export interface ISliderEntry {
	value: number;
	display?: string;
	color?: string;
}

export interface CSliderProps extends SliderProps, GCompProps {
	entries?: ISliderEntry[];

	displayText?: boolean;

	styling?: TSliderStylingTypes;
	size?: TSlideSize;
	colorAware?: boolean;
}

function CSlider({ entries, displayText, min, max, value, styling, size, colorAware, sx, ...other }: CSliderProps) {
	//====================== DATA ======================

	const minCurrent =
		min ??
		entries?.reduce((last, current) => (current.value < last.value ? current : last)).value ??
		0;
	const maxCurrent =
		max ??
		entries?.reduce((last, current) => (current.value > last.value ? current : last)).value ??
		100;

	const getText = (value: number): string => {
		if (!entries) return value.toString();
		const entry = entries.find((entry) => entry.value == value);
		if (!entry) return "Unknown";
		return entry.display ?? entry.value.toString();
	};

	const style: ISliderStyle = CSliderStyle({ entries, styling, size, colorAware, value: value ?? minCurrent });

	return (
		<Slider
			value={value}
			valueLabelDisplay={displayText ? "auto" : undefined}
			valueLabelFormat={displayText ? getText : undefined}
			min={minCurrent}
			max={maxCurrent}
			sx={sxMerger(style.main, sx ?? {})}
			{...other}
		/>
	);
}

export default CSlider;

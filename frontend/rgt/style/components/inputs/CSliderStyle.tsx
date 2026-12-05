import type { SxProps, Theme } from "@mui/material";
import { appTheme } from "../../../../src/style/theme";
import { colorGetBackground, sizeToString } from "../../../util/UStyles";
import type { ISliderEntry } from "../../../components/inputs/bars/CSlider";

//--------------------------------------------------
//                      TYPES
//--------------------------------------------------
export type TSlideSize = "small" | "medium"
const getSizeIndex = (size: TSlideSize): number => {
	return size == "small" ? 0 : 1
}

//--------------------------------------------------
//                     STYLING
//--------------------------------------------------
interface ISliderStyling {
	color: string;
	thumbColor: string;
	thumbShadow: string;
	thumbShadowActive: string;
}

const stylingContent = {
	"grey-light": {
		color: appTheme.colors.greys[7],
		thumbColor: appTheme.colors.greys[8],
		thumbShadow:
			appTheme.colors.greys[9] +
			Number(Math.trunc(0.15 * 255))
				.toString(16)
				.padStart(2, "0"),
		thumbShadowActive:
			appTheme.colors.greys[9] +
			Number(Math.trunc(0.05 * 255))
				.toString(16)
				.padStart(2, "0"),
	},
} as const satisfies Record<string, ISliderStyling>;
export type TSliderStylingTypes = keyof typeof stylingContent;

const paddingDefault = [6, 13]
const barThickness = [3, 5]
const thumbSizes = [10, 20]

//--------------------------------------------------
//                       SX
//--------------------------------------------------
export interface ISliderStyle {
	main: SxProps<Theme>;
}

export interface CSliderStyleProps {
	entries?: ISliderEntry[];
	
	styling?: TSliderStylingTypes;
	size?: TSlideSize;
	colorAware?: boolean;
	
	value: number | number[];
}

export const CSliderStyle = ({ entries, styling = "grey-light", size = "medium", colorAware, value}: CSliderStyleProps): ISliderStyle => {
	const current: ISliderStyling = stylingContent[styling];

	const thumbColors = [current.thumbColor, current.thumbColor]
	let barColor = current.color
	if( entries && colorAware) {
		const getThumbColor = (index: number): string => {
			const found = entries?.find((entry) => {
				return entry.value == (Array.isArray(value) ? value[index] : value)
			})
			return found?.color ?? current.thumbColor
		}
		thumbColors[0] = getThumbColor(0)
		thumbColors[1] = getThumbColor(1)

		barColor = colorGetBackground(entries.filter((entry) => {
			if(Array.isArray(value) &&  entry.value < Math.min(...value))
				return false;
			if(entry.value > (Array.isArray(value) ? Math.max(...value) : value))
				return false;
			return true;
		}).sort((entry1, entry2) => {
			if(entry1.value > entry2.value)
				return 1
			if(entry1.value < entry2.value)
				return -1
			return 0
		}).map(entry => entry.color ?? current.color), {angle: 90})

	}




	return {
		main: {
			minWidth: "150px",
			color: current.color,

			height: sizeToString(barThickness[getSizeIndex(size)]),
			padding: sizeToString(paddingDefault[getSizeIndex(size)]) + " 0",

			"& .MuiSlider-thumb": {
				width: sizeToString(thumbSizes[getSizeIndex(size)]),
				height: sizeToString(thumbSizes[getSizeIndex(size)])
			},
			"& .MuiSlider-thumb[data-index=\"0\"]": {
				color: thumbColors[0]
			},
			"& .MuiSlider-thumb[data-index=\"1\"]": {
				color: thumbColors[1]
			},
			"&:hover .MuiSlider-thumb": {
				boxShadow: "0px 0px 0px 8px " + current.thumbShadow,
			},
			"&:hover .MuiSlider-thumb.Mui-active": {
				boxShadow: "0px 0px 0px 14px " + current.thumbShadowActive,
			},

			"& .MuiSlider-track": {
				border: "none",
				background: colorAware ? barColor : undefined
			}
		},
	};
};

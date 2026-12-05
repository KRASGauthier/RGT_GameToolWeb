import { useMemo, useState } from "react";
import CButtonText, { type CButtonTextProps } from "../CButtonText";
import CSliderSelector from "../../popover/CSliderSelector";
import {
	CSliderButtonStyle,
	type ISliderButtonStyle,
} from "../../../../style/components/inputs/buttons/popover/CSliderButtonStyle";
import { appTheme } from "../../../../../src/style/theme";
import { sxMerger } from "../../../../util/UStyles";
import type { ISliderEntry } from "../../bars/CSlider";

export interface CSliderButtonProps extends Omit<
	CButtonTextProps,
	"onClick" | "icon" | "onChange"
> {
	value: number;
	entries: ISliderEntry[];

	onChange?: (value: number) => void;
}

function CSliderButton({ entries, value, onChange, sx, ...other }: CSliderButtonProps) {
	const style: ISliderButtonStyle = useMemo(() => {
		return CSliderButtonStyle({
			color:
				entries.find((entry) => {
					return entry.value == value;
				})?.color ?? appTheme.colors.primary[5],
		});
	}, [entries, value]);
	const [buttonRef, setButtonRef] = useState<HTMLButtonElement | null>(null);

	const current = entries.find((entry) => {
		return entry.value == value;
	});

	return (
		<>
			<CSliderSelector
				anchorEl={buttonRef}
				anchorOrigin={{
					vertical: -4,
					horizontal: "center",
				}}
				transformOrigin={{
					vertical: "bottom",
					horizontal: "center",
				}}
				open={buttonRef != null}
				onClose={() => {
					setButtonRef(null);
				}}
				sliderProps={{
					entries,
					step: 1,
				}}
				onChange={onChange}
				value={value}
			/>
			<CButtonText
				sx={sxMerger(style.main, sx ?? {})}
				onClick={(e) => setButtonRef(e.currentTarget)}
				{...other}
			>
				{current?.display ?? "None"}
			</CButtonText>
		</>
	);
}

export default CSliderButton;

import { useState } from "react";
import CDateSelector from "../../popover/CDateSelector";
import type { CButtonIconTextProps } from "../CButtonIconText";
import CButtonIconText from "../CButtonIconText";
import type { TDate } from "../../../../types/components/inputs/CDateSelector";

export interface CDateButtonProps extends Omit<CButtonIconTextProps, "value" | "onChange"> {
	value: TDate;
	customText?: string;
	onChange?: (date: TDate) => void;
}

function CDateButton({ value, customText, onChange, ...other }: CDateButtonProps) {
	const [buttonRef, setButtonRef] = useState<HTMLButtonElement | null>(null);

	//====================== NAME ======================
	const getText = () => {
		if (value instanceof Date) return value.toLocaleDateString();
		else return `${value.start.toLocaleDateString()} - ${value.end.toLocaleDateString()}`;
	};

	return (
		<>
			<CDateSelector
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

				value={value}
				onChange={(date: TDate) => {
					if (date instanceof Date) setButtonRef(null);
					onChange?.(date);
				}}
			/>
			<CButtonIconText {...other} onClick={(e) => setButtonRef(e.currentTarget)}>
				{customText ?? getText()}
			</CButtonIconText>
		</>
	);
}

export default CDateButton;

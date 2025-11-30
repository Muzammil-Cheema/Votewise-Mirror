import { Card } from "@components/Card";

interface RegistrationPartyBreakdownChoroplethProps {
	className?: string;
	state: string;
}

// GUI-17. Display voter registration data
export const RegistrationPartyBreakdownChoropleth = ({
	className = "",
	state,
}: RegistrationPartyBreakdownChoroplethProps) => {
	return (
		<Card className={className}>
			RegistrationPartyBreakdownChoropleth Component for {state}
		</Card>
	);
};

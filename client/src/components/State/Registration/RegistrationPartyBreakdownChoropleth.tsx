import { Card } from "@components/Card";

interface RegistrationPartyBreakdownChoroplethProps {
	className?: string;
	state: string;
}

// GUI-17. Display voter registration data
export const RegistrationPartyBreakdownChoropleth = ({
	className = "",
	state,
}: RegistrationPartyBreakdownChoroplethProps) => (
	<Card className={className}>
		RegistrationPartyBreakdownChoropleth Component for {state}.<br />
		<a href="https://piazza.com/class/mf4of85rkf0573/post/63">
			waiting for piazza
		</a>
	</Card>
);

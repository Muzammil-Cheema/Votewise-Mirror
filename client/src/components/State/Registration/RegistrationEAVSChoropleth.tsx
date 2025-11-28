import { Card } from "@components/Card";

interface RegistrationEAVSChoroplethProps {
	className?: string;
	state: string;
}

// GUI-17. Display voter registration data
export const RegistrationEAVSChoropleth = ({
	className = "",
	state,
}: RegistrationEAVSChoroplethProps) => {
	return (
		<Card className={className}>
			RegistrationEAVSChoropleth Component for {state}
		</Card>
	);
};

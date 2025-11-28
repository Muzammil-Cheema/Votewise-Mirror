import { reduceIgnoringNulls } from "@utils";
import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useGetProvisionalBallots } from "../../../../api/votewise/state-controller/state-controller";
import Card from "../../../Card";
import DataGuard from "../../../DataGuard";

interface ProvisionalBallotChartField {
	label: string;
	description: string | null;
	value: number | null;
}

interface ProvisionalBallotChartProps {
	className?: string;
	state: string;
}

// Use case: GUI-3. Provisional ballot bar chart (required)
const ProvisionalBallotChart = ({
	className = "",
	state,
}: ProvisionalBallotChartProps) => {
	const { data, isLoading, error } = useGetProvisionalBallots(state);

	const fields: ProvisionalBallotChartField[] = [
		{
			label: "Voter Not on List",
			description:
				"Total number of provisional ballots that were cast because a voter did not appear on the list of eligible voters in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterNotOnList ?? 0),
				0,
			),
		},
		{
			label: "Voter Lacked ID",
			description:
				"Total number of provisional ballots that were cast because a voter did not have proper identification (as defined by state law) in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterLackedId ?? 0),
				0,
			),
		},
		{
			label: "Election Official Challenged Eligibility",
			description:
				"Total number of provisional ballots that were cast because an election official asserted that the voter was not eligible to vote in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.electionOfficialChallengedEligibility ?? 0),
				0,
			),
		},
		{
			label: "Another Person Challenged Eligibility",
			description:
				"Total number of provisional ballots that were cast because another person (not an election official) challenged the voter's qualifications and poll workers were not able to resolve the challenge in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.anotherPersonChallengedEligibility ?? 0),
				0,
			),
		},
		{
			label: "Voter Not Resident",
			description:
				"Total number of provisional ballots that were cast because a voter was not a resident of the precinct in which they were attempting to vote in person in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterNotResident ?? 0),
				0,
			),
		},
		{
			label: "Voter Registration Not Updated",
			description:
				"Total number of provisional ballots that were cast because a voter's registration was not updated with their current name or address in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterRegistrationNotUpdated ?? 0),
				0,
			),
		},
		{
			label: "Voter Did Not Surrender Mail Ballot",
			description:
				"Total number of provisional ballots that were cast because a voter was issued a mail ballot but did not surrender the ballot to poll workers when they came to vote in person in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterDidNotSurrenderMailBallot ?? 0),
				0,
			),
		},
		{
			label: "Judge Extended Voting Hours",
			description:
				"Total number of provisional ballots that were cast because a federal or state judge extended the polling place hours for the election in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.judgeExtendedVotingHours ?? 0),
				0,
			),
		},
		{
			label: "Voter Used SDR",
			description:
				"Total number of provisional ballots that were cast because a voter used same-day registration (SDR) to register and vote in the general election.",
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.voterUsedSdr ?? 0),
				0,
			),
		},
		{
			label: "Other",
			description: null,
			value: reduceIgnoringNulls(
				data,
				(acc, curr) => acc + (curr.other ?? 0),
				0,
			),
		},
	].filter((field) => field.value !== null);

	const [hoveredField, setHoveredField] =
		useState<ProvisionalBallotChartField | null>(null);

	return (
		<Card
			className={className}
			feature={
				<DataGuard
					isLoading={isLoading}
					error={error}
					dataLength={data?.length}
				>
					<Bar
						data={{
							labels: fields.map((field) => field.label),
							datasets: [
								{
									label: "Provisional Ballots",
									data: fields.map((field) => field.value),
									backgroundColor: "rgba(150, 150, 150, 0.7)",
								},
							],
						}}
						options={{
							responsive: true,
							maintainAspectRatio: false,
							onHover: (_event, chartElement) => {
								if (chartElement.length > 0) {
									const index = chartElement[0].index;
									if (index === undefined || !fields[index]?.description) {
										setHoveredField(null);
										return;
									}
									if (hoveredField?.label !== fields[index].label)
										setHoveredField(fields[index]);
								} else setHoveredField(null);
							},
						}}
					/>
				</DataGuard>
			}
			title="Provisional Ballots Cast by Type"
			description={
				!hoveredField ? (
					"Hover over a quantity to see its description."
				) : (
					<>
						<span className="font-bold">{hoveredField.label}</span>:{" "}
						{hoveredField.description}
					</>
				)
			}
		/>
	);
};

export default ProvisionalBallotChart;

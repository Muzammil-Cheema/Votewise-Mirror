import { useState } from "react";
import { Bar } from "react-chartjs-2";

interface MailBallotRejectedChartField {
	label: string;
	description: string | null;
	value: number;
}

const fakeValues = Array.from({ length: 15 }, () =>
	Math.floor(Math.random() * 1000),
);

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedChart = () => {
	const fields: MailBallotRejectedChartField[] = [
		{
			label: "Late",
			description:
				"Number of mail ballots that were received after the deadline and thus were not counted.",
			value: fakeValues[0],
		},
		{
			label: "Missing Voter Signature",
			description:
				"Number of mail ballots that were rejected due to the absence of the voter's signature.",
			value: fakeValues[1],
		},
		{
			label: "Missing Witness Signature",
			description:
				"Number of mail ballots that were rejected due to the absence of a required witness signature.",
			value: fakeValues[2],
		},
		{
			label: "Non-Matching Voter Signature",
			description:
				"Number of mail ballots that were rejected because the voter's signature did not match the signature on file.",
			value: fakeValues[3],
		},
		{
			label: "Unofficial Envelope",
			description:
				"Number of mail ballots that were rejected because they were returned in an unofficial envelope.",
			value: fakeValues[4],
		},
		{
			label: "No Secrecy Envelope",
			description:
				"Number of mail ballots that were rejected because they were not returned in a secrecy envelope as required.",
			value: fakeValues[5],
		},
		{
			label: "Multiple Ballots",
			description:
				"Number of mail ballots that were rejected because more than one ballot was in one envelope.",
			value: fakeValues[6],
		},
		{
			label: "Envelope Not Sealed",
			description:
				"Number of mail ballots that were rejected because the envelope was not properly sealed.",
			value: fakeValues[7],
		},
		{
			label: "No Postmark",
			description:
				"Number of mail ballots that were rejected because there was no postmark to verify the mailing date.",
			value: fakeValues[8],
		},
		{
			label: "No Resident Address",
			description:
				"Number of mail ballots that were rejected because the envelope did not have a valid resident address.",
			value: fakeValues[9],
		},
		{
			label: "Voter Deceased",
			description:
				"Number of mail ballots that were rejected because the voter was reported as deceased.",
			value: fakeValues[10],
		},
		{
			label: "Missing Documentation",
			description:
				"Number of mail ballots that were rejected due to missing required documentation.",
			value: fakeValues[11],
		},
		{
			label: "Voter Not Eligible",
			description:
				"Number of mail ballots that were rejected because the voter was found to be ineligible to vote.",
			value: fakeValues[12],
		},
		{
			label: "No Ballot Application",
			description:
				"Number of mail ballots that were rejected because no ballot application was included.",
			value: fakeValues[13],
		},
		{
			label: "Other",
			description:
				"Number of mail ballots that were rejected for reasons not specified in other categories.",
			value: fakeValues[14],
		},
	];

	const [hoveredField, setHoveredField] =
		useState<MailBallotRejectedChartField | null>(null);

	return (
		<div className="card bg-base-200 shadow-sm">
			<figure className="min-h-80 p-4 pb-0">
				<Bar
					data={{
						labels: fields.map((field) => field.label),
						datasets: [
							{
								label: "Ballots Rejected",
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
			</figure>
			<div className="card-body">
				<h2 className="card-title">Mail Ballots Rejected by Type</h2>
				<p>
					{!hoveredField ? (
						"Hover over a quantity to see its description."
					) : (
						<>
							<span className="font-bold">{hoveredField.label}</span>:{" "}
							{hoveredField.description}
						</>
					)}
				</p>
			</div>
		</div>
	);
};

export default MailBallotRejectedChart;

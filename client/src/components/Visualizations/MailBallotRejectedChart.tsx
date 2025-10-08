import type { ChartData } from "chart.js";
import { useState } from "react";
import { Bar } from "react-chartjs-2";
import { useGetMailBallotsRejected } from "../../api/test-controller/test-controller";

interface MailBallotRejectedChartField {
	label: string;
	description: string;
	value: number;
}

interface MailBallotRejectedChartProps {
	className?: string;
	stateAbbr: string;
}

// Use case: GUI-9. Display mail ballots rejected (preferred)
const MailBallotRejectedChart = ({
	className,
	stateAbbr,
}: MailBallotRejectedChartProps) => {
	const { data, error, isLoading } = useGetMailBallotsRejected({
		stateAbbr,
	});

	const fields: MailBallotRejectedChartField[] = [
		{
			label: "Late",
			description:
				"Number of mail ballots that were received after the deadline and thus were not counted.",
			value: data?.reduce((sum, item) => sum + (item.c9b || 0), 0) || 0,
		},
		{
			label: "Missing Voter Signature",
			description:
				"Number of mail ballots that were rejected due to the absence of the voter's signature.",
			value: data?.reduce((sum, item) => sum + (item.c9c || 0), 0) || 0,
		},
		{
			label: "Missing Witness Signature",
			description:
				"Number of mail ballots that were rejected due to the absence of a required witness signature.",
			value: data?.reduce((sum, item) => sum + (item.c9d || 0), 0) || 0,
		},
		{
			label: "Non-Matching Voter Signature",
			description:
				"Number of mail ballots that were rejected because the voter's signature did not match the signature on file.",
			value: data?.reduce((sum, item) => sum + (item.c9e || 0), 0) || 0,
		},
		{
			label: "Unofficial Envelope",
			description:
				"Number of mail ballots that were rejected because they were returned in an unofficial envelope.",
			value: data?.reduce((sum, item) => sum + (item.c9f || 0), 0) || 0,
		},
		{
			label: "Ballot Missing from Envelope",
			description:
				"Number of mail ballots that were rejected because the ballot was missing from the returned envelope.",
			value: data?.reduce((sum, item) => sum + (item.c9g || 0), 0) || 0,
		},
		{
			label: "No Secrecy Envelope",
			description:
				"Number of mail ballots that were rejected because they were not returned in a secrecy envelope as required.",
			value: data?.reduce((sum, item) => sum + (item.c9h || 0), 0) || 0,
		},
		{
			label: "Multiple Ballots",
			description:
				"Number of mail ballots that were rejected because more than one ballot was in one envelope.",
			value: data?.reduce((sum, item) => sum + (item.c9i || 0), 0) || 0,
		},
		{
			label: "Envelope Not Sealed",
			description:
				"Number of mail ballots that were rejected because the envelope was not properly sealed.",
			value: data?.reduce((sum, item) => sum + (item.c9j || 0), 0) || 0,
		},
		{
			label: "No Postmark",
			description:
				"Number of mail ballots that were rejected because there was no postmark to verify the mailing date.",
			value: data?.reduce((sum, item) => sum + (item.c9k || 0), 0) || 0,
		},
		{
			label: "No Resident Address",
			description:
				"Number of mail ballots that were rejected because the envelope did not have a valid resident address.",
			value: data?.reduce((sum, item) => sum + (item.c9l || 0), 0) || 0,
		},
		{
			label: "Voter Deceased",
			description:
				"Number of mail ballots that were rejected because the voter was reported as deceased.",
			value: data?.reduce((sum, item) => sum + (item.c9m || 0), 0) || 0,
		},
		{
			label: "Missing Documentation",
			description:
				"Number of mail ballots that were rejected due to missing required documentation.",
			value: data?.reduce((sum, item) => sum + (item.c9n || 0), 0) || 0,
		},
		{
			label: "Voter Not Eligible",
			description:
				"Number of mail ballots that were rejected because the voter was found to be ineligible to vote.",
			value: data?.reduce((sum, item) => sum + (item.c9o || 0), 0) || 0,
		},
		{
			label: "No Ballot Application",
			description:
				"Number of mail ballots that were rejected because no ballot application was included.",
			value: data?.reduce((sum, item) => sum + (item.c9p || 0), 0) || 0,
		},
		{
			label: "Other",
			description:
				"Number of mail ballots that were rejected for reasons not specified in other categories.",
			value: data?.reduce((sum, item) => sum + (item.c9q || 0), 0) || 0,
		},
	];
	const chartData: ChartData<"bar"> = {
		labels: fields.map((field) => field.label),
		datasets: [
			{
				label: "Ballots Rejected",
				data: fields.map((field) => field.value),
				backgroundColor: "rgba(150, 150, 150, 0.7)",
			},
		],
	};

	const [hoveredField, setHoveredField] =
		useState<MailBallotRejectedChartField | null>(null);

	return (
		<div className={`card bg-base-200 shadow-sm ${className ?? ""}`}>
			<figure className="min-h-80 p-4 pb-0">
				{isLoading && <div>Loading...</div>}
				{!!error && <div>Error loading data.</div>}
				{data && data.length === 0 && <div>No data available.</div>}
				{data && data.length > 0 && (
					<Bar
						data={chartData}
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
				)}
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

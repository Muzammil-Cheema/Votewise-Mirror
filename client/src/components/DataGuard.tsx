interface DataGuardProps {
	isLoading?: boolean;
	error?: unknown;
	dataLength?: number;
	guardNoData?: boolean;
	children: React.ReactNode;
	loadingMessage?: string;
}

export const DataGuard = ({
	isLoading = false,
	error = null,
	dataLength = 0,
	guardNoData = true,
	children,
	loadingMessage = "Loading...",
}: DataGuardProps) => {
	if (isLoading)
		return <div className="m-auto p-4 italic">{loadingMessage}</div>;

	if (error)
		return <div className="m-auto p-4 italic">Error loading data.</div>;

	if (guardNoData && dataLength === 0)
		return <div className="m-auto p-4 italic">No data available.</div>;

	return children;
};

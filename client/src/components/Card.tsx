interface CardProps {
	className?: string;
	children?: React.ReactNode;
	title?: string;
	description?: string | React.ReactNode;
}

export const Card = ({
	className = "",
	children,
	title,
	description,
}: CardProps) => (
	<div className={`card bg-base-200 shadow-sm ${className}`}>
		{children && (
			<figure
				className="grow"
				style={{
					borderRadius:
						description || title
							? "var(--radius-box) var(--radius-box) 0 0"
							: "var(--radius-box)",
					alignItems: "flex-start",
				}}
			>
				{children}
			</figure>
		)}
		{(title || description) && (
			<div
				className="card-body"
				style={{
					flex: "unset",
				}}
			>
				{title && <h2 className="card-title">{title}</h2>}
				{description && <p>{description}</p>}
			</div>
		)}
	</div>
);

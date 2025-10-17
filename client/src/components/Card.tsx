interface CardProps {
	className?: string;
	feature?: React.ReactNode;
	title?: string;
	description?: string | React.ReactNode;
}

const Card = ({ className = "", feature, title, description }: CardProps) => (
	<div className={`card bg-base-200 shadow-sm ${className}`}>
		{feature && (
			<figure
				className="flex-grow-1"
				style={{
					borderRadius:
						description || title
							? "var(--radius-box) var(--radius-box) 0 0"
							: "var(--radius-box)",
					alignItems: "flex-start",
				}}
			>
				{feature}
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

export default Card;

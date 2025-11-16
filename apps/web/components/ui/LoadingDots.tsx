interface LoadingDotsProps {
	size?: number;
	color?: string;
}

export default function LoadingDots({
	size = 8,
	color = '#FFFFFF',
}: Readonly<LoadingDotsProps>) {
	return (
		<div className="flex items-center justify-center gap-1">
			<div
				className="animate-loading-dot-1 rounded-full"
				style={{
					width: size,
					height: size,
					backgroundColor: color,
				}}
			/>
			<div
				className="animate-loading-dot-2 rounded-full"
				style={{
					width: size,
					height: size,
					backgroundColor: color,
				}}
			/>
			<div
				className="animate-loading-dot-3 rounded-full"
				style={{
					width: size,
					height: size,
					backgroundColor: color,
				}}
			/>
		</div>
	);
}

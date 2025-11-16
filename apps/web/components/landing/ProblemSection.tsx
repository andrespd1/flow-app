import FadeInUp from '../animations/FadeInUp';

export default function ProblemSection() {
	const headingClasses =
		'text-2xl md:text-3xl lg:text-5xl my-24 font-medium text-center';

	return (
		<div className="flex flex-col items-center justify-center gap-8 px-16 lg:py-32">
			<FadeInUp>
				<h2 className={`${headingClasses} text-[#666666]`}>
					Everyone takes photos
				</h2>
			</FadeInUp>
			<FadeInUp delay={0.1}>
				<h2 className={`${headingClasses} text-[#888888]`}>
					Nobody shares them
				</h2>
			</FadeInUp>
			<FadeInUp delay={0.2}>
				<h2 className={`${headingClasses} text-[#aaaaaa]`}>
					Moments get lost
				</h2>
			</FadeInUp>
		</div>
	);
}

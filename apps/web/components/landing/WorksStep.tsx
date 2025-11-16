import React from 'react';
import FadeInUp from '../animations/FadeInUp';

interface WorksStepProps {
	step: string;
	title: string;
	description: string;
	children: React.ReactNode;
}

export default function WorksStep({
	step,
	title,
	description,
	children,
}: Readonly<WorksStepProps>) {
	return (
		<div className="mb-16 flex max-w-3xl flex-col items-center justify-center lg:mb-32">
			<FadeInUp className="mb-8 flex w-full flex-col justify-start">
				<h3 className="text-7xl font-light text-primary-500 lg:text-9xl">
					{step}
				</h3>
				<div className="h-1 w-20 bg-primary-500 lg:h-2 lg:w-24" />
			</FadeInUp>
			<div className="mb-12 flex flex-col">
				<FadeInUp delay={0.1}>
					<h4 className="text-xl font-semibold md:text-3xl lg:text-5xl">
						{title}
					</h4>
				</FadeInUp>
				<FadeInUp delay={0.2}>
					<p className="text-[#999999] md:text-lg lg:text-left lg:text-xl">
						{description}
					</p>
				</FadeInUp>
			</div>
			<FadeInUp delay={0.3}>{children}</FadeInUp>
		</div>
	);
}

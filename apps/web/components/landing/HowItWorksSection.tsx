'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import WorksStep from './WorksStep';
import FadeInUp from '../animations/FadeInUp';

export default function HowItWorksSection() {
	const t = useTranslations('landing.howItWorks');

	const steps = [
		{ step: '01', imageSrc: '/Create event-01.png' },
		{ step: '02', imageSrc: '/Gallery-03.png' },
		{ step: '03', imageSrc: '/Gallery-02.png' },
		{ step: '04', imageSrc: '/PostEventCard.png' },
	];

	return (
		<div className="flex flex-col items-center justify-center px-12">
			<FadeInUp>
				<h2 className="mb-20 text-2xl font-semibold md:text-3xl lg:mb-32 lg:text-5xl">
					{t('title')}
				</h2>
			</FadeInUp>
			<div className="w-full lg:flex lg:flex-wrap">
				{steps.map(({ step, imageSrc }) => (
					<div
						key={step}
						className="flex justify-center lg:w-1/2 lg:items-start"
					>
						<WorksStep
							step={step}
							title={t(`steps.${step}.title`)}
							description={t(`steps.${step}.description`)}
						>
							<Image
								src={imageSrc}
								alt={t(`steps.${step}.imageAlt`)}
								width={280}
								height={607}
								className="shadow-primary h-auto lg:w-[400px] xl:w-[480px]"
							/>
						</WorksStep>
					</div>
				))}
			</div>
		</div>
	);
}

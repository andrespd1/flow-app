'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import FadeInUp from '../animations/FadeInUp';

export default function MissionsSection() {
	const t = useTranslations('landing.missions');

	return (
		<div className="flex flex-col items-center justify-center py-24 lg:px-12 lg:py-32">
			<FadeInUp>
				<h2 className="text-center text-xl font-semibold md:text-3xl lg:mb-4 lg:text-left lg:text-5xl">
					{t('title')}
				</h2>
			</FadeInUp>
			<FadeInUp delay={0.1}>
				<p className="text-center text-[#999999] md:text-lg lg:text-left lg:text-xl">
					{t('description')}
				</p>
			</FadeInUp>

			<Image
				src="/Missions2x.png"
				alt={t('imageAlt')}
				width={280}
				height={607}
				className="my-4 h-auto lg:my-12 lg:w-[380px] xl:w-[450px]"
				priority
			/>
		</div>
	);
}

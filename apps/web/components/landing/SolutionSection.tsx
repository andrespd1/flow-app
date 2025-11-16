'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import FadeInUp from '../animations/FadeInUp';

export default function SolutionSection() {
	const t = useTranslations('landing.solution');

	return (
		<div className="flex max-w-7xl flex-col items-center justify-center px-8 py-32 lg:flex-row-reverse">
			<div className="flex flex-1/2 items-center justify-center">
				<Image
					src="/FriendsSelfie2x.png"
					alt={t('imageAlt')}
					width={320}
					height={320}
					className="mb-24 h-auto md:w-[400px] xl:w-[500px]"
				/>
			</div>
			<div className="flex-1/2 items-center justify-center">
				<FadeInUp className="mb-2 hidden w-fit rounded-full bg-primary-500/10 px-3 py-2 lg:block">
					<p className="text-primary-500">{t('badge')}</p>
				</FadeInUp>
				<FadeInUp delay={0.1}>
					<h2 className="mb-12 text-center text-xl font-semibold md:text-3xl lg:mb-0 lg:text-left lg:text-5xl">
						{t('title')}
					</h2>
				</FadeInUp>
				<FadeInUp delay={0.2}>
					<p className="text-center text-[#999999] md:text-lg lg:text-left lg:text-xl">
						{t('description')}
					</p>
				</FadeInUp>
			</div>
		</div>
	);
}

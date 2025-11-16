'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';

export function HeroSection() {
	const t = useTranslations('landing');

	return (
		<div className="to-primary-500/20 flex w-full items-center justify-center bg-linear-to-b from-[#000000] px-16 lg:h-dvh">
			<div className="flex w-full max-w-7xl flex-col items-center justify-center gap-8 lg:flex-row lg:items-center lg:gap-16">
				<div className="flex-1 pt-24 text-center lg:w-1/2 lg:pt-0 lg:text-left">
					<h3 className="mb-24 text-2xl font-semibold md:text-4xl">
						{t('app.name')}
					</h3>
					<h1 className="mb-16 text-4xl font-bold md:text-5xl lg:text-6xl">
						{t('hero.title')}
					</h1>
					<p className="hidden text-[#999999] lg:block">{t('hero.subtitle')}</p>
				</div>
				<div className="flex flex-1 items-center justify-center lg:w-1/2">
					<Image
						src="/Home-01.png"
						alt="Flow app preview"
						width={280}
						height={607}
						className="mb-24 h-auto lg:w-[380px] xl:w-[450px]"
						priority
					/>
				</div>
			</div>
		</div>
	);
}

'use client';

import { useRef } from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import MissionsSection from '@/components/landing/MissionsSection';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import WaitlistSection from '@/components/landing/WaitlistSection';

export default function Home() {
	const waitlistRef = useRef<HTMLDivElement>(null);

	const scrollToWaitlist = () => {
		waitlistRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	return (
		<div className="flex min-h-dvh flex-col items-center justify-center font-sans">
			<HeroSection onJoinWaitlist={scrollToWaitlist} />
			<ProblemSection />
			<SolutionSection />
			<HowItWorksSection />
			<MissionsSection />
			<WaitlistSection ref={waitlistRef} />
		</div>
	);
}

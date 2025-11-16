import { HeroSection } from '@/components/landing/HeroSection';
import HowItWorksSection from '@/components/landing/HowItWorksSection';
import MissionsSection from '@/components/landing/MissionsSection';
import ProblemSection from '@/components/landing/ProblemSection';
import SolutionSection from '@/components/landing/SolutionSection';
import WaitlistSection from '@/components/landing/WaitlistSection';

export default function Home() {
	return (
		<div className="flex min-h-dvh flex-col items-center justify-center font-sans">
			<HeroSection />
			<ProblemSection />
			<SolutionSection />
			<HowItWorksSection />
			<MissionsSection />
			<WaitlistSection />
		</div>
	);
}

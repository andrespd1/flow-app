'use client';

import { useState } from 'react';
import FadeInUp from '../animations/FadeInUp';
import { Button, Input } from '../ui';
import { ArrowRight } from 'lucide-react';

export default function WaitlistSection() {
	const [email, setEmail] = useState<string>('');

	return (
		<div className="gradient-radial-primary flex w-full flex-col items-center justify-center py-32">
			<FadeInUp>
				<h3 className="mb-10 text-center text-3xl font-bold">
					Every event tells a story.
				</h3>
			</FadeInUp>

			<FadeInUp delay={0.2}>
				<h3 className="mb-10 text-center text-3xl font-bold">
					Make yours unforgettable
				</h3>
			</FadeInUp>
			<FadeInUp
				delay={0.4}
				className="flex w-full max-w-3xl flex-col items-center gap-8 px-8"
			>
				<p className="text-xl font-bold text-[#999999]">Join the waitlist</p>
				<Input
					label="Email"
					placeholder="Entter your email"
					value={email}
					onChange={setEmail}
				/>
				<Button icon={ArrowRight}>Join</Button>
			</FadeInUp>
		</div>
	);
}

'use client';

import { useState, forwardRef } from 'react';
import { useTranslations } from 'next-intl';
import FadeInUp from '../animations/FadeInUp';
import { Button, Input } from '../ui';
import { ArrowRight } from 'lucide-react';
import { waitlistService } from '@/services/waitlistService';
import { ApiError } from '@/services/api';
import { trackWaitlistSignup, trackWaitlistError } from '@/lib/analytics';

const WaitlistSection = forwardRef<HTMLDivElement>(function WaitlistSection(_props, ref) {
	const t = useTranslations('landing.waitlist');
	const [email, setEmail] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);
	const [success, setSuccess] = useState<boolean>(false);
	const [error, setError] = useState<string>('');

	const validateEmail = (value: string): string | undefined => {
		if (!value.trim()) {
			return t('errors.required');
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(value.trim())) {
			return t('errors.invalid');
		}

		return undefined;
	};

	const handleSubmit = async () => {
		// Clear previous messages
		setError('');
		setSuccess(false);

		// Validate email
		const validationError = validateEmail(email);
		if (validationError) {
			setError(validationError);
			trackWaitlistError('validation', 'landing_page');
			return;
		}

		setLoading(true);

		try {
			const response = await waitlistService.joinWaitlist(
				email.trim(),
				'landing_page'
			);

			if (response.success) {
				setSuccess(true);
				setEmail('');
				// Track successful waitlist signup
				trackWaitlistSignup(email.trim(), 'landing_page');
			} else {
				setError(response.error || t('errors.network'));
				trackWaitlistError('network', 'landing_page');
			}
		} catch (err) {
			if (err instanceof ApiError) {
				setError(err.message);
			} else {
				setError(t('errors.network'));
			}
			trackWaitlistError('network', 'landing_page');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div ref={ref} className="gradient-radial-primary flex w-full flex-col items-center justify-center px-4 py-32">
			<FadeInUp>
				<h3 className="mb-10 text-center text-3xl font-bold">{t('title')}</h3>
			</FadeInUp>

			<FadeInUp delay={0.2}>
				<h3 className="mb-6 text-center text-3xl font-bold">{t('subtitle')}</h3>
			</FadeInUp>

			<FadeInUp delay={0.3}>
				<p className="mb-10 text-center text-lg text-[#999999]">
					{t('description')}
				</p>
			</FadeInUp>

			<FadeInUp
				delay={0.4}
				className="flex w-full max-w-3xl flex-col items-center gap-8 px-8"
			>
				{success ? (
					<div className="rounded-full bg-green-500/10 px-6 py-2 text-center lg:py-4">
						<p className="font-semibold text-green-600 lg:text-lg">
							{t('success')}
						</p>
					</div>
				) : (
					<>
						<Input
							label={t('label')}
							placeholder={t('placeholder')}
							value={email}
							onChange={setEmail}
							validate={validateEmail}
							disabled={loading}
							error={error}
						/>
						<Button
							icon={ArrowRight}
							onClick={handleSubmit}
							loading={loading}
							disabled={loading || success}
						>
							{t('button')}
						</Button>
					</>
				)}
			</FadeInUp>
		</div>
	);
});

export default WaitlistSection;

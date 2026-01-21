import { getLegalContent, CONTACT_EMAIL } from '@/lib/legalContent';
import { getLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = {
	title: 'Privacy Policy - Flow',
	description: 'Flow Privacy Policy - How we collect, use, and protect your data',
};

export default async function PrivacyPage() {
	const locale = (await getLocale()) as 'en' | 'es';
	const { privacyPolicy, lastUpdated } = getLegalContent(locale);

	return (
		<main className="legal-page">
			<div className="legal-container">
				<header className="legal-header">
					<span className="legal-eyebrow">Legal</span>
					<h1 className="legal-title">
						{locale === 'es' ? 'Política de Privacidad' : 'Privacy Policy'}
					</h1>
					<p className="legal-meta">
						{locale === 'es' ? 'Última actualización' : 'Last updated'}: {lastUpdated}
					</p>
				</header>

				<article className="legal-content">
					{privacyPolicy}
				</article>

				<footer className="legal-footer">
					<div className="legal-contact">
						<p className="legal-contact-label">
							{locale === 'es' ? '¿Preguntas o inquietudes?' : 'Questions or concerns?'}
						</p>
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							className="legal-contact-link"
						>
							{CONTACT_EMAIL}
						</a>
					</div>

					<a href="/" className="legal-back-link">
						{locale === 'es' ? '← Volver al inicio' : '← Back to home'}
					</a>
				</footer>
			</div>
		</main>
	);
}

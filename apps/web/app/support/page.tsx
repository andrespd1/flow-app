import { CONTACT_EMAIL } from '@/lib/legalContent';
import { getLocale } from 'next-intl/server';
import type { Metadata } from 'next';
import './styles.css';

export const metadata: Metadata = {
	title: 'Support - Flow',
	description: 'Get help and support for Flow',
};

export default async function SupportPage() {
	const locale = (await getLocale()) as 'en' | 'es';

	const content = {
		en: {
			title: 'Support',
			subtitle: 'How can we help you?',
			description:
				'Thank you for using Flow! We are here to help you with any questions or issues you may have.',
			contactTitle: 'Contact Us',
			contactDescription:
				'For assistance, feedback, or inquiries, please reach out to our support team:',
			responseTime: 'Response Time',
			responseDescription:
				'We typically respond within 24-48 hours during business days.',
			commonIssuesTitle: 'Common Support Topics',
			commonIssues: [
				'Account registration and verification',
				'Event creation and management',
				'Photo upload and sharing issues',
				'Privacy and data concerns',
				'Technical problems or bugs',
				'Feature requests and feedback',
			],
			beforeContactTitle: 'Before Contacting Support',
			beforeContactDescription: 'Please have the following information ready:',
			beforeContactItems: [
				'Your account username or phone number',
				'Device type and operating system version',
				'Detailed description of the issue',
				'Screenshots (if applicable)',
			],
			privacyLink: 'Privacy Policy',
			termsLink: 'Terms and Conditions',
			backHome: '← Back to home',
		},
		es: {
			title: 'Soporte',
			subtitle: '¿Cómo podemos ayudarte?',
			description:
				'¡Gracias por usar Flow! Estamos aquí para ayudarte con cualquier pregunta o problema que puedas tener.',
			contactTitle: 'Contáctanos',
			contactDescription:
				'Para asistencia, comentarios o consultas, comunícate con nuestro equipo de soporte:',
			responseTime: 'Tiempo de Respuesta',
			responseDescription:
				'Normalmente respondemos dentro de 24-48 horas durante días hábiles.',
			commonIssuesTitle: 'Temas Comunes de Soporte',
			commonIssues: [
				'Registro y verificación de cuenta',
				'Creación y gestión de eventos',
				'Problemas con carga y compartir fotos',
				'Preocupaciones de privacidad y datos',
				'Problemas técnicos o errores',
				'Solicitudes de funciones y comentarios',
			],
			beforeContactTitle: 'Antes de Contactar a Soporte',
			beforeContactDescription: 'Por favor ten lista la siguiente información:',
			beforeContactItems: [
				'Tu nombre de usuario o número de teléfono',
				'Tipo de dispositivo y versión del sistema operativo',
				'Descripción detallada del problema',
				'Capturas de pantalla (si aplica)',
			],
			privacyLink: 'Política de Privacidad',
			termsLink: 'Términos y Condiciones',
			backHome: '← Volver al inicio',
		},
	};

	const t = content[locale];

	return (
		<main className="support-page">
			<div className="support-container">
				<header className="support-header">
					<span className="support-eyebrow">Help Center</span>
					<h1 className="support-title">{t.title}</h1>
					<p className="support-subtitle">{t.subtitle}</p>
				</header>

				<p className="support-intro">{t.description}</p>

				<div className="support-section" style={{ '--section-index': 1 } as React.CSSProperties}>
					<div className="support-card">
						<h2 className="support-card-title">{t.contactTitle}</h2>
						<p className="support-card-description">{t.contactDescription}</p>
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							className="inline-flex min-h-[52px] w-full max-w-[285px] items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 py-3 text-lg font-semibold text-white transition-all hover:bg-primary-400 active:bg-primary-600"
						>
							<svg
								className="h-5 w-5"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
								strokeWidth={2}
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
								/>
							</svg>
							{CONTACT_EMAIL}
						</a>
						<div className="support-response-badge">
							<p className="support-response-label">{t.responseTime}</p>
							<p className="support-response-text">{t.responseDescription}</p>
						</div>
					</div>
				</div>

				<div className="support-section" style={{ '--section-index': 2 } as React.CSSProperties}>
					<div className="support-card">
						<h2 className="support-card-title">{t.commonIssuesTitle}</h2>
						<ul className="support-list">
							{t.commonIssues.map((issue) => (
								<li key={issue} className="support-list-item">
									<svg
										className="support-list-icon"
										fill="currentColor"
										viewBox="0 0 20 20"
									>
										<path
											fillRule="evenodd"
											d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
											clipRule="evenodd"
										/>
									</svg>
									<span>{issue}</span>
								</li>
							))}
						</ul>
					</div>
				</div>

				<div className="support-section" style={{ '--section-index': 3 } as React.CSSProperties}>
					<div className="support-card">
						<h2 className="support-card-title">{t.beforeContactTitle}</h2>
						<p className="support-card-description">{t.beforeContactDescription}</p>
						<ul className="support-checklist">
							{t.beforeContactItems.map((item) => (
								<li key={item} className="support-checklist-item">
									{item}
								</li>
							))}
						</ul>
					</div>
				</div>

				<footer className="support-footer">
					<div className="support-footer-links">
						<a href="/privacy" className="support-footer-link">
							{t.privacyLink}
						</a>
					</div>

					<a href="/" className="support-back-link">
						{t.backHome}
					</a>
				</footer>
			</div>
		</main>
	);
}

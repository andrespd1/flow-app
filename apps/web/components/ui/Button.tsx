import { forwardRef } from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import LoadingDots from './LoadingDots';

export type IconDirection = 'left' | 'right';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	loading?: boolean;
	icon?: LucideIcon;
	iconDirection?: IconDirection;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
	(
		{
			children,
			className,
			disabled = false,
			loading = false,
			icon: Icon,
			iconDirection = 'right',
			type = 'button',
			...props
		},
		ref
	) => {
		const isDisabled = disabled || loading;

		return (
			<button
				ref={ref}
				type={type}
				disabled={isDisabled}
				className={cn(
					'flex min-h-[52px] w-[285px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-lg font-semibold text-white transition-all',
					isDisabled
						? 'bg-primary-500/50 cursor-not-allowed'
						: 'bg-primary-500 hover:bg-primary-400 active:bg-primary-600',
					className
				)}
				{...props}
			>
				{loading ? (
					<LoadingDots size={8} color="#FFFFFF" />
				) : (
					<>
						{Icon && iconDirection === 'left' && <Icon size={20} />}
						{children}
						{Icon && iconDirection === 'right' && <Icon size={20} />}
					</>
				)}
			</button>
		);
	}
);

Button.displayName = 'Button';

export default Button;

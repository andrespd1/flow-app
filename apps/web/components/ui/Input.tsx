'use client';

import {
	forwardRef,
	useState,
	useCallback,
	useMemo,
	InputHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

interface InputProps
	extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
	showLabel?: boolean;
	onChange: (value: string) => void;
	label?: string;
	error?: string;
	validate?: (text: string) => string | undefined;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
	(
		{
			showLabel = true,
			value = '',
			onChange,
			label = 'Input',
			placeholder = 'Enter text',
			error,
			disabled = false,
			validate,
			className,
			onFocus,
			onBlur,
			...inputProps
		},
		ref,
	) => {
		const [isFocused, setIsFocused] = useState(false);
		const [validationError, setValidationError] = useState<
			string | undefined
		>();

		const displayError = error || validationError;

		// Memoize computed classes
		const containerClasses = useMemo(
			() =>
				cn(
					'flex min-h-14 items-center rounded-xl border transition-all',
					disabled ? 'bg-[#1a1a1a]' : 'bg-background',
					displayError && 'border-red-500',
					isFocused &&
						!displayError &&
						'border-primary-500 shadow-[0_2px_6px_rgba(255,117,24,0.3)]',
					!isFocused && !displayError && 'border-[#333333]',
				),
			[disabled, displayError, isFocused],
		);

		// Extract validation to reusable function
		const runValidation = useCallback(
			(text: string) => {
				if (validate && text) {
					return validate(text);
				}
				return undefined;
			},
			[validate],
		);

		const handleChange = useCallback(
			(e: React.ChangeEvent<HTMLInputElement>) => {
				const text = e.target.value;

				// Clear validation error when user starts typing
				setValidationError(undefined);

				// Run validation if provided
				const error = runValidation(text);
				if (error) {
					setValidationError(error);
				}

				onChange(text);
			},
			[onChange, runValidation],
		);

		const handleFocus = useCallback(
			(e: React.FocusEvent<HTMLInputElement>) => {
				setIsFocused(true);
				onFocus?.(e);
			},
			[onFocus],
		);

		const handleBlur = useCallback(
			(e: React.FocusEvent<HTMLInputElement>) => {
				setIsFocused(false);

				// Run validation on blur
				const error = runValidation(e.target.value);
				if (error) {
					setValidationError(error);
				}

				onBlur?.(e);
			},
			[onBlur, runValidation],
		);

		return (
			<div className={cn('flex w-full max-w-md flex-col', className)}>
				{showLabel && (
					<label className="mb-2 pl-4 text-lg font-medium text-foreground">
						{label}
					</label>
				)}

				<div className={containerClasses}>
					<input
						ref={ref}
						className="h-full min-h-14 w-full flex-1 rounded-xl bg-transparent px-4 py-3 text-base text-foreground outline-none placeholder:text-[#666666] disabled:text-[#666666]"
						value={value}
						onChange={handleChange}
						placeholder={placeholder}
						onFocus={handleFocus}
						onBlur={handleBlur}
						disabled={disabled}
						{...inputProps}
					/>
				</div>

				{displayError && (
					<p className="mt-1 pl-4 text-base text-red-500">
						{displayError}
					</p>
				)}
			</div>
		);
	},
);

Input.displayName = 'Input';

export default Input;
export type { InputProps };

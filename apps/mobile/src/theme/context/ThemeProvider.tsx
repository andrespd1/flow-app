import { createContext, useMemo } from 'react';
import { THEME_COLORS } from '../colors';
import { FONT_SIZES, FONT_WEIGHTS } from '../typography';
import { SPACING } from '../spacing';

export interface Theme {
  colors: typeof THEME_COLORS;
  typography: {
    sizes: typeof FONT_SIZES;
    weights: typeof FONT_WEIGHTS;
  };
  spacing: typeof SPACING;
}

export interface ThemeContextValue {
  theme: Theme;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  readonly children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const theme: Theme = useMemo(
    () => ({
      colors: THEME_COLORS,
      typography: {
        sizes: FONT_SIZES,
        weights: FONT_WEIGHTS,
      },
      spacing: SPACING,
      
    }),
    []
  );

  const value: ThemeContextValue = useMemo(
    () => ({
      theme,
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
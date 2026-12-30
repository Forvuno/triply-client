import Colors from '@/constants/Colors'
import { useColorScheme } from '@/hooks/useColorScheme'
import { StyleSheet } from 'react-native'

type Palette = typeof Colors.light
type Styles = Parameters<typeof StyleSheet.create>[0]

export const useTheme = () => (useColorScheme() === 'dark' ? 'dark' : 'light')

export const usePalette = (): Palette => Colors[useTheme()]

// StyleSheet.create for each theme. Both sheets are built once, so a theme change only swaps them.
export function themedStyles<S extends Styles>(
	create: (palette: Palette) => S & Styles,
) {
	const sheets = {
		light: StyleSheet.create<S>(create(Colors.light)),
		dark: StyleSheet.create<S>(create(Colors.dark)),
	}
	return function useStyles() {
		return sheets[useTheme()]
	}
}

/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const Colors = {
	light: {
		text: '#1f2937',
		background: '#fff',
		backgroundSecondary: '#fbf6ec',
		tint: '#3a7093',
		icon: '#5f6b78',
		tabIconDefault: '#6b7280',
		tabIconSelected: '#3a7093',
		primary: '#3a7093',
		primaryLight: '#e6eff3',
		secondary: '#e9e3d6',
		success: '#10b981',
		warning: '#f59e0b',
		error: '#ef4444',
		border: '#f0e9da',
		shadow: '#000000',
		placeholder: '#475569',
	},
	dark: {
		text: '#f9fafb',
		background: '#1f3243',
		backgroundSecondary: '#15232f',
		tint: '#9fbfca',
		icon: '#d1d5db',
		tabIconDefault: '#d1d5db',
		tabIconSelected: '#9fbfca',
		primary: '#9fbfca',
		primaryLight: '#2c485c',
		secondary: '#37495a',
		success: '#34d399',
		warning: '#fbbf24',
		error: '#f87171',
		border: '#37495a',
		shadow: '#000000',
		placeholder: '#cbd5f5',
	},
}

export const DAY_COLORS = [
	'#ef4444', // Day 1 - red
	'#3b82f6', // Day 2 - blue
	'#10b981', // Day 3 - green
	'#f59e0b', // Day 4 - amber
	'#8b5cf6', // Day 5 - purple
	'#ec4899', // Day 6 - pink
	'#14b8a6', // Day 7 - teal
	'#f97316', // Day 8 - orange
	'#6366f1', // Day 9 - indigo
	'#84cc16', // Day 10 - lime
]

export function getDayColor(dayNumber: number): string {
	const index = (dayNumber - 1) % DAY_COLORS.length
	return DAY_COLORS[index]
}

export default Colors

// The same in both themes: ON_COLOR is for text on photos and the brand colours.
export const BRAND = '#3a7093'
export const BRAND_DARK = '#22384c'
export const ON_COLOR = '#fff'

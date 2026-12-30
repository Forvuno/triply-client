import { usePlaceholderColor } from '@/hooks/usePlaceholderColor'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { useStrings } from '@/i18n'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
	TextInput,
	TextInputProps,
	TouchableOpacity,
	View,
	ViewStyle,
} from 'react-native'

interface SearchBarProps extends TextInputProps {
	onSearchPress?: () => void
	containerStyle?: ViewStyle
	variant?: 'default' | 'elevated' | 'filled'
	size?: 'small' | 'medium' | 'large'
}

export default function SearchBar({
	onSearchPress,
	containerStyle,
	variant = 'default',
	size = 'medium',
	placeholder = 'Search...',
	placeholderTextColor,
	...textInputProps
}: SearchBarProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const defaultPlaceholderColor = usePlaceholderColor()

	const containerStyles = [
		styles.container,
		styles[variant],
		styles[`${size}Size`],
		containerStyle,
	]

	const inputStyles = [styles.input, styles[`${size}Input`]]

	const buttonStyles = [styles.button, styles[`${size}Button`]]

	return (
		<View style={containerStyles}>
			<TextInput
				style={inputStyles}
				placeholder={placeholder}
				placeholderTextColor={
					placeholderTextColor ?? defaultPlaceholderColor
				}
				{...textInputProps}
			/>
			{onSearchPress && (
				<TouchableOpacity
					style={buttonStyles}
					onPress={onSearchPress}
					accessibilityRole="button"
					accessibilityLabel={t.search}
				>
					<Ionicons name="search" size={22} color={palette.primary} />
				</TouchableOpacity>
			)}
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flexDirection: 'row',
		alignItems: 'center',
		borderRadius: 16,
		backgroundColor: palette.background,
	},

	// Variants
	default: {
		borderWidth: 1,
		borderColor: palette.border,
	},
	elevated: {
		shadowColor: palette.shadow,
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.1,
		shadowRadius: 8,
		elevation: 4,
		borderWidth: 1,
		borderColor: palette.border,
	},
	filled: {
		backgroundColor: palette.backgroundSecondary,
		borderWidth: 1,
		borderColor: palette.secondary,
	},

	// Sizes
	smallSize: {
		height: 40,
	},
	mediumSize: {
		height: 48,
	},
	largeSize: {
		height: 56,
	},

	input: {
		flex: 1,
		fontSize: 16,
		color: palette.text,
		paddingHorizontal: 16,
		paddingVertical: 0,
	},
	smallInput: {
		fontSize: 14,
		paddingHorizontal: 12,
	},
	mediumInput: {
		fontSize: 16,
		paddingHorizontal: 16,
	},
	largeInput: {
		fontSize: 18,
		paddingHorizontal: 20,
	},

	button: {
		justifyContent: 'center',
		alignItems: 'center',
	},
	smallButton: {
		width: 40,
		height: 40,
	},
	mediumButton: {
		width: 48,
		height: 48,
	},
	largeButton: {
		width: 56,
		height: 56,
	},
}))

import { BRAND, ON_COLOR } from '@/constants/Colors'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
	ActivityIndicator,
	Text,
	TextStyle,
	TouchableOpacity,
	ViewStyle,
} from 'react-native'

interface ButtonProps {
	title: string
	onPress: () => void
	variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
	size?: 'small' | 'medium' | 'large'
	loading?: boolean
	disabled?: boolean
	icon?: keyof typeof Ionicons.glyphMap
	style?: ViewStyle
	textStyle?: TextStyle
}

export default function Button({
	title,
	onPress,
	variant = 'primary',
	size = 'medium',
	loading = false,
	disabled = false,
	icon,
	style,
	textStyle,
}: ButtonProps) {
	const palette = usePalette()
	const styles = useStyles()

	const buttonStyle = [
		styles.base,
		styles[variant],
		styles[`${size}Size`],
		(disabled || loading) && styles.disabled,
		style,
	]

	const textStyleCombined = [
		styles.text,
		styles[`${variant}Text`],
		styles[`${size}Text`],
		(disabled || loading) && styles.disabledText,
		textStyle,
	]

	return (
		<TouchableOpacity
			style={buttonStyle}
			onPress={onPress}
			disabled={disabled || loading}
			activeOpacity={0.7}
			accessibilityRole="button"
			accessibilityLabel={title}
			accessibilityState={{
				disabled: disabled || loading,
				busy: loading,
			}}
		>
			{loading ? (
				<ActivityIndicator
					size="small"
					color={variant === 'primary' ? ON_COLOR : palette.primary}
				/>
			) : (
				<>
					{icon && (
						<Ionicons
							name={icon}
							size={22}
							color={styles[`${variant}Text`].color}
							style={styles.icon}
						/>
					)}
					<Text style={textStyleCombined}>{title}</Text>
				</>
			)}
		</TouchableOpacity>
	)
}

const useStyles = themedStyles((palette) => ({
	base: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center',
		borderRadius: 28,
	},

	// Variants
	primary: {
		backgroundColor: BRAND,
	},
	secondary: {
		backgroundColor: palette.secondary,
	},
	outline: {
		backgroundColor: 'transparent',
		borderWidth: 2,
		borderColor: palette.primary,
	},
	ghost: {
		backgroundColor: 'transparent',
	},

	// Sizes
	smallSize: {
		paddingHorizontal: 16,
		paddingVertical: 8,
	},
	mediumSize: {
		paddingHorizontal: 24,
		paddingVertical: 12,
	},
	largeSize: {
		paddingHorizontal: 32,
		paddingVertical: 16,
	},

	// Text styles
	text: {
		fontWeight: '600',
		textAlign: 'center',
	},
	primaryText: {
		color: ON_COLOR,
	},
	secondaryText: {
		color: palette.text,
	},
	outlineText: {
		color: palette.primary,
	},
	ghostText: {
		color: palette.primary,
	},

	// Text sizes
	smallText: {
		fontSize: 14,
	},
	mediumText: {
		fontSize: 16,
	},
	largeText: {
		fontSize: 18,
	},

	// Disabled styles
	disabled: {
		opacity: 0.5,
	},
	disabledText: {
		opacity: 0.7,
	},

	icon: {
		marginRight: 8,
	},
}))

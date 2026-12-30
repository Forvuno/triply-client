import { themedStyles, usePalette } from '@/hooks/usePalette'
import { useStrings } from '@/i18n'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'

interface ScreenHeaderProps {
	title: string
	subtitle?: string
	onBack: () => void
}

export default function ScreenHeader({
	title,
	subtitle,
	onBack,
}: ScreenHeaderProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()

	return (
		<View style={styles.header}>
			<TouchableOpacity
				style={styles.back}
				onPress={onBack}
				accessibilityRole="button"
				accessibilityLabel={t.back}
			>
				<Ionicons name="arrow-back" size={24} color={palette.text} />
			</TouchableOpacity>
			<View style={styles.titles}>
				<Text style={styles.title} accessibilityRole="header">
					{title}
				</Text>
				{subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
			</View>
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingLeft: 10,
		paddingRight: 20,
		paddingVertical: 8,
	},
	back: {
		width: 44,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	titles: {
		flex: 1,
		marginLeft: 4,
	},
	title: {
		fontSize: 26,
		lineHeight: 32,
		fontWeight: '800',
		letterSpacing: -0.5,
		color: palette.text,
	},
	subtitle: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
}))

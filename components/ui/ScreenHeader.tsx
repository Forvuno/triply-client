import Colors from '@/constants/Colors'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

const palette = Colors.light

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
	return (
		<View style={styles.header}>
			<TouchableOpacity
				style={styles.back}
				onPress={onBack}
				accessibilityRole="button"
				accessibilityLabel="Back"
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

const styles = StyleSheet.create({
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
})

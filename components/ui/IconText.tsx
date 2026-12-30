import { usePalette } from '@/hooks/usePalette'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { StyleProp, StyleSheet, Text, TextStyle, View } from 'react-native'

interface IconTextProps {
	icon: React.ComponentProps<typeof Ionicons>['name']
	color?: string
	style?: StyleProp<TextStyle>
	children: React.ReactNode
}

export default function IconText({
	icon,
	color: givenColor,
	style,
	children,
}: IconTextProps) {
	const palette = usePalette()
	const color = givenColor ?? palette.icon

	return (
		<View style={styles.row}>
			<Ionicons name={icon} size={18} color={color} accessible={false} />
			<Text style={[styles.text, { color }, style]}>{children}</Text>
		</View>
	)
}

const styles = StyleSheet.create({
	row: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 6,
	},
	text: {
		flexShrink: 1,
		fontSize: 14,
		lineHeight: 20,
	},
})

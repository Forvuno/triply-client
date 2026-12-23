import { getCityColor } from '@/constants/Colors'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
	Image,
	StyleProp,
	StyleSheet,
	Text,
	View,
	ViewStyle,
} from 'react-native'

interface CityPhotoProps {
	// Left out, the frame has the brand colour
	city?: string
	imageUrl?: string | null
	style?: StyleProp<ViewStyle>
	children?: React.ReactNode
}

// The city's own colour stays visible when it has no photo or the photo fails to load.
export default function CityPhoto({
	city,
	imageUrl,
	style,
	children,
}: CityPhotoProps) {
	return (
		<View
			style={[
				styles.frame,
				{ backgroundColor: getCityColor(city) },
				style,
			]}
		>
			{!children && (
				<Text
					style={styles.initial}
					adjustsFontSizeToFit
					numberOfLines={1}
					accessible={false}
				>
					{city?.charAt(0)}
				</Text>
			)}
			{imageUrl && (
				<Image
					source={{ uri: imageUrl }}
					style={StyleSheet.absoluteFill}
					resizeMode="cover"
				/>
			)}
			{children}
		</View>
	)
}

interface PhotoLabelProps {
	imageUrl?: string | null
	style?: StyleProp<ViewStyle>
	children: React.ReactNode
}

// Darkens the photo behind white text. Without a photo the city's colour is dark enough.
export function PhotoLabel({ imageUrl, style, children }: PhotoLabelProps) {
	return (
		<LinearGradient
			colors={[
				'transparent',
				imageUrl ? 'rgba(0,0,0,0.72)' : 'transparent',
			]}
			locations={[0, 0.45]}
			style={style}
		>
			{children}
		</LinearGradient>
	)
}

const styles = StyleSheet.create({
	frame: {
		overflow: 'hidden',
	},
	initial: {
		margin: 'auto',
		fontSize: 30,
		fontWeight: '800',
		color: '#fff',
	},
})

import { BRAND_DARK } from '@/constants/Colors'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useState } from 'react'
import {
	Image,
	StyleProp,
	StyleSheet,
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

// Cities without a photo, or whose photo fails to load, share one drawing.
export default function CityPhoto({
	city,
	imageUrl,
	style,
	children,
}: CityPhotoProps) {
	const [failedUrl, setFailedUrl] = useState<string | null>()
	const hasPhoto = imageUrl && imageUrl !== failedUrl
	return (
		<View style={[styles.frame, style]}>
			{city && (
				<Image
					source={
						hasPhoto
							? { uri: imageUrl }
							: require('@/assets/images/city-fallback.png')
					}
					style={styles.photo}
					resizeMode="cover"
					onError={() => setFailedUrl(imageUrl)}
				/>
			)}
			{children}
		</View>
	)
}

interface PhotoLabelProps {
	// False on the brand colour, which is dark enough for white text
	shaded?: boolean
	style?: StyleProp<ViewStyle>
	children: React.ReactNode
}

// Darkens the photo behind white text.
export function PhotoLabel({ shaded = true, style, children }: PhotoLabelProps) {
	return (
		<LinearGradient
			colors={['transparent', shaded ? 'rgba(0,0,0,0.72)' : 'transparent']}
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
		backgroundColor: BRAND_DARK,
	},
	photo: {
		position: 'absolute',
		width: '100%',
		height: '100%',
	},
})

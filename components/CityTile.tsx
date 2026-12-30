import CityPhoto, { PhotoLabel } from '@/components/ui/CityPhoto'
import { BRAND, ON_COLOR } from '@/constants/Colors'
import { City } from '@/services/city/types'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

export const CITY_TILE_RATIO = 0.85

interface CityTileProps {
	city: City
	width: number
	onPress: () => void
	accessibilityLabel: string
	selected?: boolean
}

export default function CityTile({
	city,
	width,
	onPress,
	accessibilityLabel,
	selected = false,
}: CityTileProps) {
	return (
		<TouchableOpacity
			onPress={onPress}
			activeOpacity={0.8}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ selected }}
		>
			<CityPhoto
				city={city.name}
				imageUrl={city.imageUrl}
				style={[styles.tile, { width }]}
			>
				<PhotoLabel imageUrl={city.imageUrl} style={styles.label}>
					<Text style={styles.name}>{city.name}</Text>
					<Text style={styles.country}>{city.country.name}</Text>
				</PhotoLabel>
				{selected && (
					<View style={styles.check}>
						<Ionicons
							name="checkmark"
							size={20}
							color={ON_COLOR}
						/>
					</View>
				)}
			</CityPhoto>
		</TouchableOpacity>
	)
}

const styles = StyleSheet.create({
	tile: {
		aspectRatio: CITY_TILE_RATIO,
		borderRadius: 20,
		justifyContent: 'flex-end',
	},
	label: {
		paddingHorizontal: 14,
		paddingTop: 40,
		paddingBottom: 12,
	},
	name: {
		fontSize: 18,
		lineHeight: 24,
		fontWeight: '700',
		color: ON_COLOR,
	},
	country: {
		fontSize: 14,
		lineHeight: 18,
		color: ON_COLOR,
	},
	check: {
		position: 'absolute',
		top: 10,
		right: 10,
		width: 32,
		height: 32,
		borderRadius: 16,
		borderWidth: 2,
		borderColor: ON_COLOR,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: BRAND,
	},
})

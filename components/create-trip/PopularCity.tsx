import CityTile from '@/components/CityTile'
import { SCREEN_PADDING } from '@/components/ui/PhotoScreen'
import { themedStyles } from '@/hooks/usePalette'
import { useStrings } from '@/i18n'
import { City } from '@/services/city/types'
import React from 'react'
import { ScrollView, Text, View } from 'react-native'

interface CityWithCriteria {
	city: City
	data: {
		budget: number
		duration: number
		criterias: any[]
	}
}

interface PopularCitiesProps {
	popularCities: City[]
	selectedCities: CityWithCriteria[]
	isSearching: boolean
	hasSearched: boolean
	searchQuery: string
	searchResults: City[]
	onCitySelect: (city: City) => void
}

export default function PopularCities({
	popularCities,
	selectedCities,
	isSearching,
	hasSearched,
	searchQuery,
	searchResults,
	onCitySelect,
}: PopularCitiesProps) {
	const styles = useStyles()
	const t = useStrings()
	// Only show popular destinations when not searching or when search returns no results
	const shouldShow =
		popularCities.length > 0 &&
		((!isSearching && !hasSearched && searchQuery.trim().length === 0) ||
			searchResults?.length === 0)

	if (!shouldShow) {
		return null
	}

	return (
		<View>
			<Text style={styles.sectionTitle} accessibilityRole="header">
				{t.popularDestinations}
			</Text>
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				keyboardShouldPersistTaps="handled"
				style={styles.scroll}
				contentContainerStyle={styles.cities}
			>
				{popularCities.map((city) => (
					<CityTile
						key={city.id}
						city={city}
						width={170}
						selected={selectedCities.some(
							(sc) => sc.city.id === city.id,
						)}
						onPress={() => onCitySelect(city)}
						accessibilityLabel={`${city.name}, ${city.country.name}`}
					/>
				))}
			</ScrollView>
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	sectionTitle: {
		marginBottom: 16,
		fontSize: 22,
		fontWeight: '700',
		letterSpacing: -0.3,
		color: palette.text,
	},
	scroll: {
		marginHorizontal: -SCREEN_PADDING,
	},
	cities: {
		gap: 12,
		paddingHorizontal: SCREEN_PADDING,
	},
}))

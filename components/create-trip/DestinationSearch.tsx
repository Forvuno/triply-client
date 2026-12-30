import CityPhoto from '@/components/ui/CityPhoto'
import SearchBar from '@/components/ui/SearchBar'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { City } from '@/services/city/types'
import { Ionicons } from '@expo/vector-icons'
import React from 'react'
import {
	ActivityIndicator,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'

interface CityWithCriteria {
	city: City
	data: {
		budget: number
		duration: number
		criterias: any[]
	}
}

interface DestinationSearchProps {
	searchQuery: string
	onSearchQueryChange: (query: string) => void
	onSearch: () => void
	hasSearched: boolean
	isSearching: boolean
	searchResults: City[]
	selectedCities: CityWithCriteria[]
	onCitySelect: (city: City) => void
}

export default function DestinationSearch({
	searchQuery,
	onSearchQueryChange,
	onSearch,
	hasSearched,
	isSearching,
	searchResults,
	selectedCities,
	onCitySelect,
}: DestinationSearchProps) {
	const palette = usePalette()
	const styles = useStyles()
	return (
		<View>
			<SearchBar
				value={searchQuery}
				onChangeText={onSearchQueryChange}
				onSubmitEditing={onSearch}
				onSearchPress={onSearch}
				placeholder="Search for a city"
				placeholderTextColor={palette.icon}
				accessibilityLabel="Search for a city"
				autoCapitalize="words"
				returnKeyType="search"
				variant="filled"
				size="large"
				containerStyle={styles.searchBar}
			/>

			{(hasSearched || !!searchQuery) &&
				(isSearching ? (
					<ActivityIndicator
						style={styles.loading}
						color={palette.primary}
						accessibilityLabel="Searching"
					/>
				) : searchResults.length > 0 ? (
					searchResults.map((city) => {
						const isSelected = selectedCities.some(
							(sc) => sc.city.id === city.id,
						)
						return (
							<TouchableOpacity
								key={city.id}
								style={styles.result}
								onPress={() => onCitySelect(city)}
								accessibilityRole="button"
								accessibilityLabel={`${city.name}, ${city.country.name}`}
								accessibilityState={{ selected: isSelected }}
							>
								<CityPhoto
									city={city.name}
									imageUrl={city.imageUrl}
									style={styles.resultPhoto}
								/>
								<View style={styles.resultText}>
									<Text style={styles.cityName}>
										{city.name}
									</Text>
									<Text style={styles.secondaryText}>
										{city.country.name}, population{' '}
										{city.population.toLocaleString('en-US')}
									</Text>
								</View>
								<Ionicons
									name={isSelected ? 'checkmark' : 'add'}
									size={24}
									color={palette.primary}
								/>
							</TouchableOpacity>
						)
					})
				) : hasSearched ? (
					<Text style={[styles.secondaryText, styles.noResults]}>
						No cities found for &quot;{searchQuery}&quot;
					</Text>
				) : null)}
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	searchBar: {
		borderColor: palette.icon,
		backgroundColor: palette.background,
	},
	loading: {
		marginTop: 24,
	},
	result: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 14,
		marginTop: 12,
	},
	resultPhoto: {
		width: 72,
		height: 72,
		borderRadius: 16,
	},
	resultText: {
		flex: 1,
	},
	cityName: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	secondaryText: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	noResults: {
		marginTop: 16,
	},
}))

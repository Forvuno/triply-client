import { SCREEN_PADDING } from '@/components/ui/PhotoScreen';
import ScreenHeader from '@/components/ui/ScreenHeader';
import { themedStyles, usePalette, useTheme } from '@/hooks/usePalette';
import { getLocale, useLanguage, useStrings } from '@/i18n';
import { cityService } from '@/services/city/service';
import { Logger } from '@/services/logger';
import { recommendationService } from '@/services/recommendation/service';
import { Criteria } from '@/services/recommendation/types';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
	Alert,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	Text,
	TouchableOpacity,
	View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CriteriaModal from '../components/CriteriaModal';
import DestinationSearch from '../components/create-trip/DestinationSearch';
import CreateTripPlanOverview from '../components/create-trip/PlanOverview';
import PopularCities from '../components/create-trip/PopularCity';
import PredefinedRouteModal from '../components/create-trip/PredefinedRouteModal';
import {
	CityWithCriteria,
	toDestination,
	useTripContext,
} from '../contexts/TripContext';
import { City } from '../services/city/types';
import { tripService } from '../services/trip/service';
import { PredefinedRoute } from '../services/trip/types';

const MAX_TRIP_CITIES = 5

interface CriteriaModalState {
	visible: boolean
	city: City | null
	initialData?: {
		budget: number
		duration: number
		criterias: Criteria[]
	}
}

export default function CreateTripScreen() {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const language = useLanguage()
	const theme = useTheme()
	const {
		selectedCities,
		tripStartDate,
		setTripStartDate,
		addCity,
		removeCity,
		reorderCities,
		selectedCity,
		setSelectedCity,
		setSelectedCities,
	} = useTripContext()

	const [searchQuery, setSearchQuery] = useState('')
	const [popularCities, setPopularCities] = useState<City[]>([])
	const [searchResults, setSearchResults] = useState<City[]>([])
	const [recommendationCriterias, setRecommendationCriterias] = useState<
		Criteria[]
	>([])
	const [criteriaModal, setCriteriaModal] = useState<CriteriaModalState>({
		visible: false,
		city: null,
	})
	const [pendingSelectedCity, setPendingSelectedCity] = useState<City | null>(
		null,
	)
	const [isSearching, setIsSearching] = useState(false)
	const [hasSearched, setHasSearched] = useState(false)
	const [showDatePicker, setShowDatePicker] = useState(false)
	const [isFinalizing, setIsFinalizing] = useState(false)
	// Ready-made routes still to be asked about, one city at a time
	const [routeOffers, setRouteOffers] = useState<PredefinedRoute[]>([])
	const acceptedRoutes = useRef<PredefinedRoute[]>([])
	const router = useRouter()
	const isMounted = useRef(true)
	const handledSelectedCityId = useRef<number | null>(null)

	useEffect(() => {
		isMounted.current = true
		return () => {
			isMounted.current = false
		}
	}, [])

	const tripDuration = useMemo(() => {
		if (selectedCities.length === 0) {
			return null
		}
		return selectedCities.reduce((total, cityWithCriteria) => {
			const duration = cityWithCriteria.data.duration
			return total + (Number.isFinite(duration) ? duration : 0)
		}, 0)
	}, [selectedCities])

	const handleSearch = useCallback(async () => {
		if (searchQuery.trim()) {
			setIsSearching(true)
			setHasSearched(true)
			try {
				const response = await cityService.searchCities(
					searchQuery.trim(),
				)
				setSearchResults(response.cities)
			} catch (error) {
				console.error('Error searching cities:', error)
				setSearchResults([])
			} finally {
				setIsSearching(false)
			}
		}
	}, [searchQuery])

	useEffect(() => {
		loadPopularCities()
		loadActivityOptions()
	}, [language])

	useEffect(() => {
		if (selectedCity) {
			if (handledSelectedCityId.current === selectedCity.id) {
				return
			}
			// Prevent duplicate handling when effects replay (e.g., StrictMode mount checks)
			handledSelectedCityId.current = selectedCity.id
			setPendingSelectedCity(selectedCity)
			setSelectedCity(null) // Clear global selection so fresh visits stay clean
		} else {
			handledSelectedCityId.current = null
		}
	}, [selectedCity, setSelectedCity])

	useEffect(() => {
		if (pendingSelectedCity) {
			setCriteriaModal({
				visible: true,
				city: pendingSelectedCity,
			})
			setPendingSelectedCity(null)
		}
	}, [pendingSelectedCity])

	const loadActivityOptions = async () => {
		try {
			const criterias =
				await recommendationService.getRecommendationCriterias()

			criterias.map((c) => {
				c.name = c.name.replaceAll('_', ' ')
				return c
			})

			setRecommendationCriterias(criterias)
		} catch (error) {
			Logger.error('Error loading activity options:', error)
			// Fallback to empty array or default activities
			setRecommendationCriterias([])
		}
	}

	useEffect(() => {
		const delayedSearch = setTimeout(() => {
			if (searchQuery.trim() && searchQuery.length > 2) {
				handleSearch()
			} else if (searchQuery.length === 0) {
				setSearchResults([])
				setHasSearched(false)
			}
		}, 500)

		return () => clearTimeout(delayedSearch)
	}, [searchQuery, handleSearch])

	const loadPopularCities = async () => {
		try {
			const cities = await cityService.getPopularCities()
			setPopularCities(cities)
		} catch (error) {
			console.error('Error loading popular cities:', error)
		}
	}

	const handleCitySelect = (city: City) => {
		const isAlreadySelected = selectedCities.some(
			(sc) => sc.city.id === city.id,
		)

		if (isAlreadySelected) {
			// Remove city from selection
			removeCity(city.id)
		} else {
			if (selectedCities.length >= MAX_TRIP_CITIES) {
				Alert.alert(
					t.create.cityLimit,
					t.create.cityLimitText(MAX_TRIP_CITIES),
				)
				return
			}
			// Open criteria modal for new city
			setCriteriaModal({ visible: true, city })
		}
	}

	const handleCitiesReorder = (reorderedCities: CityWithCriteria[]) => {
		reorderCities(reorderedCities)
	}

	const handleCityEdit = (cityWithCriteria: CityWithCriteria) => {
		setCriteriaModal({
			visible: true,
			city: cityWithCriteria.city,
			initialData: cityWithCriteria.data,
		})
	}

	const addCityWithCriteria = (
		city: City,
		data: {
			budget: string
			duration: string
			criterias: Criteria[]
		},
	) => {
		const existingIndex = selectedCities.findIndex((c) => c.city.id === city.id)
		if (existingIndex === -1 && selectedCities.length >= MAX_TRIP_CITIES) {
			Alert.alert(
				t.create.cityLimit,
				t.create.cityLimitText(MAX_TRIP_CITIES),
			)
			return
		}

		const newCityWithCriteria: CityWithCriteria = {
			city,
			data: {
				// Budgets are stored in whole dollars
				budget: Math.round(parseFloat(data.budget)) || 0,
				duration: parseInt(data.duration) || 1,
				criterias: data.criterias,
			},
		}

		if (existingIndex >= 0) {
			const updatedCities = [...selectedCities]
			updatedCities[existingIndex] = newCityWithCriteria
			setSelectedCities(updatedCities)
		} else {
			addCity(newCityWithCriteria)
		}

		setCriteriaModal({ visible: false, city: null })
		setSearchResults([])
		setSearchQuery('')
	}

	const handleFinalizeTripSelection = async () => {
		if (isFinalizing) {
			return
		}
		if (!tripStartDate) {
			Alert.alert(t.create.missing, t.create.missingDate)
			return
		}

		if (selectedCities.length === 0) {
			Alert.alert(t.create.noCity, t.create.noCityText)
			return
		}

		setIsFinalizing(true)
		acceptedRoutes.current = []
		const offers = await tripService.matchPredefinedRoutes(
			selectedCities.map(toDestination),
		)
		// The user went back while the routes were loading
		if (!isMounted.current) return

		if (offers.length > 0) {
			setIsFinalizing(false)
			setRouteOffers(offers)
		} else {
			await startTrip()
		}
	}

	const handleRouteAnswer = (accepted: boolean) => {
		const [route, ...remaining] = routeOffers
		if (accepted) {
			acceptedRoutes.current.push(route)
		}
		setRouteOffers(remaining)
		if (remaining.length === 0) {
			startTrip()
		}
	}

	const startTrip = async () => {
		try {
			setIsFinalizing(true)
			const cities = selectedCities.map(({ city, data }) => ({
				city,
				data: {
					...data,
					predefinedRouteId: acceptedRoutes.current.find(
						(route) => route.cityId === city.id,
					)?.id,
				},
			}))
			setSelectedCities(cities)

			const primaryCity = cities[0].city
			const storageData = {
				tripStartDate: formatDateForStorage(tripStartDate),
				selectedCitiesWithCriteria: cities,
				selectedCityId: primaryCity.id.toString(),
				selectedCityName: primaryCity.name,
				selectedCountryId: primaryCity.countryId.toString(),
				selectedCountryName: primaryCity.country.name,
			}

			await AsyncStorage.setItem(
				'createTripData',
				JSON.stringify(storageData),
			)

			// Navigate to loading screen which will handle the trip creation
			router.push('/trip-loading')
		} catch (error) {
			Logger.error('Error storing cities data:', error)
			Alert.alert(t.error, t.create.failed)
		} finally {
			if (isMounted.current) {
				setIsFinalizing(false)
			}
		}
	}

	const formatDateForDisplay = (date: Date | null): string => {
		if (!date) return t.create.selectDate
		return date.toLocaleDateString(getLocale(), {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		})
	}

	const formatDateForStorage = (date: Date): string => {
		return date.toISOString().split('T')[0] // YYYY-MM-DD format
	}

	const handleStartDateChange = (event: any, selectedDate?: Date) => {
		if (Platform.OS === 'android') {
			setShowDatePicker(false)
		}
		if (selectedDate) {
			setTripStartDate(selectedDate)
		}
	}

	const handleBackPress = () => {
		router.replace('/home')
	}

	return (
		<SafeAreaView style={styles.container} edges={['top']}>
			<KeyboardAvoidingView
				behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
				style={styles.keyboardAvoid}
			>
				<ScreenHeader title={t.planTrip} onBack={handleBackPress} />

				<ScrollView
					// The trip must not change while its routes are looked up
					pointerEvents={isFinalizing ? 'none' : 'auto'}
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
				>
					<View>
						<TouchableOpacity
							style={styles.dateButton}
							onPress={() => setShowDatePicker(!showDatePicker)}
							activeOpacity={0.7}
							accessibilityRole="button"
							accessibilityState={{ expanded: showDatePicker }}
						>
							<View>
								<Text style={styles.dateLabel}>
									{t.create.startDate}
								</Text>
								<Text style={styles.dateValue}>
									{formatDateForDisplay(tripStartDate)}
								</Text>
							</View>
							<Ionicons
								name="calendar-outline"
								size={24}
								color={palette.primary}
							/>
						</TouchableOpacity>

						{showDatePicker && (
							<View style={styles.datePickerContainer}>
								<DateTimePicker
									value={tripStartDate}
									mode="date"
									locale={getLocale()}
									display={
										Platform.OS === 'ios'
											? 'spinner'
											: 'default'
									}
									themeVariant={theme}
									textColor={palette.text}
									onValueChange={handleStartDateChange}
									onDismiss={() => setShowDatePicker(false)}
									minimumDate={new Date()}
								/>
							</View>
						)}
					</View>

					{/* Destination Search */}
					<DestinationSearch
						searchQuery={searchQuery}
						onSearchQueryChange={setSearchQuery}
						onSearch={handleSearch}
						hasSearched={hasSearched}
						isSearching={isSearching}
						searchResults={searchResults}
						selectedCities={selectedCities}
						onCitySelect={handleCitySelect}
					/>

					{/* Popular Destinations */}
					<PopularCities
						popularCities={popularCities}
						selectedCities={selectedCities}
						isSearching={isSearching}
						hasSearched={hasSearched}
						searchQuery={searchQuery}
						searchResults={searchResults}
						onCitySelect={handleCitySelect}
					/>

					{/* Trip plan overview */}
					<CreateTripPlanOverview
						selectedCities={selectedCities}
						tripStartDate={tripStartDate}
						tripDuration={tripDuration}
						onCitySelect={handleCitySelect}
						onCityEdit={handleCityEdit}
						onFinalizeTripSelection={handleFinalizeTripSelection}
						formatDateForDisplay={formatDateForDisplay}
						onCitiesReorder={handleCitiesReorder}
						maxCities={MAX_TRIP_CITIES}
						isFinalizing={isFinalizing}
					/>
				</ScrollView>
			</KeyboardAvoidingView>

			{/* Criteria Modal - Isolated outside of other containers */}
			<CriteriaModal
				visible={criteriaModal.visible}
				city={criteriaModal.city}
				criterias={recommendationCriterias}
				initialData={criteriaModal.initialData}
				onClose={() => setCriteriaModal({ visible: false, city: null })}
				onSubmit={addCityWithCriteria}
			/>

			<PredefinedRouteModal
				route={routeOffers[0]}
				city={
					selectedCities.find(
						({ city }) => city.id === routeOffers[0]?.cityId,
					)?.city
				}
				criterias={recommendationCriterias}
				onAnswer={handleRouteAnswer}
				onClose={() => setRouteOffers([])}
			/>
		</SafeAreaView>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flex: 1,
		backgroundColor: palette.backgroundSecondary,
	},
	keyboardAvoid: {
		flex: 1,
	},
	content: {
		gap: 32,
		paddingHorizontal: SCREEN_PADDING,
		paddingTop: 16,
		paddingBottom: 48,
	},
	dateButton: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		padding: 16,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: palette.secondary,
		backgroundColor: palette.background,
	},
	dateLabel: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	dateValue: {
		fontSize: 18,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	datePickerContainer: {
		alignItems: 'center',
		marginTop: 8,
	},
}))

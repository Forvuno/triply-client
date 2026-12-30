import ChooseStopModal from '@/components/trip/ChooseStopModal'
import { DayCard } from '@/components/trip/DayCard'
import { TripMap } from '@/components/trip/TripMap'
import Button from '@/components/ui/Button'
import CityPhoto from '@/components/ui/CityPhoto'
import PhotoScreen, { SCREEN_PADDING } from '@/components/ui/PhotoScreen'
import { useTripContext } from '@/contexts/TripContext'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { getErrorText, getStrings, useLanguage, useStrings } from '@/i18n'
import { Logger } from '@/services/logger'
import { tripService } from '@/services/trip/service'
import { FoodPlace, Place, StopType, TripDetails } from '@/services/trip/types'
import { formatDateRange, parseDateOnly } from '@/utils/date'
import { getStoreUrl } from '@/utils/store-links'
import * as Linking from 'expo-linking'
import {
	RelativePathString,
	useLocalSearchParams,
	useRouter,
} from 'expo-router'
import * as StoreReview from 'expo-store-review'
import React, { useCallback, useEffect, useState } from 'react'
import {
	ActivityIndicator,
	Alert,
	BackHandler,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'

const openStore = async () => {
	await Linking.openURL(getStoreUrl())
}

export default function TripDetailsScreen() {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const language = useLanguage()
	const router = useRouter()
	const { tripId, from } = useLocalSearchParams<{
		tripId?: string
		from?: any
	}>()
	const {
		tripDetails: contextTripDetails,
		setTripDetails: setContextTripDetails,
		clearTripData,
	} = useTripContext()
	const [tripDetails, setTripDetails] = useState<TripDetails | null>(null)
	const [selectedCityIndex, setSelectedCityIndex] = useState(0)
	const [isLoading, setIsLoading] = useState(true)
	// With a type, a stop is added to the day of `stop`; without one, `stop` is replaced
	const [choosing, setChoosing] = useState<{
		stop: Place | FoodPlace
		addType?: StopType
	}>()
	const [removingId, setRemovingId] = useState<string>()
	const hasShownStorePromptRef = React.useRef(false)
	const isNavigatingAwayRef = React.useRef(false)

	const handleBackNavigation = useCallback(() => {
		isNavigatingAwayRef.current = true

		if (
			typeof from === 'string' &&
			from.trim().length > 0 &&
			from !== '/create-trip'
		) {
			clearTripData()
			router.replace(from.trim() as RelativePathString)
			return
		}

		clearTripData()
		router.replace('/home' as RelativePathString)
	}, [clearTripData, from, router])

	useEffect(() => {
		const backHandler = BackHandler.addEventListener(
			'hardwareBackPress',
			() => {
				handleBackNavigation()
				return true
			},
		)

		return () => backHandler.remove()
	}, [handleBackNavigation])

	useEffect(() => {
		let isMounted = true

		const loadTripDetails = async () => {
			if (isNavigatingAwayRef.current) {
				return
			}

			if (!tripId && !contextTripDetails) {
				Logger.log(
					'No tripId or context trip details available, skipping load',
				)
				return
			}

			try {
				if (tripId) {
					if (!isMounted) return
					const details = await tripService.getTripById(tripId)
					if (!isMounted) return

					if (
						!details ||
						!details.cities ||
						details.cities.length === 0
					) {
						throw new Error('Invalid trip data received from API')
					}

					setTripDetails(details)
				} else if (contextTripDetails) {
					// Use context data if no tripId (coming from create-trip)
					Logger.log('Using trip details from context')
					setTripDetails(contextTripDetails)
				}
			} catch (error) {
				if (!isMounted) return
				Logger.error('Error loading trip details:', error)
				Alert.alert(
					getStrings().error,
					getStrings().trip.loadFailed,
					[
						{
							text: getStrings().ok,
							onPress: () => router.replace('/home'),
						},
					],
				)
			} finally {
				if (isMounted) {
					setIsLoading(false)
				}
			}
		}

		loadTripDetails()

		return () => {
			isMounted = false
		}
	}, [tripId, contextTripDetails, router, language])

	useEffect(() => {
		if (isLoading || !tripDetails || hasShownStorePromptRef.current) {
			return
		}

		if (from !== '/create-trip') {
			return
		}

		hasShownStorePromptRef.current = true
		const promptTimer = setTimeout(() => {
			Alert.alert(
				getStrings().trip.like,
				getStrings().trip.likeText,
				[
					{
						text: getStrings().trip.no,
						style: 'cancel',
					},
					{
						text: getStrings().trip.yes,
						onPress: async () => {
							try {
								const canRequestReview =
									await StoreReview.hasAction()

								if (canRequestReview) {
									await StoreReview.requestReview()
									return
								}

								await openStore()
							} catch (error) {
								Logger.error(
									'Failed to request native review:',
									error,
								)
								openStore().catch((fallbackError) => {
									Logger.error(
										'Failed to open store fallback:',
										fallbackError,
									)
								})
							}
						},
					},
				],
			)
		}, 10 * 1000)

		return () => clearTimeout(promptTimer)
	}, [from, isLoading, tripDetails])

	const handleChanged = (updated: TripDetails) => {
		// The trip was cleared while the change was being saved
		if (isNavigatingAwayRef.current) return

		setTripDetails(updated)
		// Otherwise a trip that was just created would load its old stops again
		if (contextTripDetails) setContextTripDetails(updated)
		setChoosing(undefined)
	}

	const removeStop = async (tripToChange: string, stopId: string) => {
		setRemovingId(stopId)
		try {
			handleChanged(await tripService.removeStop(tripToChange, stopId))
		} catch (error: any) {
			Alert.alert(t.error, getErrorText(error, t.trip.removeFailed))
		} finally {
			setRemovingId(undefined)
		}
	}

	if (isLoading) {
		return (
			<View style={styles.container}>
				<ActivityIndicator
					size="large"
					color={palette.primary}
					accessibilityLabel={t.loading}
				/>
			</View>
		)
	}

	const selectedCity = tripDetails?.cities?.[selectedCityIndex]

	if (!tripDetails || !selectedCity?.days) {
		return (
			<PhotoScreen
				heroHeight={360}
				title={t.trip.unavailable}
				subtitle={t.trip.unavailableText}
			>
				<Button
					title={t.goHome}
					size="large"
					onPress={() => router.replace('/home')}
				/>
			</PhotoScreen>
		)
	}

	const { cities } = tripDetails
	const { cityName, imageUrl, days } = selectedCity

	const confirmRemove = ({ id, name }: Place | FoodPlace) => {
		Alert.alert(t.trip.removeStop(name), t.trip.removeText, [
			{ text: t.cancel, style: 'cancel' },
			{
				text: t.trip.remove,
				style: 'destructive',
				onPress: () => id && removeStop(tripDetails.id, id),
			},
		])
	}

	return (
		<PhotoScreen
			city={cityName}
			imageUrl={imageUrl}
			heroHeight={imageUrl ? 360 : 280}
			title={`${cityName}, ${t.days(days.length)}`}
			subtitle={
				days.length > 0
					? formatDateRange(days[0].date, days[days.length - 1].date)
					: undefined
			}
			onBack={handleBackNavigation}
		>
			{cities.length > 1 && (
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					style={styles.cityTabsScroll}
					contentContainerStyle={styles.cityTabs}
				>
					{cities.map((city, index) => {
						const isSelected = selectedCityIndex === index
						return (
							<TouchableOpacity
								key={index}
								style={[
									styles.cityTab,
									isSelected && styles.cityTabSelected,
								]}
								onPress={() => setSelectedCityIndex(index)}
								accessibilityRole="tab"
								accessibilityLabel={city.cityName}
								accessibilityState={{ selected: isSelected }}
							>
								<CityPhoto
									city={city.cityName}
									imageUrl={city.imageUrl}
									style={styles.cityTabPhoto}
								/>
								<Text
									style={[
										styles.cityTabText,
										isSelected &&
											styles.cityTabTextSelected,
									]}
								>
									{city.cityName}
								</Text>
							</TouchableOpacity>
						)
					})}
				</ScrollView>
			)}
			<TripMap cities={cities} selectedCityIndex={selectedCityIndex} />
			{days.map((day, index) => (
				<DayCard
					key={`${selectedCityIndex}-${day.day}`}
					dayItinerary={day}
					editing={{
						onReplace: (stop) => setChoosing({ stop }),
						onRemove: confirmRemove,
						onAdd: (addType, stop) =>
							setChoosing({ stop, addType }),
						removingId,
					}}
					dayDate={parseDateOnly(day.date)}
					isFirst={index === 0}
				/>
			))}
			{choosing?.stop.id && (
				<ChooseStopModal
					tripId={tripDetails.id}
					stopId={choosing.stop.id}
					addType={choosing.addType}
					title={
						choosing.addType === 'place'
							? t.trip.addPlace
							: choosing.addType === 'food'
								? t.trip.addRestaurant
								: choosing.stop.name
					}
					city={cityName}
					imageUrl={imageUrl}
					onChanged={handleChanged}
					onClose={() => setChoosing(undefined)}
				/>
			)}
		</PhotoScreen>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flex: 1,
		justifyContent: 'center',
		backgroundColor: palette.backgroundSecondary,
	},
	cityTabsScroll: {
		marginHorizontal: -SCREEN_PADDING,
		marginBottom: 16,
	},
	cityTabs: {
		gap: 8,
		paddingHorizontal: SCREEN_PADDING,
	},
	cityTab: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 10,
		minHeight: 48,
		paddingLeft: 6,
		paddingRight: 16,
		borderRadius: 24,
		borderWidth: 1,
		borderColor: palette.secondary,
		backgroundColor: palette.background,
	},
	cityTabSelected: {
		borderColor: palette.text,
		backgroundColor: palette.text,
	},
	cityTabPhoto: {
		width: 36,
		height: 36,
		borderRadius: 18,
	},
	cityTabText: {
		fontSize: 16,
		fontWeight: '600',
		color: palette.text,
	},
	cityTabTextSelected: {
		color: palette.background,
	},
}))

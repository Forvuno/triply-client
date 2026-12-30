import Button from '@/components/ui/Button'
import CityPhoto, { PhotoLabel } from '@/components/ui/CityPhoto'
import IconText from '@/components/ui/IconText'
import { SCREEN_PADDING } from '@/components/ui/PhotoScreen'
import ScreenHeader from '@/components/ui/ScreenHeader'
import { ON_COLOR } from '@/constants/Colors'
import { useTripContext } from '@/contexts/TripContext'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { Logger } from '@/services/logger'
import { tripService } from '@/services/trip/service'
import { MyTrip } from '@/services/trip/types'
import { formatDateRange } from '@/utils/date'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import {
	ActivityIndicator,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function MyTripsScreen() {
	const palette = usePalette()
	const styles = useStyles()
	const [trips, setTrips] = useState<MyTrip[]>([])
	const [loading, setLoading] = useState(true)
	const router = useRouter()
	const { clearTripData } = useTripContext()

	useEffect(() => {
		loadMyTrips()
	}, [])

	const loadMyTrips = async () => {
		try {
			setLoading(true)
			const myTrips = await tripService.getMyTrips()
			setTrips(myTrips)
		} catch (error) {
			Logger.error('Error loading my trips:', error)
		} finally {
			setLoading(false)
		}
	}

	const handleTripPress = (tripId: string) => {
		router.push({
			pathname: '/trip-details',
			params: { tripId, from: 'my-trips' },
		})
	}

	const handlePlanNewTrip = () => {
		clearTripData()
		router.replace('/create-trip')
	}

	const getCityNames = (trip: MyTrip) => {
		return trip.cities.map((city) => city.cityName).join(', ')
	}

	return (
		<SafeAreaView style={styles.container} edges={['top']}>
			<ScreenHeader
				title="My trips"
				onBack={() => router.replace('/home')}
			/>

			{loading ? (
				<View style={styles.centered}>
					<ActivityIndicator
						size="large"
						color={palette.primary}
						accessibilityLabel="Loading"
					/>
				</View>
			) : (
				<ScrollView
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}
				>
					{trips.length === 0 ? (
						<View style={styles.empty}>
							<Ionicons
								name="airplane-outline"
								size={64}
								color={palette.icon}
							/>
							<Text style={styles.emptyTitle}>No trips yet</Text>
							<Text style={styles.emptyText}>
								Trips you plan will show up here.
							</Text>
							<Button
								title="Plan a trip"
								size="large"
								onPress={handlePlanNewTrip}
							/>
						</View>
					) : (
						trips.map((trip) => (
							<TouchableOpacity
								key={trip.id}
								onPress={() => handleTripPress(trip.id)}
								activeOpacity={0.8}
								accessibilityRole="button"
							>
								<CityPhoto
									city={trip.cities[0]?.cityName}
									imageUrl={trip.cities[0]?.imageUrl}
									style={styles.trip}
								>
									<PhotoLabel
										imageUrl={trip.cities[0]?.imageUrl}
										style={styles.tripText}
									>
										<Text style={styles.cityNames}>
											{getCityNames(trip)}
										</Text>
										<IconText
											icon="calendar-outline"
											color={ON_COLOR}
											style={styles.dates}
										>
											{formatDateRange(
												trip.startDate,
												trip.endDate,
											)}
											, {trip.endDate.slice(0, 4)}
										</IconText>
										<View style={styles.facts}>
											<IconText
												icon="time-outline"
												color={ON_COLOR}
											>
												{trip.totalDuration}{' '}
												{trip.totalDuration === 1
													? 'day'
													: 'days'}
											</IconText>
											<IconText
												icon="cash-outline"
												color={ON_COLOR}
											>
												$
												{trip.totalBudget.toLocaleString(
													'en-US',
												)}
											</IconText>
											<IconText
												icon="location-outline"
												color={ON_COLOR}
											>
												{trip.visitPlaceCounts || 0}{' '}
												{trip.visitPlaceCounts === 1
													? 'place'
													: 'places'}
											</IconText>
										</View>
									</PhotoLabel>
								</CityPhoto>
							</TouchableOpacity>
						))
					)}
				</ScrollView>
			)}
		</SafeAreaView>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flex: 1,
		backgroundColor: palette.backgroundSecondary,
	},
	centered: {
		flex: 1,
		justifyContent: 'center',
	},
	content: {
		gap: 12,
		paddingHorizontal: SCREEN_PADDING,
		paddingTop: 8,
		paddingBottom: 48,
	},
	empty: {
		alignItems: 'center',
		paddingVertical: 80,
	},
	emptyTitle: {
		marginTop: 20,
		marginBottom: 8,
		fontSize: 24,
		fontWeight: '700',
		color: palette.text,
	},
	emptyText: {
		marginBottom: 32,
		fontSize: 16,
		lineHeight: 24,
		color: palette.icon,
	},
	trip: {
		minHeight: 210,
		borderRadius: 20,
		justifyContent: 'flex-end',
	},
	tripText: {
		paddingHorizontal: 18,
		paddingTop: 48,
		paddingBottom: 16,
	},
	cityNames: {
		fontSize: 24,
		lineHeight: 30,
		fontWeight: '800',
		letterSpacing: -0.4,
		marginBottom: 4,
		color: ON_COLOR,
	},
	dates: {
		fontSize: 16,
		lineHeight: 22,
		fontWeight: '600',
	},
	facts: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		columnGap: 16,
		marginTop: 4,
	},
}))

import CityTile, { CITY_TILE_RATIO } from '@/components/CityTile'
import Button from '@/components/ui/Button'
import CityPhoto from '@/components/ui/CityPhoto'
import PhotoScreen, {
	SCREEN_PADDING,
	useTopInset,
} from '@/components/ui/PhotoScreen'
import { useTripContext } from '@/contexts/TripContext'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import {
	formatMoney,
	getLanguage,
	setLanguage,
	type Strings,
	useLanguage,
	useStrings,
} from '@/i18n'
import { authService } from '@/services/auth/service'
import { cityService } from '@/services/city/service'
import { City } from '@/services/city/types'
import { Logger } from '@/services/logger'
import { profileService } from '@/services/profile/service'
import { Profile } from '@/services/profile/types'
import { tripService } from '@/services/trip/service'
import { TripOverview } from '@/services/trip/types'
import { formatDateRange, parseDateOnly } from '@/utils/date'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import {
	ActivityIndicator,
	Alert,
	Pressable,
	StyleSheet,
	Text,
	TouchableOpacity,
	useWindowDimensions,
	View,
} from 'react-native'

const GRID_GAP = 12

const getDaysLeft = (startDate: string) =>
	Math.round(
		(parseDateOnly(startDate).getTime() - new Date().setHours(0, 0, 0, 0)) /
			86_400_000,
	)

const formatRoute = (trip: TripOverview, t: Strings) =>
	trip.totalDestinations > 1
		? t.fromTo(trip.firstDestination, trip.lastDestination)
		: trip.firstDestination

const formatTripFacts = (trip: TripOverview, t: Strings) => {
	const length =
		trip.totalDestinations > 1
			? t.cities(trip.totalDestinations)
			: t.days(trip.totalDuration)
	return `${formatDateRange(trip.startDate, trip.endDate)}, ${length}, ${formatMoney(trip.totalBudget)}`
}

export default function HomeScreen() {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const language = useLanguage()
	const [profile, setProfile] = useState<Profile | null>(null)
	const [loading, setLoading] = useState(true)
	const [showProfileMenu, setShowProfileMenu] = useState(false)
	const [popularCities, setPopularCities] = useState<City[] | null>(null)
	const [citiesFailed, setCitiesFailed] = useState(false)
	const [upcomingTrips, setUpcomingTrips] = useState<TripOverview[]>([])
	const { setSelectedCity, clearTripData } = useTripContext()
	const router = useRouter()
	const { width } = useWindowDimensions()
	const topInset = useTopInset()
	const userLoad = useRef<Promise<void> | null>(null)

	const loadUserData = async () => {
		try {
			const profile = await profileService.getInfo()
			await profileService.storeData(profile)
			setProfile(profile)
		} catch (error) {
			console.error('Error loading user data:', error)
			try {
				await authService.logout()
				router.replace('/login' as any)
			} catch (error) {
				console.error('Logout error:', error)
			}
		}
	}

	const loadPopularCities = async () => {
		try {
			const cities = await cityService.getPopularCities()
			// The language was changed again while this was loading
			if (language !== getLanguage()) return
			setPopularCities(cities)
		} catch (error) {
			Logger.error('Error loading popular cities:', error)
			setCitiesFailed(true)
		}
	}

	const loadUpcomingTrips = async () => {
		try {
			const trips = await tripService.getTripsOverview()
			if (language !== getLanguage()) return
			setUpcomingTrips(trips)
		} catch (error) {
			Logger.error('Error loading upcoming trips:', error)
		}
	}

	// City names come from the server in the current language
	useEffect(() => {
		loadPopularCities()
		userLoad.current ??= loadUserData()
		// The headline depends on both, so wait for both instead of swapping it on screen.
		Promise.all([userLoad.current, loadUpcomingTrips()]).finally(() =>
			setLoading(false),
		)
	}, [language])

	const handlePlanTrip = (city?: City) => {
		clearTripData()
		if (city) setSelectedCity(city)
		router.push('/create-trip')
	}

	const handleTripPress = (tripId: string) => {
		router.push({ pathname: '/trip-details', params: { tripId } })
	}

	const handleMyTrips = () => {
		setShowProfileMenu(false)
		router.push('/my-trips')
	}

	const handleLanguageChange = () => {
		setShowProfileMenu(false)
		setLanguage(language === 'tr' ? 'en' : 'tr')
		tripService.translateActiveTrips()
	}

	const handleLogout = () => {
		setShowProfileMenu(false)
		Alert.alert(t.home.logOut, t.home.logOutText, [
			{
				text: t.cancel,
				style: 'cancel',
			},
			{
				text: t.home.logOut,
				onPress: async () => {
					try {
						await authService.logout()
						router.replace('/login' as any)
					} catch (error) {
						console.error('Logout error:', error)
						Alert.alert(t.error, t.home.logOutFailed)
					}
				},
			},
		])
	}

	if (loading) {
		return (
			<View style={[styles.container, styles.loadingContainer]}>
				<ActivityIndicator
					size="large"
					color={palette.primary}
					accessibilityLabel={t.loading}
				/>
			</View>
		)
	}

	const [nextTrip, ...laterTrips] = upcomingTrips
	const heroCity = nextTrip
		? {
				name: nextTrip.firstDestination,
				imageUrl: nextTrip.firstDestinationImageUrl,
			}
		: // The last one, so it doesn't repeat the photos right below it.
			popularCities?.filter((city) => city.imageUrl).pop()
	const columns = width >= 768 ? 5 : 2
	const tileWidth = Math.floor(
		(width - SCREEN_PADDING * 2 - GRID_GAP * (columns - 1)) / columns,
	)

	return (
		<View style={styles.container}>
			<PhotoScreen
				city={heroCity?.name}
				imageUrl={heroCity?.imageUrl}
				heroHeight={
					nextTrip?.firstDestinationImageUrl ? 440 : 320
				}
				title={
					nextTrip
						? t.home.nextTrip(
								nextTrip.firstDestination,
								getDaysLeft(nextTrip.startDate),
							)
						: t.home.whereNext(profile?.name)
				}
				subtitle={nextTrip && formatTripFacts(nextTrip, t)}
				onHeroPress={
					nextTrip ? () => handleTripPress(nextTrip.id) : undefined
				}
				action={
					<TouchableOpacity
						style={styles.avatar}
						onPress={() => setShowProfileMenu(true)}
						accessibilityRole="button"
						accessibilityLabel={t.home.accountMenu}
					>
						<Text style={styles.avatarText}>
							{profile?.name?.charAt(0)?.toUpperCase() || 'U'}
						</Text>
					</TouchableOpacity>
				}
			>
				<Button
					title={nextTrip ? t.home.planAnother : t.planTrip}
					size="large"
					icon="add"
					onPress={() => handlePlanTrip()}
				/>

				{laterTrips.length > 0 && (
					<View style={styles.section}>
						<View style={styles.sectionHeader}>
							<Text
								style={styles.sectionTitle}
								accessibilityRole="header"
							>
								{t.home.later}
							</Text>
							<TouchableOpacity
								style={styles.sectionLink}
								onPress={handleMyTrips}
								accessibilityRole="button"
							>
								<Text style={styles.sectionLinkText}>
									{t.home.allTrips}
								</Text>
							</TouchableOpacity>
						</View>
						{laterTrips.slice(0, 3).map((trip) => (
							<TouchableOpacity
								key={trip.id}
								style={styles.laterTrip}
								onPress={() => handleTripPress(trip.id)}
								accessibilityRole="button"
								accessibilityLabel={`${formatRoute(trip, t)}, ${formatDateRange(trip.startDate, trip.endDate)}`}
							>
								<CityPhoto
									city={trip.firstDestination}
									imageUrl={trip.firstDestinationImageUrl}
									style={styles.laterTripPhoto}
								/>
								<View style={styles.laterTripText}>
									<Text style={styles.laterTripRoute}>
										{formatRoute(trip, t)}
									</Text>
									<Text style={styles.secondaryText}>
										{formatDateRange(
											trip.startDate,
											trip.endDate,
										)}
									</Text>
								</View>
							</TouchableOpacity>
						))}
					</View>
				)}

				{popularCities?.length !== 0 && (
					<View style={styles.section}>
						<Text
							style={styles.sectionTitle}
							accessibilityRole="header"
						>
							{t.popularDestinations}
						</Text>
						{citiesFailed ? (
							<View style={styles.citiesError}>
								<Text style={styles.secondaryText}>
									{t.home.citiesFailed}
								</Text>
								<Button
									title={t.home.tryAgain}
									variant="secondary"
									onPress={() => {
										setCitiesFailed(false)
										loadPopularCities()
									}}
								/>
							</View>
						) : (
							<View style={styles.cityGrid}>
								{popularCities
									? popularCities.map((city) => (
											<CityTile
												key={city.id}
												city={city}
												width={tileWidth}
												onPress={() =>
													handlePlanTrip(city)
												}
												accessibilityLabel={t.home.planTripTo(
													city.name,
													city.country.name,
												)}
											/>
										))
									: [0, 1, 2, 3].map((tile) => (
											<View
												key={tile}
												style={[
													styles.cityTileLoading,
													{ width: tileWidth },
												]}
											/>
										))}
							</View>
						)}
					</View>
				)}
			</PhotoScreen>

			{showProfileMenu && (
				<Pressable
					style={StyleSheet.absoluteFill}
					onPress={() => setShowProfileMenu(false)}
					accessible={false}
				>
					<View
							style={[styles.menu, { top: topInset + 60 }]}
							accessibilityViewIsModal
						>
						<TouchableOpacity
							style={styles.menuItem}
							onPress={handleMyTrips}
							accessibilityRole="button"
							accessibilityLabel={t.myTrips}
						>
							<Ionicons
								name="map-outline"
								size={20}
								color={palette.icon}
							/>
							<Text style={styles.menuText}>{t.myTrips}</Text>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.menuItem}
							onPress={handleLanguageChange}
							accessibilityRole="button"
							accessibilityLabel={t.home.otherLanguage}
						>
							<Ionicons
								name="language-outline"
								size={20}
								color={palette.icon}
							/>
							<Text style={styles.menuText}>
								{t.home.otherLanguage}
							</Text>
						</TouchableOpacity>
						<TouchableOpacity
							style={styles.menuItem}
							onPress={handleLogout}
							accessibilityRole="button"
							accessibilityLabel={t.home.logOut}
						>
							<Ionicons
								name="log-out-outline"
								size={20}
								color={palette.icon}
							/>
							<Text style={styles.menuText}>
								{t.home.logOut}
							</Text>
						</TouchableOpacity>
					</View>
				</Pressable>
			)}
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flex: 1,
		backgroundColor: palette.backgroundSecondary,
	},
	loadingContainer: {
		justifyContent: 'center',
		alignItems: 'center',
	},
	secondaryText: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},

	// Top bar
	avatar: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: palette.background,
		justifyContent: 'center',
		alignItems: 'center',
	},
	avatarText: {
		fontSize: 17,
		fontWeight: '700',
		color: palette.primary,
	},
	menu: {
		position: 'absolute',
		right: SCREEN_PADDING,
		minWidth: 180,
		paddingVertical: 8,
		borderRadius: 16,
		backgroundColor: palette.background,
		shadowColor: palette.shadow,
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.1,
		shadowRadius: 16,
		elevation: 8,
	},
	menuItem: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		minHeight: 48,
		paddingHorizontal: 16,
	},
	menuText: {
		fontSize: 16,
		color: palette.text,
	},

	// Sections
	section: {
		marginTop: 32,
	},
	sectionHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
	},
	sectionTitle: {
		fontSize: 22,
		fontWeight: '700',
		letterSpacing: -0.3,
		color: palette.text,
	},
	sectionLink: {
		minHeight: 44,
		justifyContent: 'center',
	},
	sectionLinkText: {
		fontSize: 16,
		fontWeight: '600',
		color: palette.primary,
	},
	laterTrip: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 14,
		marginTop: 12,
	},
	laterTripPhoto: {
		width: 72,
		height: 72,
		borderRadius: 16,
	},
	laterTripText: {
		flex: 1,
	},
	laterTripRoute: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},

	// Popular destinations
	cityGrid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: GRID_GAP,
		marginTop: 16,
	},
	cityTileLoading: {
		aspectRatio: CITY_TILE_RATIO,
		borderRadius: 20,
		backgroundColor: palette.secondary,
	},
	citiesError: {
		alignItems: 'flex-start',
		gap: 12,
		marginTop: 12,
	},
}))

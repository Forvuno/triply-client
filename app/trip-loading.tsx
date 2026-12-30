import Button from '@/components/ui/Button';
import PhotoScreen from '@/components/ui/PhotoScreen';
import RouteLine from '@/components/ui/RouteLine';
import { themedStyles, usePalette } from '@/hooks/usePalette';
import { getErrorText, getStrings, useStrings } from '@/i18n';
import { Logger } from '@/services/logger';
import { formatDateOnly } from '@/utils/date';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
	ActivityIndicator,
	Alert,
	Animated,
	AppState,
	BackHandler,
	Platform,
	Text
} from 'react-native';
import { useTripContext } from '../contexts/TripContext';
import { tripService } from '../services/trip/service';

import Constants, { ExecutionEnvironment } from 'expo-constants';

type ExpoNotificationsModule = typeof import('expo-notifications')
type NotificationSubscription = { remove: () => void }

const isExpoGo =
	Constants.executionEnvironment === ExecutionEnvironment.StoreClient

const NotificationsModule: ExpoNotificationsModule | null =
	Platform.OS === 'ios' && !isExpoGo
		? (require('expo-notifications') as ExpoNotificationsModule)
		: null

if (NotificationsModule) {
	// Configure notification handler only on iOS
	NotificationsModule.setNotificationHandler({
		handleNotification: async () => ({
			shouldShowAlert: true,
			shouldPlaySound: true,
			shouldSetBadge: false,
			shouldShowBanner: true,
			shouldShowList: true,
		}),
	})
}

// The texts are in t.planning.steps, in the same order
const STEP_ICONS = ['✈️', '🗺️', '🍽️', '🎯', '✨']

export default function TripLoadingScreen() {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const [currentStep, setCurrentStep] = useState(0)
	const [fadeAnim] = useState(new Animated.Value(0))
	const [notificationsEnabled, setNotificationsEnabled] = useState(false)
	const notificationsEnabledRef = useRef(false)
	const abortControllerRef = useRef<AbortController | null>(null)
	const hasCreatedTripRef = useRef(false)
	const router = useRouter()
	const { selectedCities, tripStartDate, setTripDetails } = useTripContext()
	const responseListener = useRef<NotificationSubscription | undefined>(
		undefined,
	)

	const handleCancel = () => {
		Alert.alert(
			t.planning.cancel,
			t.planning.cancelText,
			[
				{
					text: t.planning.continue,
					style: 'cancel',
				},
				{
					text: t.planning.cancelTrip,
					style: 'destructive',
					onPress: () => {
						if (abortControllerRef.current) {
							abortControllerRef.current.abort()
						}
						router.replace('/home')
					},
				},
			],
		)
	}

	useEffect(() => {
		const backHandler = BackHandler.addEventListener(
			'hardwareBackPress',
			() => {
				handleCancel()
				return true
			},
		)

		return () => backHandler.remove()
	}, [])

	useEffect(() => {
		if (!NotificationsModule) {
			return
		}

		let isMounted = true

		const setupNotifications = async () => {
			const existingPermissions =
				await NotificationsModule.getPermissionsAsync()
			let status = existingPermissions.status

			if (status !== 'granted') {
				const requestedPermissions =
					await NotificationsModule.requestPermissionsAsync()
				status = requestedPermissions.status

				if (status !== 'granted') {
					Alert.alert(
						getStrings().planning.notifications,
						getStrings().planning.notificationsText,
					)
				}
			}

			const granted = status === 'granted'
			notificationsEnabledRef.current = granted
			if (isMounted) {
				setNotificationsEnabled(granted)
			}

			if (granted) {
				responseListener.current =
					NotificationsModule.addNotificationResponseReceivedListener(
						() => {
							router.replace('/trip-details')
						},
					)
			}
		}

		setupNotifications()

		return () => {
			isMounted = false
			if (responseListener.current) {
				responseListener.current.remove()
				responseListener.current = undefined
			}
		}
	}, [router])

	useEffect(() => {
		if (hasCreatedTripRef.current) {
			return
		}

		hasCreatedTripRef.current = true
		abortControllerRef.current = new AbortController()

		// Track whether the app went to background during the request
		let wentToBackground = false
		const appStateSubscription = AppState.addEventListener(
			'change',
			(nextState) => {
				if (nextState === 'background' || nextState === 'inactive') {
					wentToBackground = true
				}
			},
		)

		const pollForCompletedTrip = async (): Promise<boolean> => {
			const expectedStartDate = formatDateOnly(tripStartDate)
			const POLL_INTERVAL = 3000
			const MAX_POLL_DURATION = 5 * 60 * 1000 // 5 minutes
			const startTime = Date.now()

			Logger.log(
				'Polling for completed trip with startDate:',
				expectedStartDate,
			)

			while (Date.now() - startTime < MAX_POLL_DURATION) {
				try {
					const trips = await tripService.getMyTrips()
					// Find a trip matching our expected start date (most recent = last created)
					const matchingTrip = trips.find(
						(t) => t.startDate === expectedStartDate,
					)

					if (matchingTrip) {
						Logger.log('Found completed trip:', matchingTrip.id)
						// Fetch full trip details
						const tripDetails = await tripService.getTripById(
							matchingTrip.id,
						)
						setTripDetails(tripDetails)

						// Check if we're still in background
						const currentState = AppState.currentState
						const isStillBackground =
							currentState === 'background' ||
							currentState === 'inactive'

						if (
							isStillBackground &&
							NotificationsModule &&
							notificationsEnabledRef.current
						) {
							await NotificationsModule.scheduleNotificationAsync(
								{
									content: {
										title: getStrings().planning.ready,
										body: getStrings().planning.readyText,
										data: { screen: 'trip-details' },
									},
									trigger: null,
								},
							)
						} else {
							setTimeout(() => {
								router.replace({
									pathname: '/trip-details',
									params: { from: '/create-trip' },
								})
							}, 500)
						}
						return true
					}
				} catch (pollError) {
					Logger.log('Poll attempt failed:', pollError)
				}

				// Wait before next poll
				await new Promise((resolve) =>
					setTimeout(resolve, POLL_INTERVAL),
				)
			}

			return false
		}

		const createTrip = async () => {
			try {
				const response = await tripService.createTrip(
					{
						startDate: formatDateOnly(tripStartDate),
						destinations: selectedCities.map((sc) => ({
							cityId: sc.city.id,
							budget: sc.data.budget,
							duration: sc.data.duration,
							criteriaIds: sc.data.criterias.map((c) => c.id),
						})),
					},
					abortControllerRef.current?.signal,
				)

				setTripDetails(response)

				const currentAppState = AppState.currentState
				const isBackground =
					currentAppState === 'background' ||
					currentAppState === 'inactive'

				const notificationsAllowed = notificationsEnabledRef.current
				if (
					isBackground &&
					NotificationsModule &&
					notificationsAllowed
				) {
					Logger.log('App is in background, showing notification')
					await NotificationsModule.scheduleNotificationAsync({
						content: {
							title: getStrings().planning.ready,
							body: getStrings().planning.readyText,
							data: { screen: 'trip-details' },
						},
						trigger: null,
					})
				} else {
					setTimeout(() => {
						Logger.log('Navigating to trip details')
						router.replace({
							pathname: '/trip-details',
							params: { from: '/create-trip' },
						})
					}, 2000)
				}
			} catch (error: any) {
				if (error.name === 'AbortError') {
					Logger.log('Trip creation cancelled')
					router.replace('/create-trip')
					return
				}

				// If the app went to background and we got a network error,
				// the server is likely still processing. Poll for the result.
				const isNetworkError =
					error?.message === 'Network request failed' ||
					error?.status === 0
				if (wentToBackground && isNetworkError) {
					Logger.log(
						'Network error after backgrounding — server likely still processing. Starting poll...',
					)

					// Wait for app to come back to foreground before polling
					const waitForForeground = (): Promise<void> => {
						return new Promise((resolve) => {
							if (AppState.currentState === 'active') {
								resolve()
								return
							}
							const sub = AppState.addEventListener(
								'change',
								(state) => {
									if (state === 'active') {
										sub.remove()
										resolve()
									}
								},
							)
						})
					}

					await waitForForeground()
					const found = await pollForCompletedTrip()
					if (found) return

					// Polling timed out — redirect to my trips
					Logger.log(
						'Polling timed out. Redirecting to my trips.',
					)
					Alert.alert(
						getStrings().planning.slow,
						getStrings().planning.slowText,
						[
							{
								text: getStrings().planning.goToTrips,
								onPress: () =>
									router.replace('/my-trips'),
							},
						],
					)
					return
				}

				Logger.error('Error creating trip:', error)

				const strings = getStrings()
				const errorMessage = getErrorText(
					error ?? {},
					strings.planning.failedText,
				)

				Alert.alert(strings.planning.failed, errorMessage, [
					{
						text: strings.ok,
						onPress: () => router.replace('/create-trip'),
					},
				])
			}
		}

		createTrip()

		return () => {
			appStateSubscription.remove()
			if (abortControllerRef.current) {
				abortControllerRef.current.abort()
			}
		}
	}, [])

	useEffect(() => {
		Animated.timing(fadeAnim, {
			toValue: 1,
			duration: 500,
			useNativeDriver: true,
		}).start()

		const interval = setInterval(() => {
			setCurrentStep((prev) => {
				if (prev < STEP_ICONS.length - 1) {
					return prev + 1
				}
				return prev
			})
		}, 15 * 1000)

		return () => clearInterval(interval)
	}, [fadeAnim])

	useEffect(() => {
		Animated.sequence([
			Animated.timing(fadeAnim, {
				toValue: 0,
				duration: 300,
				useNativeDriver: true,
			}),
			Animated.timing(fadeAnim, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}),
		]).start()
	}, [currentStep, fadeAnim])

	// Moves through the trip's cities along with the steps
	const city = selectedCities[currentStep % selectedCities.length]?.city

	return (
		<PhotoScreen
			city={city?.name}
			imageUrl={city?.imageUrl}
			heroHeight={440}
			title={t.planning.title(
				selectedCities.map((sc) => sc.city.name).join(', '),
			)}
			footer={
				<Button title={t.cancel} variant="ghost" onPress={handleCancel} />
			}
		>
			<RouteLine stops={STEP_ICONS.length} reached={currentStep} />
			<Animated.View style={[styles.step, { opacity: fadeAnim }]}>
				<Text style={styles.stepIcon}>{STEP_ICONS[currentStep]}</Text>
				<Text style={styles.stepText} accessibilityLiveRegion="polite">
					{t.planning.steps[currentStep]}
				</Text>
				<ActivityIndicator color={palette.primary} />
			</Animated.View>
			<Text style={styles.tip}>
				{t.planning.wait}{' '}
				{NotificationsModule && notificationsEnabled
					? t.planning.waitNotified
					: t.planning.waitUnnotified}
			</Text>
		</PhotoScreen>
	)
}

const useStyles = themedStyles((palette) => ({
	step: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		marginTop: 20,
	},
	stepIcon: {
		fontSize: 32,
	},
	stepText: {
		flex: 1,
		fontSize: 18,
		lineHeight: 24,
		fontWeight: '600',
		color: palette.text,
	},
	tip: {
		marginTop: 12,
		fontSize: 16,
		lineHeight: 24,
		color: palette.icon,
	},
}))

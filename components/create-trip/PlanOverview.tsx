import Button from '@/components/ui/Button'
import CityPhoto from '@/components/ui/CityPhoto'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { formatMoney, useStrings } from '@/i18n'
import { City } from '@/services/city/types'
import { Criteria } from '@/services/recommendation/types'
import { Ionicons } from '@expo/vector-icons'
import {
	Text,
	TouchableOpacity,
	View,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
	runOnJS,
	useAnimatedStyle,
	useSharedValue,
	withSpring,
} from 'react-native-reanimated'

const CARD_GAP = 12

interface CityWithCriteria {
	city: City
	data: {
		budget: number
		duration: number
		criterias: Criteria[]
	}
}

interface CreateTripPlanOverviewProps {
	selectedCities: CityWithCriteria[]
	tripStartDate: Date | null
	tripDuration: number | null
	onCitySelect: (city: City) => void
	onFinalizeTripSelection: () => void
	formatDateForDisplay: (date: Date | null) => string
	onCitiesReorder: (reorderedCities: CityWithCriteria[]) => void
	onCityEdit?: (city: CityWithCriteria) => void
	maxCities: number
	isFinalizing: boolean
}

export default function CreateTripPlanOverview({
	selectedCities,
	tripStartDate,
	tripDuration,
	onCitySelect,
	onFinalizeTripSelection,
	formatDateForDisplay,
	onCitiesReorder,
	onCityEdit,
	maxCities,
	isFinalizing,
}: CreateTripPlanOverviewProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	if (selectedCities.length === 0) {
		return null
	}

	const reorderCities = (fromIndex: number, toIndex: number) => {
		if (fromIndex === toIndex) return

		const newCities = [...selectedCities]
		const [movedCity] = newCities.splice(fromIndex, 1)
		newCities.splice(toIndex, 0, movedCity)
		onCitiesReorder(newCities)
	}

	const DraggableCityItem = ({
		cityWithCriteria,
		index,
	}: {
		cityWithCriteria: CityWithCriteria
		index: number
	}) => {
		const translateY = useSharedValue(0)
		const cardHeight = useSharedValue(120)
		const isDragging = useSharedValue(false)

		const panGesture = Gesture.Pan()
			.minDistance(10)
			.onStart(() => {
				isDragging.value = true
			})
			.onUpdate((event) => {
				translateY.value = event.translationY
			})
			.onEnd(() => {
				const moved = Math.round(
					translateY.value / (cardHeight.value + CARD_GAP),
				)
				const newIndex = Math.max(
					0,
					Math.min(selectedCities.length - 1, index + moved),
				)

				runOnJS(reorderCities)(index, newIndex)

				translateY.value = withSpring(0)
				isDragging.value = false
			})

		const animatedStyle = useAnimatedStyle(() => ({
			transform: [{ translateY: translateY.value }],
			zIndex: isDragging.value ? 1000 : 0,
			opacity: isDragging.value ? 0.9 : 1,
			borderColor: isDragging.value ? palette.primary : palette.secondary,
			scale: isDragging.value ? 1.05 : 1,
		}))

		return (
			<Animated.View
				style={[styles.cityCard, animatedStyle]}
				onLayout={(event) => {
					cardHeight.value = event.nativeEvent.layout.height
				}}
			>
				{selectedCities.length > 1 && (
					<GestureDetector gesture={panGesture}>
						<View style={styles.dragHandle}>
							<Ionicons
								name="reorder-two"
								size={24}
								color={palette.icon}
								accessibilityLabel={t.create.drag}
							/>
						</View>
					</GestureDetector>
				)}
				<CityPhoto
					city={cityWithCriteria.city.name}
					imageUrl={cityWithCriteria.city.imageUrl}
					style={styles.cityPhoto}
				/>
				<View style={styles.cityInfo}>
					<Text style={styles.cityName}>
						{cityWithCriteria.city.name}
					</Text>
					<Text style={styles.secondaryText}>
						{t.days(cityWithCriteria.data.duration)},{' '}
						{formatMoney(cityWithCriteria.data.budget)}
					</Text>
					<Text style={styles.secondaryText}>
						{cityWithCriteria.data.criterias
							.map((criteria: Criteria) => criteria.name)
							.join(', ')}
					</Text>
				</View>
				{onCityEdit && (
					<TouchableOpacity
						onPress={() => {
							onCityEdit(cityWithCriteria)
						}}
						style={styles.cityAction}
						accessibilityRole="button"
						accessibilityLabel={t.create.editCity(
							cityWithCriteria.city.name,
						)}
					>
						<Ionicons
							name="create-outline"
							size={22}
							color={palette.icon}
						/>
					</TouchableOpacity>
				)}
				<TouchableOpacity
					onPress={() => {
						onCitySelect(cityWithCriteria.city)
					}}
					style={styles.cityAction}
					accessibilityRole="button"
					accessibilityLabel={t.create.removeCity(
						cityWithCriteria.city.name,
					)}
				>
					<Ionicons name="close" size={24} color={palette.icon} />
				</TouchableOpacity>
			</Animated.View>
		)
	}

	return (
		<View>
			<Text style={styles.sectionTitle} accessibilityRole="header">
				{t.create.yourTrip}
			</Text>
			<Text style={styles.secondaryText}>
				{tripStartDate &&
					`${t.fromTo(
						formatDateForDisplay(tripStartDate),
						formatDateForDisplay(
							new Date(
								tripStartDate.getTime() +
									((tripDuration ?? 0) - 1) *
										24 *
										60 *
										60 *
										1000,
							),
						),
					)}\n`}
				{t.create.citiesOf(selectedCities.length, maxCities)}
				{selectedCities.length > 1 && `, ${t.create.dragHint}`}
			</Text>

			<View style={styles.cities}>
				{selectedCities.map((cityWithCriteria, index) => (
					<DraggableCityItem
						key={cityWithCriteria.city.id}
						cityWithCriteria={cityWithCriteria}
						index={index}
					/>
				))}
			</View>

			<View style={styles.total}>
				<Text style={styles.cityName}>{t.create.total}</Text>
				<Text style={styles.cityName}>
					{formatMoney(
						selectedCities.reduce((total, cityWithCriteria) => {
							const budget = cityWithCriteria.data.budget
							return total + (isNaN(budget) ? 0 : budget)
						}, 0),
					)}
				</Text>
			</View>

			<Button
				title={t.create.createTrip}
				size="large"
				loading={isFinalizing}
				onPress={onFinalizeTripSelection}
			/>
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	sectionTitle: {
		marginBottom: 8,
		fontSize: 22,
		fontWeight: '700',
		letterSpacing: -0.3,
		color: palette.text,
	},
	secondaryText: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	cities: {
		gap: CARD_GAP,
		marginTop: 16,
	},
	cityCard: {
		flexDirection: 'row',
		alignItems: 'center',
		paddingVertical: 10,
		paddingLeft: 10,
		paddingRight: 4,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: palette.secondary,
		backgroundColor: palette.background,
	},
	dragHandle: {
		width: 44,
		alignSelf: 'stretch',
		alignItems: 'center',
		justifyContent: 'center',
		marginLeft: -8,
	},
	cityPhoto: {
		width: 64,
		height: 64,
		borderRadius: 14,
		marginRight: 12,
	},
	cityInfo: {
		flex: 1,
	},
	cityName: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	cityAction: {
		width: 44,
		height: 44,
		alignItems: 'center',
		justifyContent: 'center',
	},
	total: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		marginVertical: 20,
	},
}))

import IconText from '@/components/ui/IconText'
import { getDayColor } from '@/constants/Colors'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { getLocale, useStrings } from '@/i18n'
import { DayItinerary, FoodPlace, Place, StopType } from '@/services/trip/types'
import { formatRouteDistance, formatRouteDuration } from '@/utils/route'
import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native'

interface DayCardProps {
	dayItinerary: DayItinerary
	// Left out, the day can't be changed
	editing?: {
		onReplace: (stop: Place | FoodPlace) => void
		onRemove: (stop: Place | FoodPlace) => void
		// `sibling` is a stop of the same day, which tells the server where to add
		onAdd: (type: StopType, sibling: Place | FoodPlace) => void
		// The stop that is being removed; nothing else can be changed meanwhile
		removingId?: string
	}
	dayDate: Date
	isFirst?: boolean
}

function formatDate(date: Date): string {
	const options: Intl.DateTimeFormatOptions = {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
	}
	return date.toLocaleDateString(getLocale(), options)
}

function getWeatherIcon(
	dayPhrase: string,
): React.ComponentProps<typeof Ionicons>['name'] {
	const phrase = dayPhrase.toLowerCase()

	if (phrase.includes('clear')) return 'sunny-outline'
	if (phrase.includes('overcast') || phrase.includes('fog'))
		return 'cloud-outline'
	if (phrase.includes('thunderstorm')) return 'thunderstorm-outline'
	if (phrase.includes('snow')) return 'snow-outline'
	if (
		phrase.includes('rain') ||
		phrase.includes('drizzle') ||
		phrase.includes('shower')
	)
		return 'rainy-outline'
	return 'partly-sunny-outline'
}

interface StopActionProps {
	icon: React.ComponentProps<typeof IconText>['icon']
	title: string
	accessibilityLabel?: string
	onPress: () => void
	disabled: boolean
}

function StopAction({
	icon,
	title,
	accessibilityLabel = title,
	onPress,
	disabled,
}: StopActionProps) {
	const palette = usePalette()
	const styles = useStyles()
	return (
		<TouchableOpacity
			style={[styles.action, disabled && styles.actionDisabled]}
			onPress={onPress}
			disabled={disabled}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
		>
			<IconText
				icon={icon}
				color={palette.primary}
				style={styles.actionText}
			>
				{title}
			</IconText>
		</TouchableOpacity>
	)
}

interface StopProps {
	number: number
	color: string
	details: {
		icon: React.ComponentProps<typeof IconText>['icon']
		text: string | null | undefined | false
	}[]
	isLast: boolean
	stop: Place | FoodPlace
	editing?: DayCardProps['editing']
	canRemove: boolean
}

function Stop({
	number,
	color,
	details,
	isLast,
	stop,
	editing,
	canRemove,
}: StopProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const { id, name, description } = stop
	return (
		<View style={styles.stop}>
			<View style={styles.stopRail}>
				<View style={[styles.stopNumber, { borderColor: color }]}>
					<Text style={styles.stopNumberText}>{number}</Text>
				</View>
				{!isLast && (
					<View
						style={[styles.stopLine, { backgroundColor: color }]}
					/>
				)}
			</View>
			<View style={[styles.stopContent, !isLast && styles.stopGap]}>
				<Text style={styles.stopName}>{name}</Text>
				<Text style={styles.secondaryText}>{description}</Text>
				{details.map(
					({ icon, text }) =>
						text && (
							<IconText
								key={icon}
								icon={icon}
								color={palette.text}
								style={styles.stopDetail}
							>
								{text}
							</IconText>
						),
				)}
				{editing &&
					id &&
					(editing.removingId === id ? (
						<ActivityIndicator
							style={styles.removing}
							color={palette.primary}
							accessibilityLabel={t.loading}
						/>
					) : (
						<View style={styles.actions}>
							<StopAction
								icon="swap-horizontal-outline"
								title={t.trip.replace}
								accessibilityLabel={t.trip.replaceStop(name)}
								onPress={() => editing.onReplace(stop)}
								disabled={!!editing.removingId}
							/>
							{canRemove && (
								<StopAction
									icon="trash-outline"
									title={t.trip.remove}
									accessibilityLabel={t.trip.removeStop(name)}
									onPress={() => editing.onRemove(stop)}
									disabled={!!editing.removingId}
								/>
							)}
						</View>
					))}
			</View>
		</View>
	)
}

export function DayCard({
	dayItinerary,
	editing,
	dayDate,
	isFirst = false,
}: DayCardProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const [expanded, setExpanded] = useState(isFirst)
	const { day, places, foodPlaces, timeSummary, route, weather } =
		dayItinerary
	const color = getDayColor(day)
	// Older servers don't send IDs
	const sibling = [...places, ...foodPlaces].find(({ id }) => id)
	const renderAdd = (type: StopType, title: string) =>
		editing &&
		sibling && (
			<StopAction
				icon="add-circle-outline"
				title={title}
				onPress={() => editing.onAdd(type, sibling)}
				disabled={!!editing.removingId}
			/>
		)

	return (
		<View style={styles.container}>
			<TouchableOpacity
				style={styles.header}
				onPress={() => setExpanded(!expanded)}
				activeOpacity={0.7}
				accessibilityRole="button"
				accessibilityState={{ expanded }}
			>
				<View style={styles.headerInfo}>
					<View style={styles.dayRow}>
						{/* Same colour as this day's line and markers on the map */}
						<View
							style={[styles.dayDot, { backgroundColor: color }]}
						/>
						<Text style={styles.dayText}>
							{t.day(day)}, {formatDate(new Date(dayDate))}
						</Text>
					</View>
					<IconText icon="location-outline">
						{t.places(places.length)}
						{foodPlaces.length > 0 &&
							`, ${t.restaurants(foodPlaces.length)}`}
					</IconText>
					{timeSummary && (
						<IconText icon="time-outline">
							{t.trip.totalTime(
								formatRouteDuration(
									timeSummary.totalMinutes * 60,
								),
							)}
						</IconText>
					)}
					{route && (
						<IconText icon="walk-outline">
							{t.trip.onFoot(
								formatRouteDistance(route.distanceMeters),
								formatRouteDuration(route.durationSeconds),
							)}
							{route.source === 'google' && ' (Google Maps)'}
						</IconText>
					)}
				</View>
				{weather ? (
					<View style={styles.weather}>
						<View style={styles.weatherRow}>
							<Ionicons
								name={getWeatherIcon(weather.dayPhrase)}
								size={18}
								color={palette.text}
								accessibilityLabel={
									t.trip.weather[weather.dayPhrase] ??
									weather.dayPhrase
								}
							/>
							<Text style={styles.temperature}>
								{Math.round(weather.temperature.minC)}–
								{Math.round(weather.temperature.maxC)}°C
							</Text>
						</View>
						{weather.precipitationProbability != null && (
							<IconText icon="water-outline">
								{t.trip.rain(weather.precipitationProbability)}
							</IconText>
						)}
					</View>
				) : (
					<Text style={styles.secondaryText}>
						{t.trip.noForecast}
					</Text>
				)}
				<Ionicons
					name={expanded ? 'chevron-up' : 'chevron-down'}
					size={20}
					color={palette.icon}
				/>
			</TouchableOpacity>

			{expanded && (places.length > 0 || (editing && sibling)) && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="location" size={20} color={color} />
						<Text style={styles.sectionTitle}>
							{t.trip.placesToVisit}
						</Text>
					</View>
					{places.map((place, index) => (
						<Stop
							key={index}
							number={index + 1}
							isLast={index === places.length - 1}
							color={color}
							stop={place}
							editing={editing}
							canRemove={places.length > 1}
							details={[
								{
									icon: 'walk-outline',
									text:
										place.travelFromPrevious &&
										t.trip.walkFrom(
											formatRouteDuration(
												place.travelFromPrevious
													.durationSeconds,
											),
											index,
											formatRouteDistance(
												place.travelFromPrevious
													.distanceMeters,
											),
										),
								},
								{
									icon: 'time-outline',
									text:
										place.visitDurationMinutes != null &&
										t.trip.visit(
											formatRouteDuration(
												place.visitDurationMinutes * 60,
											),
										),
								},
								{
									icon: 'play-skip-forward-outline',
									text:
										place.timeSavedIfSkippedMinutes != null &&
										t.trip.skip(
											formatRouteDuration(
												place.timeSavedIfSkippedMinutes *
													60,
											),
										),
								},
							]}
						/>
					))}
					{renderAdd('place', t.trip.addPlace)}
				</View>
			)}

			{expanded && (foodPlaces.length > 0 || (editing && sibling)) && (
				<View style={styles.section}>
					<View style={styles.sectionHeader}>
						<Ionicons name="restaurant" size={20} color={color} />
						<Text style={styles.sectionTitle}>
							{t.trip.whereToEat}
						</Text>
					</View>
					{foodPlaces.map((foodPlace, index) => (
						<Stop
							key={index}
							number={index + 1}
							isLast={index === foodPlaces.length - 1}
							color={color}
							stop={foodPlace}
							editing={editing}
							canRemove={places.length > 0}
							details={[
								{
									icon: 'time-outline',
									text:
										foodPlace.visitDurationMinutes != null &&
										formatRouteDuration(
											foodPlace.visitDurationMinutes * 60,
										),
								},
							]}
						/>
					))}
					{renderAdd('food', t.trip.addRestaurant)}
				</View>
			)}
		</View>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		marginBottom: 12,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: palette.secondary,
		backgroundColor: palette.background,
	},
	header: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		padding: 16,
	},
	headerInfo: {
		flex: 1,
	},
	dayRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		marginBottom: 2,
	},
	dayDot: {
		width: 12,
		height: 12,
		borderRadius: 6,
	},
	dayText: {
		flex: 1,
		fontSize: 18,
		lineHeight: 24,
		fontWeight: '800',
		letterSpacing: -0.2,
		color: palette.text,
	},
	secondaryText: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	weather: {
		alignItems: 'flex-end',
	},
	weatherRow: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 4,
	},
	temperature: {
		fontSize: 14,
		lineHeight: 20,
		fontWeight: '600',
		color: palette.text,
	},
	section: {
		padding: 16,
		borderTopWidth: 1,
		borderTopColor: palette.secondary,
	},
	sectionHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 8,
		marginBottom: 14,
	},
	sectionTitle: {
		fontSize: 16,
		lineHeight: 22,
		fontWeight: '700',
		color: palette.text,
	},
	stop: {
		flexDirection: 'row',
		gap: 12,
	},
	stopRail: {
		alignItems: 'center',
	},
	stopLine: {
		flex: 1,
		width: 3,
	},
	stopNumber: {
		width: 32,
		height: 32,
		borderRadius: 16,
		borderWidth: 3,
		alignItems: 'center',
		justifyContent: 'center',
	},
	stopNumberText: {
		fontSize: 13,
		fontWeight: '700',
		color: palette.text,
	},
	stopContent: {
		flex: 1,
		paddingTop: 4,
	},
	stopGap: {
		paddingBottom: 20,
	},
	stopName: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	stopDetail: {
		fontWeight: '500',
	},
	actions: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		columnGap: 24,
	},
	action: {
		minHeight: 44,
		alignSelf: 'flex-start',
		justifyContent: 'center',
	},
	actionDisabled: {
		opacity: 0.5,
	},
	actionText: {
		fontWeight: '700',
	},
	removing: {
		height: 44,
		alignSelf: 'flex-start',
	},
}))

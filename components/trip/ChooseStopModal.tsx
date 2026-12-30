import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import SearchBar from '@/components/ui/SearchBar'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { getErrorText, useStrings } from '@/i18n'
import { tripService } from '@/services/trip/service'
import { StopAlternative, StopType, TripDetails } from '@/services/trip/types'
import { Ionicons } from '@expo/vector-icons'
import React, { useState } from 'react'
import {
	ActivityIndicator,
	Alert,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'

interface ChooseStopModalProps {
	tripId: string
	stopId: string
	// Adds a stop of this type to the day of `stopId`; left out, `stopId` is replaced
	addType?: StopType
	title: string
	city: string
	imageUrl?: string | null
	onChanged: (trip: TripDetails) => void
	onClose: () => void
}

const RANDOM = 'random'

export default function ChooseStopModal({
	tripId,
	stopId,
	addType,
	title,
	city,
	imageUrl,
	onChanged,
	onClose,
}: ChooseStopModalProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const [query, setQuery] = useState('')
	const [isSearching, setIsSearching] = useState(false)
	const [search, setSearch] = useState<{
		query: string
		places: StopAlternative[]
	}>()
	// RANDOM or the ID of the chosen place, while the trip is being changed
	const [choosing, setChoosing] = useState<string>()

	// Only on submit: OpenStreetMap's search doesn't allow searching while typing
	const handleSearch = async () => {
		const trimmed = query.trim()
		if (!trimmed || isSearching) return

		setIsSearching(true)
		try {
			const places = await tripService.searchStopAlternatives(
				tripId,
				stopId,
				trimmed,
			)
			setSearch({ query: trimmed, places })
		} catch (error: any) {
			Alert.alert(t.error, getErrorText(error, t.chooseStop.searchFailed))
		} finally {
			setIsSearching(false)
		}
	}

	const handleChoose = async (placeId?: string) => {
		setChoosing(placeId ?? RANDOM)
		try {
			onChanged(
				addType
					? await tripService.addStop(
							tripId,
							stopId,
							addType,
							placeId,
						)
					: await tripService.replaceStop(tripId, stopId, placeId),
			)
		} catch (error: any) {
			setChoosing(undefined)
			Alert.alert(
				t.error,
				getErrorText(
					error,
					addType ? t.chooseStop.addFailed : t.chooseStop.failed,
				),
			)
		}
	}

	return (
		<PhotoScreen
			onModalClose={onClose}
			city={city}
			imageUrl={imageUrl}
			heroHeight={240}
			title={title}
			subtitle={city}
			onBack={onClose}
		>
			<Text style={styles.title} accessibilityRole="header">
				{addType ? t.chooseStop.addTitle : t.chooseStop.title}
			</Text>
			<Text style={styles.text}>{t.chooseStop.text}</Text>
			<Button
				title={t.chooseStop.random}
				icon="shuffle"
				size="large"
				loading={choosing === RANDOM}
				disabled={!!choosing}
				onPress={() => handleChoose()}
				style={styles.random}
			/>

			<Text style={styles.text}>{t.chooseStop.or}</Text>
			<SearchBar
				value={query}
				onChangeText={setQuery}
				onSubmitEditing={handleSearch}
				onSearchPress={handleSearch}
				placeholder={t.chooseStop.search}
				placeholderTextColor={palette.icon}
				accessibilityLabel={t.chooseStop.search}
				returnKeyType="search"
				variant="filled"
				size="large"
				containerStyle={styles.searchBar}
			/>

			{isSearching ? (
				<ActivityIndicator
					style={styles.loading}
					color={palette.primary}
					accessibilityLabel={t.create.searching}
				/>
			) : (
				search && (
					<>
						{search.places.map(({ id, name, address }) => (
							<TouchableOpacity
								key={id}
								style={styles.result}
								onPress={() => handleChoose(id)}
								disabled={!!choosing}
								accessibilityRole="button"
								accessibilityLabel={`${name}, ${address}`}
							>
								<View style={styles.resultText}>
									<Text style={styles.name}>{name}</Text>
									<Text style={styles.address}>
										{address}
									</Text>
								</View>
								{choosing === id ? (
									<ActivityIndicator
										color={palette.primary}
									/>
								) : (
									<Ionicons
										name={
											addType ? 'add' : 'swap-horizontal'
										}
										size={24}
										color={palette.primary}
									/>
								)}
							</TouchableOpacity>
						))}
						{search.places.length === 0 && (
							<Text style={styles.text}>
								{t.chooseStop.none(search.query)}
							</Text>
						)}
						{/* Required by OpenStreetMap's licence */}
						<Text style={styles.attribution}>
							© OpenStreetMap contributors
						</Text>
					</>
				)
			)}
		</PhotoScreen>
	)
}

const useStyles = themedStyles((palette) => ({
	title: {
		marginBottom: 8,
		fontSize: 22,
		fontWeight: '700',
		letterSpacing: -0.3,
		color: palette.text,
	},
	text: {
		fontSize: 16,
		lineHeight: 24,
		color: palette.icon,
	},
	random: {
		marginTop: 16,
		marginBottom: 28,
	},
	searchBar: {
		marginTop: 8,
		marginBottom: 12,
		borderColor: palette.icon,
		backgroundColor: palette.background,
	},
	loading: {
		marginTop: 12,
	},
	result: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 14,
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: palette.secondary,
	},
	resultText: {
		flex: 1,
	},
	name: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	address: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	attribution: {
		marginTop: 16,
		fontSize: 12,
		color: palette.icon,
	},
}))

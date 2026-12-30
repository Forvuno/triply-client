import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import TextField from '@/components/ui/TextField'
import { themedStyles } from '@/hooks/usePalette'
import { Criteria } from '@/services/recommendation/types'
import React, { useCallback, useState } from 'react'
import {
	Alert,
	Modal,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'
import { City } from '../services/city/types'

interface CriteriaModalProps {
	visible: boolean
	city: City | null
	criterias?: Criteria[]
	initialData?: {
		budget: number
		duration: number
		criterias: Criteria[]
	}
	onClose: () => void
	onSubmit: (
		city: City,
		criteria: {
			budget: string
			duration: string
			criterias: Criteria[]
		},
	) => void
}

const MAX_DURATION_DAYS = 15

export default function CriteriaModal({
	visible,
	city,
	criterias: recommendationCriterias = [],
	initialData,
	onClose,
	onSubmit,
}: CriteriaModalProps) {
	const styles = useStyles()
	const [budget, setBudget] = useState('')
	const [duration, setDuration] = useState('')
	const [selectedCriterias, setSelectedCriterias] = useState<Criteria[]>([])

	React.useEffect(() => {
		if (visible && city) {
			if (initialData) {
				setBudget(initialData.budget > 0 ? initialData.budget.toString() : '')
				setDuration(initialData.duration > 0 ? initialData.duration.toString() : '')
				setSelectedCriterias(initialData.criterias || [])
			} else {
				setBudget('')
				setDuration('')
				setSelectedCriterias([])
			}
		}
	}, [visible, city, initialData])

	const resetForm = () => {
		setBudget('')
		setDuration('')
		setSelectedCriterias([])
	}

	const handleClose = () => {
		resetForm()
		onClose()
	}

	const handleBudgetChange = (text: string) => {
		// Immediately reject any input that doesn't match our pattern
		if (text !== '' && !/^[0-9]*\.?[0-9]*$/.test(text)) {
			return // Don't update state at all - character won't appear
		}

		// Prevent multiple decimal points
		const decimalCount = (text.match(/\./g) || []).length
		if (decimalCount > 1) {
			return
		}

		// Prevent decimal point at the beginning
		if (text.startsWith('.')) {
			return
		}

		setBudget(text)
	}

	const handleCriteriaToggle = useCallback((criteria: Criteria) => {
		setSelectedCriterias((prev) => {
			const exists = prev.find((r) => r.id === criteria.id)
			if (exists) {
				// Remove if already selected
				return prev.filter((r) => r.id !== criteria.id)
			} else {
				// Add with default priority
				return [...prev, criteria]
			}
		})
	}, [])

	const handleDurationChange = (text: string) => {
		// Immediately reject any input that contains non-digits
		if (text !== '' && !/^\d*$/.test(text)) {
			return // Don't update state at all - character won't appear
		}

		if (text === '') {
			setDuration('')
			return
		}

		const numericValue = parseInt(text, 10)
		if (numericValue > MAX_DURATION_DAYS) {
			setDuration(MAX_DURATION_DAYS.toString())
			return
		}

		setDuration(text)
	}

	const handleSubmit = () => {
		if (!city) return

		if (!budget.trim()) {
			Alert.alert(
				'Missing Information',
				'Please enter a budget for this city.',
			)
			return
		}

		if (!duration.trim()) {
			Alert.alert(
				'Missing Information',
				'Please enter how long you want to stay in this city.',
			)
			return
		}

		const parsedDuration = parseInt(duration, 10)
		if (Number.isNaN(parsedDuration) || parsedDuration <= 0) {
			Alert.alert(
				'Invalid Duration',
				'Please enter a valid number of days greater than zero.',
			)
			return
		}

		if (parsedDuration > MAX_DURATION_DAYS) {
			Alert.alert(
				'Duration Too Long',
				`You can stay up to ${MAX_DURATION_DAYS} days in each city.`,
			)
			return
		}

		if (selectedCriterias.length === 0) {
			Alert.alert(
				'Missing Information',
				'Please select at least one activity you want to do in this city.',
			)
			return
		}

		onSubmit(city, {
			budget: budget.trim(),
			duration: duration.trim(),
			criterias: selectedCriterias,
		})

		resetForm()
	}

	const criteriasByCategory = recommendationCriterias.reduce(
		(acc, criteria) => {
			;(acc[criteria.category] ??= []).push(criteria)
			return acc
		},
		{} as Record<string, Criteria[]>,
	)

	const getCategoryColor = (category: string): string => {
		const colors = {
			parks_gardens: '#4CAF50',
			general: '#2196F3',
			museums_galleries: '#FF9800',
			landmarks: '#9C27B0',
			shopping_markets: '#607D8B',
			religious: '#e42575ff',
		}
		return colors[category as keyof typeof colors] || '#666'
	}

	if (!city) return null

	return (
		<Modal
			visible={visible}
			animationType="slide"
			// shortcut: on iOS a theme change made while this is open shows after it closes; overFullScreen avoids that but loses the white status bar
			presentationStyle="fullScreen"
			onRequestClose={handleClose}
		>
			<PhotoScreen
				inModal
				city={city.name}
				imageUrl={city.imageUrl}
				heroHeight={260}
				title={city.name}
				subtitle={city.country.name}
				footer={
					<View style={styles.actions}>
						<Button
							title="Cancel"
							variant="secondary"
							size="large"
							style={styles.action}
							onPress={handleClose}
						/>
						<Button
							title={initialData ? 'Save' : 'Add city'}
							size="large"
							style={styles.action}
							onPress={handleSubmit}
						/>
					</View>
				}
			>
				<View style={styles.content}>
					<TextField
						label="Budget per person, in dollars"
						hint="For activities and food. Leave out hotels and transport."
						value={budget}
						onChangeText={handleBudgetChange}
						keyboardType="decimal-pad"
					/>
					<TextField
						label="Days"
						hint={`Up to ${MAX_DURATION_DAYS} in one city.`}
						value={duration}
						onChangeText={handleDurationChange}
						keyboardType="number-pad"
					/>

					<View>
						<Text
							style={styles.sectionTitle}
							accessibilityRole="header"
						>
							What do you want to do?
						</Text>
						{recommendationCriterias.length > 0 ? (
							Object.entries(criteriasByCategory).map(
								([category, categoryCriterias]) => (
									<View key={category} style={styles.category}>
										<View style={styles.categoryHeader}>
											<View
												style={[
													styles.categoryIndicator,
													{
														backgroundColor:
															getCategoryColor(
																category,
															),
													},
												]}
											/>
											<Text style={styles.categoryTitle}>
												{category
													.charAt(0)
													.toUpperCase() +
													category
														.slice(1)
														.replaceAll('_', ' ')}
											</Text>
										</View>
										<View style={styles.criteriaGrid}>
											{categoryCriterias.map((criteria) => {
												const isSelected =
													selectedCriterias.some(
														(r) =>
															r.id === criteria.id,
													)
												return (
													<TouchableOpacity
														key={criteria.id}
														style={[
															styles.criteriaCard,
															isSelected &&
																styles.criteriaCardSelected,
														]}
														onPress={() =>
															handleCriteriaToggle(
																criteria,
															)
														}
														accessibilityRole="checkbox"
														accessibilityState={{
															checked: isSelected,
														}}
													>
														<Text
															style={
																styles.criteriaIcon
															}
														>
															{criteria.icon}
														</Text>
														<Text
															style={[
																styles.criteriaName,
																isSelected &&
																	styles.criteriaNameSelected,
															]}
														>
															{criteria.name}
														</Text>
														<Text
															style={[
																styles.criteriaDescription,
																isSelected &&
																	styles.criteriaDescriptionSelected,
															]}
														>
															{criteria.description}
														</Text>
													</TouchableOpacity>
												)
											})}
										</View>
									</View>
								),
							)
						) : (
							<Text style={styles.secondaryText}>
								Loading activities...
							</Text>
						)}
					</View>
				</View>
			</PhotoScreen>
		</Modal>
	)
}

const useStyles = themedStyles((palette) => ({
	content: {
		gap: 24,
	},
	sectionTitle: {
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
	category: {
		marginTop: 20,
	},
	categoryHeader: {
		flexDirection: 'row',
		alignItems: 'center',
		marginBottom: 12,
	},
	categoryIndicator: {
		width: 4,
		height: 20,
		borderRadius: 2,
		marginRight: 8,
	},
	categoryTitle: {
		fontSize: 16,
		fontWeight: '700',
		color: palette.text,
		textTransform: 'capitalize',
	},
	criteriaGrid: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 6,
	},
	criteriaCard: {
		backgroundColor: palette.backgroundSecondary,
		padding: 8,
		borderRadius: 12,
		borderWidth: 2,
		borderColor: palette.secondary,
		position: 'relative',
		width: '32%',
		minHeight: 120,
		maxHeight: 120,
	},
	criteriaCardSelected: {
		borderColor: palette.selected,
		backgroundColor: palette.selectedBackground,
	},
	criteriaIcon: {
		fontSize: 16,
		marginBottom: 8,
	},
	criteriaName: {
		fontSize: 12,
		fontWeight: '600',
		color: palette.text,
		marginBottom: 4,
	},
	criteriaNameSelected: {
		color: palette.selected,
	},
	criteriaDescription: {
		fontSize: 10,
		color: palette.icon,
		marginBottom: 8,
	},
	criteriaDescriptionSelected: {
		color: palette.text,
	},
	actions: {
		flexDirection: 'row',
		gap: 12,
	},
	action: {
		flex: 1,
		paddingHorizontal: 12,
	},
}))

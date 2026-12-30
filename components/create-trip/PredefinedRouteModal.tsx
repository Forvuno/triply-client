import Button from '@/components/ui/Button'
import IconText from '@/components/ui/IconText'
import PhotoScreen from '@/components/ui/PhotoScreen'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { formatMoney, useStrings } from '@/i18n'
import { City } from '@/services/city/types'
import { Criteria } from '@/services/recommendation/types'
import { PredefinedRoute } from '@/services/trip/types'
import { Text, View } from 'react-native'

interface PredefinedRouteModalProps {
	// Left out, the modal is closed
	route?: PredefinedRoute
	city?: City
	criterias: Criteria[]
	onAnswer: (accepted: boolean) => void
	onClose: () => void
}

export default function PredefinedRouteModal({
	route,
	city,
	criterias,
	onAnswer,
	onClose,
}: PredefinedRouteModalProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()

	if (!route || !city) return null

	return (
		<PhotoScreen
			onModalClose={onClose}
			city={city.name}
			imageUrl={city.imageUrl}
			heroHeight={300}
			title={city.name}
			subtitle={city.country.name}
			onBack={onClose}
			footer={
				<>
					<Button
						title={t.readyRoute.apply}
						size="large"
						onPress={() => onAnswer(true)}
					/>
					<Button
						title={t.readyRoute.decline}
						variant="ghost"
						onPress={() => onAnswer(false)}
					/>
				</>
			}
		>
			<View style={styles.content}>
				<View style={styles.section}>
					<Text style={styles.title} accessibilityRole="header">
						{t.readyRoute.question(route.duration)}
					</Text>
					<Text style={styles.text}>{t.readyRoute.text}</Text>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>
						{t.readyRoute.budget}
					</Text>
					<IconText
						icon="wallet-outline"
						color={palette.text}
						style={styles.value}
					>
						{t.fromTo(
							formatMoney(route.budgetMin),
							formatMoney(route.budgetMax),
						)}
					</IconText>
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>
						{t.readyRoute.interests}
					</Text>
					<View style={styles.interests}>
						{criterias
							.filter(({ id }) => route.criteriaIds.includes(id))
							.map(({ id, icon, name }) => (
								<Text key={id} style={styles.interest}>
									{icon} {name}
								</Text>
							))}
					</View>
				</View>
			</View>
		</PhotoScreen>
	)
}

const useStyles = themedStyles((palette) => ({
	content: {
		gap: 24,
	},
	section: {
		gap: 8,
	},
	title: {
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
	sectionTitle: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
	value: {
		fontSize: 18,
		lineHeight: 24,
		fontWeight: '700',
	},
	interests: {
		flexDirection: 'row',
		flexWrap: 'wrap',
		gap: 8,
	},
	interest: {
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: palette.secondary,
		overflow: 'hidden',
		fontSize: 14,
		lineHeight: 20,
		fontWeight: '600',
		color: palette.text,
		backgroundColor: palette.background,
	},
}))

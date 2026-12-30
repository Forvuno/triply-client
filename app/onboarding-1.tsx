import OnboardingPage from '@/components/OnboardingPage'
import CityPhoto from '@/components/ui/CityPhoto'
import { themedStyles } from '@/hooks/usePalette'
import React from 'react'
import { Text, View } from 'react-native'

const SAMPLE_CITIES = [
	{ name: 'Rome', plan: '3 days, $900' },
	{ name: 'Florence', plan: '2 days, $500' },
	{ name: 'Venice', plan: '3 days, $1,000' },
]

export default function OnboardingOne() {
	const styles = useStyles()
	return (
		<OnboardingPage
			page={1}
			city="Lisbon"
			title="Pick your cities"
			description="Put up to five cities in one trip, in the order you'll visit them."
			next="/onboarding-2"
		>
			<View style={styles.cities}>
				{SAMPLE_CITIES.map(({ name, plan }) => (
					<View key={name} style={styles.city}>
						<CityPhoto city={name} style={styles.photo} />
						<View>
							<Text style={styles.name}>{name}</Text>
							<Text style={styles.plan}>{plan}</Text>
						</View>
					</View>
				))}
			</View>
		</OnboardingPage>
	)
}

const useStyles = themedStyles((palette) => ({
	cities: {
		gap: 12,
	},
	city: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: 12,
		padding: 10,
		borderRadius: 20,
		borderWidth: 1,
		borderColor: palette.secondary,
		backgroundColor: palette.background,
	},
	photo: {
		width: 64,
		height: 64,
		borderRadius: 14,
	},
	name: {
		fontSize: 17,
		lineHeight: 24,
		fontWeight: '700',
		color: palette.text,
	},
	plan: {
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
}))

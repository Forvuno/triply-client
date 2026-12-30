import OnboardingPage from '@/components/OnboardingPage'
import CityPhoto from '@/components/ui/CityPhoto'
import { SAMPLE_PHOTOS } from '@/constants/SamplePhotos'
import { themedStyles } from '@/hooks/usePalette'
import { formatMoney, useStrings } from '@/i18n'
import React from 'react'
import { Text, View } from 'react-native'

const SAMPLE_PLANS = [
	{ days: 3, budget: 900, imageUrl: SAMPLE_PHOTOS.rome },
	{ days: 2, budget: 500, imageUrl: SAMPLE_PHOTOS.florence },
	{ days: 3, budget: 1000, imageUrl: SAMPLE_PHOTOS.paris },
]

export default function OnboardingOne() {
	const styles = useStyles()
	const t = useStrings()
	return (
		<OnboardingPage
			page={1}
			city="Istanbul"
			imageUrl={SAMPLE_PHOTOS.istanbul}
			title={t.onboarding.citiesTitle}
			description={t.onboarding.citiesText}
			next="/onboarding-2"
		>
			<View style={styles.cities}>
				{t.onboarding.sampleCities.map((name, index) => (
					<View key={name} style={styles.city}>
						<CityPhoto
							city={name}
							imageUrl={SAMPLE_PLANS[index].imageUrl}
							style={styles.photo}
						/>
						<View>
							<Text style={styles.name}>{name}</Text>
							<Text style={styles.plan}>
								{t.days(SAMPLE_PLANS[index].days)},{' '}
								{formatMoney(SAMPLE_PLANS[index].budget)}
							</Text>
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

import OnboardingPage from '@/components/OnboardingPage'
import { DayCard } from '@/components/trip/DayCard'
import { SAMPLE_PHOTOS } from '@/constants/SamplePhotos'
import { useStrings } from '@/i18n'
import { DayItinerary } from '@/services/trip/types'
import React from 'react'

const SAMPLE_DATE = '2027-04-10'
const SAMPLE_VISITS = [
	{ visitDurationMinutes: 90 },
	{
		visitDurationMinutes: 75,
		travelFromPrevious: { distanceMeters: 450, durationSeconds: 360 },
	},
]

export default function OnboardingTwo() {
	const t = useStrings()
	const sampleDay: DayItinerary = {
		day: 1,
		date: SAMPLE_DATE,
		description: '',
		places: t.onboarding.samplePlaces.map((place, index) => ({
			...place,
			...SAMPLE_VISITS[index],
		})),
		foodPlaces: [],
	}

	return (
		<OnboardingPage
			page={2}
			city="Rome"
			imageUrl={SAMPLE_PHOTOS.rome}
			title={t.onboarding.planTitle}
			description={t.onboarding.planText}
			next="/onboarding-3"
		>
			<DayCard
				dayItinerary={sampleDay}
				dayDate={new Date(`${SAMPLE_DATE}T00:00`)}
				isFirst
			/>
		</OnboardingPage>
	)
}

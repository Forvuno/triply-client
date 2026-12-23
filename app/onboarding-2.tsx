import OnboardingPage from '@/components/OnboardingPage'
import { DayCard } from '@/components/trip/DayCard'
import { DayItinerary } from '@/services/trip/types'
import React from 'react'

const SAMPLE_DATE = '2027-04-10'
const SAMPLE_DAY: DayItinerary = {
	day: 1,
	date: SAMPLE_DATE,
	description: '',
	places: [
		{
			name: 'Colosseum',
			description: 'The arena floor and the first two tiers.',
			visitDurationMinutes: 90,
		},
		{
			name: 'Roman Forum',
			description: 'Ruins of the old city centre.',
			visitDurationMinutes: 75,
			travelFromPrevious: { distanceMeters: 450, durationSeconds: 360 },
		},
	],
	foodPlaces: [],
}

export default function OnboardingTwo() {
	return (
		<OnboardingPage
			page={2}
			city="Rome"
			title="Get a plan for each day"
			description="Set a budget and what you like doing. Triply suggests what to see and where to eat."
			next="/onboarding-3"
		>
			<DayCard
				dayItinerary={SAMPLE_DAY}
				dayDate={new Date(`${SAMPLE_DATE}T00:00`)}
				isFirst
			/>
		</OnboardingPage>
	)
}

import OnboardingPage from '@/components/OnboardingPage'
import { DayCard } from '@/components/trip/DayCard'
import { DayItinerary } from '@/services/trip/types'
import React from 'react'

const place = { name: '', description: '' }

const sampleDay = (
	day: number,
	places: number,
	distanceMeters: number,
	[minC, maxC]: [number, number],
	dayPhrase: string,
	precipitationProbability: number,
): DayItinerary => {
	const date = `2027-04-${9 + day}`
	return {
		day,
		date,
		description: '',
		places: Array(places).fill(place),
		foodPlaces: Array(2).fill(place),
		route: {
			polyline: '',
			distanceMeters,
			// 80 m a minute, an easy walking pace
			durationSeconds: (distanceMeters / 80) * 60,
		},
		weather: {
			date,
			temperature: { minC, maxC },
			dayPhrase,
			precipitationProbability,
		},
	}
}

const SAMPLE_DAYS = [
	sampleDay(1, 4, 3200, [9, 18], 'Clear sky', 5),
	sampleDay(2, 5, 4800, [10, 17], 'Partly cloudy', 20),
	sampleDay(3, 3, 2100, [8, 14], 'Rain', 70),
]

export default function OnboardingThree() {
	return (
		<OnboardingPage
			page={3}
			city="Tokyo"
			title="Know what each day holds"
			description="See how far you'll walk, how long it takes and the forecast when there is one. Every day is on the map too."
		>
			{SAMPLE_DAYS.map((day) => (
				<DayCard
					key={day.day}
					dayItinerary={day}
					dayDate={new Date(`${day.date}T00:00`)}
				/>
			))}
		</OnboardingPage>
	)
}

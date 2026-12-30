export interface CreateTripCity {
	cityId: number
	budget: number
	duration: number
	criteriaIds: number[]
	// Without it the city is planned by the AI
	predefinedRouteId?: string
}

export interface PredefinedRoute {
	id: string
	cityId: number
	duration: number
	budgetMin: number
	budgetMax: number
	criteriaIds: number[]
}

export interface CreateTripRequest {
	startDate: string
	destinations: CreateTripCity[]
}

export interface CreateTripResponse {
	code: number
	message: string
	data: TripDetails
}

// Trip Details Response Types
export interface Place {
	// The stop's ID, kept when its place is replaced. Older servers don't send it
	id?: string
	name: string
	description: string
	priorityLevel?: number
	latitude?: number
	longitude?: number
	// Set when the coordinates came from Google, which requires attribution
	coordinatesSource?: 'google'
	// Null for trips created before visit durations were planned
	visitDurationMinutes?: number | null
	travelFromPrevious?: {
		distanceMeters: number
		durationSeconds: number
	} | null
	timeSavedIfSkippedMinutes?: number | null
}

export interface FoodPlace {
	id?: string
	name: string
	description: string
	visitDurationMinutes?: number | null
}

export type StopType = 'place' | 'food'

export interface StopAlternative {
	id: string
	name: string
	address: string
}

export interface Weather {
	date: string
	temperature: {
		minC: number
		maxC: number
	}
	dayPhrase: string
	precipitationProbability: number
}

export interface DayRoute {
	// Encoded polyline (precision 5) through the day's places, in listed order
	polyline: string
	distanceMeters: number
	durationSeconds: number
	source?: 'osrm' | 'google'
}

export interface DayItinerary {
	day: number
	description: string
	places: Place[]
	foodPlaces: FoodPlace[]
	date: string
	weather?: Weather
	route?: DayRoute | null
	timeSummary?: {
		visitMinutes: number
		mealMinutes: number
		// Null when no route is available
		travelMinutes: number | null
		totalMinutes: number
	} | null
}

export interface CityItinerary {
	cityName: string
	imageUrl?: string | null
	days: DayItinerary[]
}

export interface TripDetails {
	id: string
	cities: CityItinerary[]
}

export interface TripDetailsResponse {
	data: TripDetails
}

// Trip Overview Types
export interface TripOverview {
	id: string
	firstDestination: string
	firstDestinationImageUrl?: string | null
	startDate: string
	endDate: string
	totalBudget: number
	totalDuration: number
	totalDestinations: number
	lastDestination: string
}

export interface TripOverviewResponse {
	code: number
	message: string
	data: TripOverview[]
}

export interface MyTripCity {
	cityId: string
	cityName: string
	imageUrl?: string | null
	days: DayItinerary[]
}

export interface MyTrip {
	id: string
	startDate: string
	endDate: string
	totalBudget: number
	totalDuration: number
	cities: MyTripCity[]
	visitPlaceCounts?: number
}

export interface MyTripsResponse {
	code: number
	message: string
	data: MyTrip[]
}

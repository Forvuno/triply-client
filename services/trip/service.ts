import { API_CONFIG } from '../api-config'
import { authService } from '../auth/service'
import { City } from '../city/types'
import { ApiResponse, httpClient } from '../http-client'
import { Logger } from '../logger'
import {
	CreateTripCity,
	CreateTripRequest,
	MyTrip,
	PredefinedRoute,
	StopAlternative,
	StopType,
	TripDetails,
	TripOverview,
} from './types'

const ENDPOINTS = {
	ADDITIONAL_CITIES: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/cities/country/:id`,
	CREATE_TRIP: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips`,
	PREDEFINED_ROUTES: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips/predefined-routes/match`,
	TRIPS_OVERVIEW: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips/upcoming`,
	TRIP_DETAILS: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips/:tripId`,
	STOP: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips/:tripId/stops/:stopId`,
	MY_TRIPS: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips`,
	TRANSLATIONS: `${API_CONFIG.SERVICE_BASE_URL.TRAVEL}/trips/translations`,
}

class TripService {
	async getAdditionalCities(
		countryId: string,
		excludeList: number[],
	): Promise<City[]> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			if (
				!countryId ||
				countryId === 'undefined' ||
				countryId === 'null'
			) {
				Logger.error('Invalid countryId provided, returning mock data')
				return []
			}

			const baseUrl = ENDPOINTS.ADDITIONAL_CITIES.replace(
				':id',
				countryId,
			)
			const queryParams = new URLSearchParams()

			if (excludeList && excludeList.length > 0) {
				queryParams.append('excludeList', excludeList.join(','))
			}
			queryParams.append('capital', 'primary,admin')

			const fullUrl = `${baseUrl}?${queryParams.toString()}`

			const response: ApiResponse<City[]> = await httpClient.get(
				fullUrl,
				authHeader,
			)

			// Validate response data and ensure each city has proper structure
			const cities = response.data || []
			const validCities = cities.map((city) => ({
				...city,
				country: city.country || {
					id: 0,
					name: 'Unknown Country',
					iso2: 'UN',
				},
			}))

			return validCities
		} catch (error) {
			Logger.error('Additional cities error:', error)
			return []
		}
	}

	// Ready-made routes to offer. A trip can be planned without them, so errors mean none
	async matchPredefinedRoutes(
		destinations: CreateTripCity[],
	): Promise<PredefinedRoute[]> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const response: ApiResponse<PredefinedRoute[]> =
				await httpClient.post(
					ENDPOINTS.PREDEFINED_ROUTES,
					{ destinations },
					authHeader,
					5 * 1000,
				)

			return response.data ?? []
		} catch (error) {
			Logger.error('Match predefined routes error:', error)
			return []
		}
	}

	async createTrip(
		request: CreateTripRequest,
		signal?: AbortSignal,
	): Promise<TripDetails> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const response: ApiResponse<TripDetails> = await httpClient.post(
				ENDPOINTS.CREATE_TRIP,
				request,
				authHeader,
				300 * 1000, // 5 minutes timeout
				signal,
			)

			return response.data
		} catch (error) {
			Logger.error('Create trip error:', error)
			throw error
		}
	}

	async getTripsOverview(): Promise<TripOverview[]> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const response: ApiResponse<TripOverview[]> = await httpClient.get(
				ENDPOINTS.TRIPS_OVERVIEW,
				authHeader,
			)

			return response.data
		} catch (error) {
			Logger.error('Get trips overview error:', error)
			throw error
		}
	}

	async getTripById(tripId: string): Promise<TripDetails> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const url = ENDPOINTS.TRIP_DETAILS.replace(':tripId', tripId)
			const response: ApiResponse<TripDetails> = await httpClient.get(
				url,
				authHeader,
			)

			return response.data
		} catch (error) {
			Logger.error('Get trip details error:', error)
			throw error
		}
	}

	// Places near the route of the stop's day
	async searchStopAlternatives(
		tripId: string,
		stopId: string,
		query: string,
	): Promise<StopAlternative[]> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const url = ENDPOINTS.STOP.replace(':tripId', tripId).replace(
				':stopId',
				stopId,
			)
			const response: ApiResponse<StopAlternative[]> =
				await httpClient.get(
					`${url}/alternatives?q=${encodeURIComponent(query)}`,
					authHeader,
				)

			return response.data
		} catch (error) {
			Logger.error('Search stop alternatives error:', error)
			throw error
		}
	}

	// Without a place ID the server picks a random place near the route
	async replaceStop(
		tripId: string,
		stopId: string,
		placeId?: string,
	): Promise<TripDetails> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const url = ENDPOINTS.STOP.replace(':tripId', tripId).replace(
				':stopId',
				stopId,
			)
			const response: ApiResponse<TripDetails> = await httpClient.post(
				`${url}/replacement`,
				{ placeId },
				authHeader,
				60 * 1000,
			)

			return response.data
		} catch (error) {
			Logger.error('Replace stop error:', error)
			throw error
		}
	}

	// Adds a stop to the day of `stopId`, chosen like in replaceStop
	async addStop(
		tripId: string,
		stopId: string,
		type: StopType,
		placeId?: string,
	): Promise<TripDetails> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const url = ENDPOINTS.STOP.replace(':tripId', tripId).replace(
				':stopId',
				stopId,
			)
			const response: ApiResponse<TripDetails> = await httpClient.post(
				`${url}/additions`,
				{ type, placeId },
				authHeader,
				60 * 1000,
			)

			return response.data
		} catch (error) {
			Logger.error('Add stop error:', error)
			throw error
		}
	}

	async removeStop(tripId: string, stopId: string): Promise<TripDetails> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const url = ENDPOINTS.STOP.replace(':tripId', tripId).replace(
				':stopId',
				stopId,
			)
			const response: ApiResponse<TripDetails> = await httpClient.delete(
				url,
				authHeader,
			)

			return response.data
		} catch (error) {
			Logger.error('Remove stop error:', error)
			throw error
		}
	}

	async getMyTrips(): Promise<MyTrip[]> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			const response: ApiResponse<MyTrip[]> = await httpClient.get(
				ENDPOINTS.MY_TRIPS,
				authHeader,
			)

			return response.data
		} catch (error) {
			Logger.error('Get my trips error:', error)
			throw error
		}
	}

	// Has the server store the user's ongoing and upcoming trips in the current language.
	// Not needed to show them: a trip opened before this finishes is translated on load.
	async translateActiveTrips(): Promise<void> {
		try {
			const authHeader = await authService.getAuthHeader()
			if (!authHeader) throw new Error('No auth token found')

			await httpClient.post(
				ENDPOINTS.TRANSLATIONS,
				undefined,
				authHeader,
				300 * 1000,
			)
		} catch (error) {
			Logger.error('Translate active trips error:', error)
		}
	}
}

export const tripService = new TripService()

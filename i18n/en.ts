export const en = {
	loading: 'Loading',
	error: 'Error',
	ok: 'OK',
	cancel: 'Cancel',
	back: 'Back',
	search: 'Search',
	goHome: 'Go to home',
	planTrip: 'Plan a trip',
	myTrips: 'My trips',
	popularDestinations: 'Popular destinations',

	day: (number: number) => `Day ${number}`,
	days: (count: number) => `${count} ${count === 1 ? 'day' : 'days'}`,
	cities: (count: number) => `${count} ${count === 1 ? 'city' : 'cities'}`,
	places: (count: number) => `${count} ${count === 1 ? 'place' : 'places'}`,
	restaurants: (count: number) =>
		`${count} ${count === 1 ? 'restaurant' : 'restaurants'}`,
	hours: (count: number) => `${count} h`,
	minutes: (count: number) => `${count} min`,
	fromTo: (from: string, to: string) => `${from} to ${to}`,

	onboarding: {
		next: 'Next',
		skip: 'Skip',
		start: 'Get started',
		page: (page: number, total: number) => `Page ${page} of ${total}`,
		citiesTitle: 'Pick your cities',
		citiesText:
			"Put up to five cities in one trip, in the order you'll visit them.",
		sampleCities: ['Rome', 'Florence', 'Venice'],
		planTitle: 'Get a plan for each day',
		planText:
			'Set a budget and what you like doing. Tripvuno suggests what to see and where to eat.',
		samplePlaces: [
			{
				name: 'Colosseum',
				description: 'The arena floor and the first two tiers.',
			},
			{
				name: 'Roman Forum',
				description: 'Ruins of the old city centre.',
			},
		],
		daysTitle: 'Know what each day holds',
		daysText:
			"See how far you'll walk, how long it takes and the forecast when there is one. Every day is on the map too.",
	},

	auth: {
		signIn: 'Sign in',
		createAnAccount: 'Create an account',
		createAccount: 'Create account',
		haveAccount: 'I already have an account',
		email: 'Email',
		password: 'Password',
		confirmPassword: 'Confirm password',
		passwordHint:
			'At least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character.',
		firstName: 'First name',
		lastName: 'Last name',
		fillAll: 'Please fill in all fields',
		passwordsDiffer: 'Passwords do not match',
		passwordShort: 'Password must be at least 8 characters long',
		passwordWeak:
			'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
		invalidEmail: 'Please enter a valid email address',
		loginFailed: 'Login Failed',
		loginFailedText: 'An error occurred during login',
		signupFailed: 'Registration Failed',
		signupFailedText: 'An error occurred during registration',
	},

	otp: {
		title: 'Check your email',
		subtitle: (email: string) => `We sent a 6-digit code to ${email}.`,
		code: 'Code',
		verify: 'Verify',
		resend: 'Send a new code',
		resendIn: (time: string) => `Send a new code in ${time}`,
		backToSignup: 'Back to sign up',
		invalidCode: 'Please enter a valid 6-digit OTP code',
		missingToken: 'Missing OTP token. Please try registration again.',
		missingEmail: 'Email not found. Please try registration again.',
		verifyFailed: 'Verification Failed',
		verifyFailedText: 'Invalid OTP code. Please try again.',
		resent: 'Success',
		resentText: 'OTP has been resent to your email',
		resendFailed: 'Resend Failed',
		resendFailedText: 'Failed to resend OTP. Please try again.',
	},

	notFound: {
		title: 'Page not found',
		subtitle: 'The link may be old or mistyped.',
	},

	home: {
		// Shown in the language it switches to
		otherLanguage: 'Türkçe',
		accountMenu: 'Account menu',
		whereNext: (name?: string) => `Where to next${name ? `, ${name}` : ''}?`,
		nextTrip: (city: string, daysLeft: number) => {
			if (daysLeft <= 0) return `${city} today`
			return daysLeft === 1
				? `${city} tomorrow`
				: `${city} in ${daysLeft} days`
		},
		planAnother: 'Plan another trip',
		later: 'Later',
		allTrips: 'All trips',
		planTripTo: (city: string, country: string) =>
			`Plan a trip to ${city}, ${country}`,
		citiesFailed: "Destinations couldn't be loaded.",
		tryAgain: 'Try again',
		logOut: 'Log out',
		logOutText: 'Are you sure you want to log out?',
		logOutFailed: 'Failed to log out. Please try again.',
	},

	trips: {
		empty: 'No trips yet',
		emptyText: 'Trips you plan will show up here.',
		dates: (range: string, year: string) => `${range}, ${year}`,
	},

	create: {
		startDate: 'Start date',
		selectDate: 'Select date',
		searchCity: 'Search for a city',
		searching: 'Searching',
		population: (country: string, population: string) =>
			`${country}, population ${population}`,
		noCities: (query: string) => `No cities found for "${query}"`,
		yourTrip: 'Your trip',
		citiesOf: (count: number, max: number) => `${count} of ${max} cities`,
		dragHint: 'drag to reorder',
		drag: 'Drag to reorder',
		editCity: (city: string) => `Edit ${city}`,
		removeCity: (city: string) => `Remove ${city}`,
		total: 'Total per person',
		createTrip: 'Create trip',
		cityLimit: 'City Limit Reached',
		cityLimitText: (max: number) =>
			`You can add up to ${max} cities per trip. Remove a city before adding a new one.`,
		missing: 'Missing Information',
		missingDate: 'Please select your trip start date.',
		noCity: 'No Cities Selected',
		noCityText: 'Please select at least one city for your trip.',
		failed: 'Failed to prepare trip. Please try again.',
	},

	criteria: {
		save: 'Save',
		addCity: 'Add city',
		budget: 'Budget per person, in dollars',
		budgetHint:
			'For activities and food. Leave out hotels and transport.',
		days: 'Days',
		daysHint: (max: number) => `Up to ${max} in one city.`,
		question: 'What do you want to do?',
		loading: 'Loading activities...',
		loadFailed: 'Failed to fetch recommendation criterias.',
		missingBudget: 'Please enter a budget for this city.',
		missingDays: 'Please enter how long you want to stay in this city.',
		invalidDays: 'Invalid Duration',
		invalidDaysText:
			'Please enter a valid number of days greater than zero.',
		tooLong: 'Duration Too Long',
		tooLongText: (max: number) =>
			`You can stay up to ${max} days in each city.`,
		missingActivity:
			'Please select at least one activity you want to do in this city.',
		// English shows the server's own names
		categories: {} as Record<string, string>,
	},

	readyRoute: {
		question: (days: number) => `Use our ready-made ${days}-day route?`,
		text: 'It is close to what you chose. If you use it, there is no wait for a new plan.',
		budget: 'Budget per person',
		interests: 'What it covers',
		apply: 'Use this route',
		decline: 'Make a new plan',
	},

	planning: {
		steps: [
			'Planning the route',
			'Choosing places to visit',
			'Finding places to eat',
			'Matching your interests',
			'Putting the days together',
		],
		title: (cities: string) => `Planning ${cities || 'your trip'}`,
		wait: 'This can take a few minutes.',
		waitNotified:
			"You can switch apps, we'll send a notification when your trip is ready.",
		waitUnnotified:
			'You can switch apps and come back when your trip is ready.',
		cancel: 'Cancel Trip Creation',
		cancelText:
			'Are you sure you want to cancel? Your progress will be lost.',
		continue: 'Continue',
		cancelTrip: 'Cancel Trip',
		notifications: 'Stay Updated',
		notificationsText:
			"We'll notify you when your personalized trip is ready, even if you switch to another app.",
		ready: 'Your Trip is Ready!',
		readyText:
			'Your personalized trip has been created. Tap to view details.',
		slow: 'Trip May Still Be Processing',
		slowText:
			'Your trip is taking longer than expected. Check My Trips shortly.',
		goToTrips: 'Go to My Trips',
		failed: 'Trip Creation Failed',
		failedText: 'Failed to create trip. Please try again.',
	},

	trip: {
		loadFailed: 'Failed to load trip details. Please try again.',
		unavailable: "This trip can't be shown",
		unavailableText: 'Open it again from My trips, or plan a new one.',
		like: 'Did you like Tripvuno?',
		likeText: 'Did you like the app and your trip suggestion?',
		yes: 'Yes',
		no: 'No',
		totalTime: (duration: string) => `${duration} in total`,
		onFoot: (distance: string, duration: string) =>
			`${distance} on foot, ${duration}`,
		rain: (percent: number) => `${percent}% rain`,
		noForecast: 'No forecast',
		placesToVisit: 'Places to visit',
		whereToEat: 'Where to eat',
		walkFrom: (duration: string, stop: number, distance: string) =>
			`${duration} walk from stop ${stop} (${distance})`,
		visit: (duration: string) => `${duration} visit`,
		skip: (duration: string) => `Skip and save about ${duration}`,
		stop: (day: number, stop: number) => `Day ${day}, stop ${stop}`,
		noMap: 'None of these places are on the map yet',
		mapFailed: "The map couldn't be loaded",
		replace: 'Replace',
		replaceStop: (name: string) => `Replace ${name}`,
		remove: 'Remove',
		removeStop: (name: string) => `Remove ${name}`,
		removeText: 'This stop will be taken out of the day.',
		removeFailed: "The stop couldn't be removed. Please try again.",
		addPlace: 'Add a place',
		addRestaurant: 'Add a restaurant',
		// English shows the server's own phrases
		weather: {} as Record<string, string>,
	},

	chooseStop: {
		title: 'Choose another place',
		addTitle: 'Choose what to add',
		text: "Only places within 1 km of this day's other stops are offered, so your route stays the same.",
		random: 'Pick one for me',
		or: 'Or choose it yourself',
		search: 'Search for a place',
		none: (query: string) =>
			`No places found for "${query}" near this day's route. Try the full name.`,
		searchFailed: 'The search failed. Please try again.',
		failed: "The stop couldn't be replaced. Please try again.",
		addFailed: "The stop couldn't be added. Please try again.",
	},

	serverErrors: {} as Record<string, string>,
}

export type Strings = typeof en

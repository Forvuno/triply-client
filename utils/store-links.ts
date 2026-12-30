import { Platform } from 'react-native'

export const getStoreUrl = (platform: string = Platform.OS) => {
	if (platform === 'android') {
		return 'https://play.google.com/store/apps/details?id=com.forvuno.tripvuno'
	}

	return 'https://apps.apple.com/app/id6854160232'
}

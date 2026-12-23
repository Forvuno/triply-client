import Colors, { BRAND_DARK } from '@/constants/Colors'
import { authService } from '@/services/auth/service'
import { isOnboardingCompleted } from '@/utils/onboarding'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const palette = Colors.light

export default function Index() {
	const router = useRouter()
	const [isLoading, setIsLoading] = useState(true)

	useEffect(() => {
		const checkAppState = async () => {
			try {
				// First check if user is authenticated
				const isAuth = await authService.isAuthenticated()
				if (isAuth) {
					router.replace('/home')
					return
				}

				// If not authenticated, check onboarding status
				const onboardingCompleted = await isOnboardingCompleted()
				if (onboardingCompleted) {
					router.replace('/login')
				} else {
					router.replace('/onboarding-1')
				}
			} catch (error) {
				console.error('Error checking app state:', error)
				router.replace('/onboarding-1')
			} finally {
				setIsLoading(false)
			}
		}

		checkAppState()
	}, [router])

	if (isLoading) {
		return (
			<SafeAreaView style={styles.container}>
				<Text style={styles.wordmark}>Triply</Text>
				<ActivityIndicator
					color={palette.background}
					accessibilityLabel="Loading"
				/>
			</SafeAreaView>
		)
	}

	return null
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: 'center',
		alignItems: 'center',
		gap: 24,
		backgroundColor: BRAND_DARK,
	},
	wordmark: {
		fontSize: 44,
		fontWeight: '800',
		letterSpacing: -0.8,
		color: palette.background,
	},
})

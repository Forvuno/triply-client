// Must stay the first import: starts capturing console and fetch before the rest of the app runs.
import '@/devTools/install'
import Colors from '@/constants/Colors'
import { devTools } from '@/devTools/flag'
import { usePalette } from '@/hooks/usePalette'
import { ENV_CONFIG } from '@/utils/env-config'
import { ForvunoProvider } from '@forvuno/sdk'
import { DevTools, type Environment } from '@forvuno/sdk/devtools'
import { ThemeProvider, DarkTheme, DefaultTheme } from 'expo-router/react-navigation';
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useSyncExternalStore } from 'react'
import { Platform, StyleSheet, TextInput, useColorScheme } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import 'react-native-reanimated'
import type { Edge } from 'react-native-safe-area-context'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { TripProvider } from '../contexts/TripContext'

const ANDROID_CAMERA_PADDING = 12
const ANDROID_SAFE_AREA_EDGES: Edge[] = ['top', 'left', 'right']
const DEFAULT_PLACEHOLDER_COLOR = '#94a3b8'

const SDK_THEME = {
	light: { primary: Colors.light.primary },
	dark: { primary: Colors.dark.primary },
}

const DEV_TOOLS_ENVIRONMENT: Environment = {
	summary: `${ENV_CONFIG.NODE_ENV} · ${__DEV__ ? 'Debug' : 'Release'}`,
	details: [
		['User', ENV_CONFIG.USER_SERVICE_URL],
		['Travel', ENV_CONFIG.TRAVEL_SERVICE_URL],
		['Recommendation', ENV_CONFIG.RECOMMENDATION_SERVICE_URL],
	],
}

const noSubscription = () => () => {}

const textInput = TextInput as unknown as {
	defaultProps?: Record<string, unknown>
}
if (!textInput.defaultProps) {
	textInput.defaultProps = {}
}

if (!textInput.defaultProps.placeholderTextColor) {
	textInput.defaultProps.placeholderTextColor = DEFAULT_PLACEHOLDER_COLOR
}

export default function RootLayout() {
	const navigationTheme =
		useColorScheme() === 'dark' ? DarkTheme : DefaultTheme
	const palette = usePalette()
	// The bubble takes its place from the window size, which is 0 in web's static HTML.
	const isHydrated = useSyncExternalStore(
		noSubscription,
		() => true,
		() => false,
	)
	const [loaded] = useFonts({
		SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
	})

	if (!loaded) {
		// Async font loading only occurs in development.
		return null
	}

	const safeAreaEdges =
		Platform.OS === 'android' ? ANDROID_SAFE_AREA_EDGES : []

	return (
		<GestureHandlerRootView style={styles.flex}>
			<SafeAreaProvider>
				<ForvunoProvider theme={SDK_THEME}>
					<TripProvider>
						<SafeAreaView
							style={[
								styles.flex,
								{ backgroundColor: palette.backgroundSecondary },
								Platform.OS === 'android' && styles.androidInset,
							]}
							edges={safeAreaEdges}
						>
							<ThemeProvider
								value={{
									...navigationTheme,
									colors: {
										...navigationTheme.colors,
										background: palette.backgroundSecondary,
									},
								}}
							>
								<Stack
									screenOptions={{
										headerShown: false,
									}}
								>
									<Stack.Screen name="onboarding-1" />
									<Stack.Screen name="onboarding-2" />
									<Stack.Screen name="onboarding-3" />
									<Stack.Screen name="login" />
									<Stack.Screen name="signup" />
									<Stack.Screen name="verify-otp" />
									<Stack.Screen name="home" />
									<Stack.Screen name="my-trips" />
									<Stack.Screen name="create-trip" />
									<Stack.Screen name="trip-details" />
									<Stack.Screen name="+not-found" />
								</Stack>
								<StatusBar style="auto" />
							</ThemeProvider>
						</SafeAreaView>
					</TripProvider>
					{devTools && isHydrated && (
						<DevTools environment={DEV_TOOLS_ENVIRONMENT} />
					)}
				</ForvunoProvider>
			</SafeAreaProvider>
		</GestureHandlerRootView>
	)
}

const styles = StyleSheet.create({
	flex: {
		flex: 1,
	},
	androidInset: {
		paddingTop: ANDROID_CAMERA_PADDING,
	},
})

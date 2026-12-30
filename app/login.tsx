import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import TextField from '@/components/ui/TextField'
import { getErrorText, useStrings } from '@/i18n'
import { authService } from '@/services/auth/service'
import { ApiError } from '@/services/http-client'
import { profileService } from '@/services/profile/service'
import { useRouter } from 'expo-router'
import React, { useRef, useState } from 'react'
import {
	Alert,
	Keyboard,
	KeyboardAvoidingView,
	Platform,
	StyleSheet,
	type TextInputInstance,
	View,
} from 'react-native'

export default function LoginScreen() {
	const t = useStrings()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [loading, setLoading] = useState(false)
	const router = useRouter()
	const passwordRef = useRef<TextInputInstance>(null)

	const handleLogin = async () => {
		if (!email || !password) {
			Alert.alert(t.error, t.auth.fillAll)
			return
		}

		// CRITICAL: Dismiss keyboard *before* the async request.
		// This cues the OS that the form submission has started.
		Keyboard.dismiss()
		setLoading(true)

		try {
			await authService.login({ email, password })

			const profile = await profileService.getInfo()
			await profileService.storeData(profile)

			// The OS sees the password field lost focus, followed by a screen transition.
			// This is the heuristic that triggers the "Save Password" prompt.
			router.replace('/home')
		} catch (error: any) {
			const apiError = error as ApiError
			Alert.alert(
				t.auth.loginFailed,
				getErrorText(apiError, t.auth.loginFailedText),
			)
		} finally {
			setLoading(false)
		}
	}

	return (
		<KeyboardAvoidingView
			style={styles.keyboardView}
			behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
		>
			<PhotoScreen heroHeight={280} title={t.auth.signIn}>
				<View style={styles.content}>
					<TextField
						label={t.auth.email}
						value={email}
						onChangeText={setEmail}
						keyboardType="email-address"
						autoCapitalize="none"
						autoCorrect={false}
						autoComplete="email"
						textContentType="emailAddress"
						importantForAutofill="yes"
						returnKeyType="next"
						onSubmitEditing={() =>
							passwordRef.current?.focus()
						}
						blurOnSubmit={false}
					/>
					<TextField
						ref={passwordRef}
						label={t.auth.password}
						value={password}
						onChangeText={setPassword}
						secureTextEntry={true}
						autoCapitalize="none"
						autoCorrect={false}
						autoComplete="password"
						textContentType="password"
						importantForAutofill="yes"
						returnKeyType="done"
						onSubmitEditing={handleLogin}
					/>

					<Button
						title={t.auth.signIn}
						size="large"
						loading={loading}
						onPress={handleLogin}
					/>
					<Button
						title={t.auth.createAnAccount}
						variant="ghost"
						onPress={() => router.push('/signup')}
					/>
				</View>
			</PhotoScreen>
		</KeyboardAvoidingView>
	)
}

const styles = StyleSheet.create({
	keyboardView: {
		flex: 1,
	},
	content: {
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
		gap: 20,
	},
})

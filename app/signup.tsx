import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import TextField from '@/components/ui/TextField'
import { getErrorText, useStrings } from '@/i18n'
import { authService } from '@/services/auth/service'
import { ApiError } from '@/services/http-client'
import { useRouter } from 'expo-router'
import React, { useState } from 'react'
import {
	Alert,
	KeyboardAvoidingView,
	Platform,
	StyleSheet,
	View,
} from 'react-native'

export default function SignupScreen() {
	const t = useStrings()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [firstName, setFirstName] = useState('')
	const [lastName, setLastName] = useState('')
	const [loading, setLoading] = useState(false)
	const router = useRouter()

	const validateForm = () => {
		if (
			!email ||
			!password ||
			!confirmPassword ||
			!firstName ||
			!lastName
		) {
			Alert.alert(t.error, t.auth.fillAll)
			return false
		}

		if (password !== confirmPassword) {
			Alert.alert(t.error, t.auth.passwordsDiffer)
			return false
		}

		if (password.length < 8) {
			Alert.alert(t.error, t.auth.passwordShort)
			return false
		}

		// Check password strength
		const passwordRegex =
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
		if (!passwordRegex.test(password)) {
			Alert.alert(t.error, t.auth.passwordWeak)
			return false
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
		if (!emailRegex.test(email)) {
			Alert.alert(t.error, t.auth.invalidEmail)
			return false
		}

		return true
	}

	const handleSignup = async () => {
		if (!validateForm()) return

		setLoading(true)
		try {
			const response = await authService.preRegister({
				email,
				password,
				confirmPassword,
				firstName,
				lastName,
			})

			// Navigate to OTP verification screen
			router.push({
				pathname: '/verify-otp' as any,
				params: {
					otpToken: response.otpToken,
					email: email,
				},
			})
		} catch (error: any) {
			const apiError = error as ApiError
			Alert.alert(
				t.auth.signupFailed,
				getErrorText(apiError, t.auth.signupFailedText),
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
			<PhotoScreen heroHeight={220} title={t.auth.createAnAccount}>
				<View style={styles.content}>
					<View style={styles.names}>
						<TextField
							label={t.auth.firstName}
							containerStyle={styles.name}
							value={firstName}
							onChangeText={setFirstName}
							autoCapitalize="words"
							autoCorrect={false}
							autoComplete="given-name"
							textContentType="givenName"
							returnKeyType="next"
						/>
						<TextField
							label={t.auth.lastName}
							containerStyle={styles.name}
							value={lastName}
							onChangeText={setLastName}
							autoCapitalize="words"
							autoCorrect={false}
							autoComplete="family-name"
							textContentType="familyName"
							returnKeyType="next"
						/>
					</View>
					<TextField
						label={t.auth.email}
						value={email}
						onChangeText={setEmail}
						keyboardType="email-address"
						autoCapitalize="none"
						autoCorrect={false}
						autoComplete="email"
						textContentType="emailAddress"
						returnKeyType="next"
					/>
					<TextField
						label={t.auth.password}
						hint={t.auth.passwordHint}
						value={password}
						onChangeText={setPassword}
						secureTextEntry={true}
						autoCapitalize="none"
						autoComplete="password"
						textContentType="oneTimeCode"
						autoCorrect={false}
						returnKeyType="next"
						blurOnSubmit={false}
					/>
					<TextField
						label={t.auth.confirmPassword}
						value={confirmPassword}
						onChangeText={setConfirmPassword}
						secureTextEntry={true}
						autoCapitalize="none"
						autoComplete="password"
						textContentType="oneTimeCode"
						autoCorrect={false}
						returnKeyType="done"
						onSubmitEditing={handleSignup}
					/>

					<Button
						title={t.auth.createAccount}
						size="large"
						loading={loading}
						onPress={handleSignup}
					/>
					<Button
						title={t.auth.haveAccount}
						variant="ghost"
						onPress={() => router.back()}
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
	names: {
		flexDirection: 'row',
		gap: 12,
	},
	name: {
		flex: 1,
	},
})

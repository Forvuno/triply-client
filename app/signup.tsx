import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import TextField from '@/components/ui/TextField'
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
			Alert.alert('Error', 'Please fill in all fields')
			return false
		}

		if (password !== confirmPassword) {
			Alert.alert('Error', 'Passwords do not match')
			return false
		}

		if (password.length < 8) {
			Alert.alert('Error', 'Password must be at least 8 characters long')
			return false
		}

		// Check password strength
		const passwordRegex =
			/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
		if (!passwordRegex.test(password)) {
			Alert.alert(
				'Error',
				'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
			)
			return false
		}

		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
		if (!emailRegex.test(email)) {
			Alert.alert('Error', 'Please enter a valid email address')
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
				'Registration Failed',
				apiError.message || 'An error occurred during registration',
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
			<PhotoScreen heroHeight={220} title="Create an account">
				<View style={styles.content}>
					<View style={styles.names}>
						<TextField
							label="First name"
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
							label="Last name"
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
						label="Email"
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
						label="Password"
						hint="At least 8 characters, with an uppercase letter, a lowercase letter, a number and a special character."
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
						label="Confirm password"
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
						title="Create account"
						size="large"
						loading={loading}
						onPress={handleSignup}
					/>
					<Button
						title="I already have an account"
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

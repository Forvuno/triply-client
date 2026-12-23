import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import TextField from '@/components/ui/TextField'
import { authService } from '@/services/auth/service'
import { ApiError } from '@/services/http-client'
import { Logger } from '@/services/logger'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useEffect, useRef, useState } from 'react'
import {
	Alert,
	StyleSheet,
	type TextInputInstance,
	View,
} from 'react-native'

export default function VerifyOtpScreen() {
	const [otpCode, setOtpCode] = useState('')
	const [loading, setLoading] = useState(false)
	const [resendLoading, setResendLoading] = useState(false)
	const [timer, setTimer] = useState(60)
	const [canResend, setCanResend] = useState(false)
	const router = useRouter()
	const { otpToken, email } = useLocalSearchParams<{
		otpToken: string
		email: string
	}>()

	const otpInputRef = useRef<TextInputInstance>(null)

	useEffect(() => {
		// Auto-focus on OTP input
		setTimeout(() => {
			otpInputRef.current?.focus()
		}, 500)

		// Start countdown timer
		const countdown = setInterval(() => {
			setTimer((prev) => {
				if (prev <= 1) {
					setCanResend(true)
					clearInterval(countdown)
					return 0
				}
				return prev - 1
			})
		}, 1000)

		return () => clearInterval(countdown)
	}, [])

	const handleVerifyOtp = async () => {
		if (!otpCode || otpCode.length !== 6) {
			Alert.alert('Error', 'Please enter a valid 6-digit OTP code')
			return
		}

		if (!otpToken) {
			Alert.alert(
				'Error',
				'Missing OTP token. Please try registration again.',
			)
			return
		}

		setLoading(true)
		try {
			await authService.verifyOtp({
				otpCode,
				otpToken,
			})

			router.replace('/home')
		} catch (error: any) {
			Logger.error('OTP verification error:', error)
			const apiError = error as ApiError
			Alert.alert(
				'Verification Failed',
				apiError.message || 'Invalid OTP code. Please try again.',
			)
		} finally {
			setLoading(false)
		}
	}

	const handleResendOtp = async () => {
		if (!email) {
			Alert.alert(
				'Error',
				'Email not found. Please try registration again.',
			)
			return
		}

		setResendLoading(true)
		try {
			await authService.resendOtp(email)
			Alert.alert('Success', 'OTP has been resent to your email')

			// Reset timer
			setTimer(60)
			setCanResend(false)

			// Start countdown again
			const countdown = setInterval(() => {
				setTimer((prev) => {
					if (prev <= 1) {
						setCanResend(true)
						clearInterval(countdown)
						return 0
					}
					return prev - 1
				})
			}, 1000)
		} catch (error: any) {
			const apiError = error as ApiError
			Alert.alert(
				'Resend Failed',
				apiError.message || 'Failed to resend OTP. Please try again.',
			)
		} finally {
			setResendLoading(false)
		}
	}

	const formatTime = (seconds: number) => {
		const mins = Math.floor(seconds / 60)
		const secs = seconds % 60
		return `${mins}:${secs.toString().padStart(2, '0')}`
	}

	return (
		<PhotoScreen
			heroHeight={240}
			title="Check your email"
			subtitle={`We sent a 6-digit code to ${email}.`}
		>
			<View style={styles.content}>
				<TextField
					ref={otpInputRef}
					label="Code"
					style={styles.code}
					value={otpCode}
					onChangeText={(text) => {
						// Only allow numbers and limit to 6 digits
						const numericText = text
							.replace(/[^0-9]/g, '')
							.substring(0, 6)
						setOtpCode(numericText)
					}}
					keyboardType="numeric"
					maxLength={6}
					autoCapitalize="none"
					autoCorrect={false}
				/>

				<Button
					title="Verify"
					size="large"
					loading={loading}
					onPress={handleVerifyOtp}
				/>
				<Button
					title={
						canResend
							? 'Send a new code'
							: `Send a new code in ${formatTime(timer)}`
					}
					variant="ghost"
					disabled={!canResend}
					loading={resendLoading}
					onPress={handleResendOtp}
				/>
				<Button
					title="Back to sign up"
					variant="ghost"
					onPress={() => router.back()}
				/>
			</View>
		</PhotoScreen>
	)
}

const styles = StyleSheet.create({
	content: {
		width: '100%',
		maxWidth: 480,
		alignSelf: 'center',
		gap: 20,
	},
	code: {
		fontSize: 28,
		fontWeight: '700',
		letterSpacing: 8,
	},
})

import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import RouteLine from '@/components/ui/RouteLine'
import { Logger } from '@/services/logger'
import { markOnboardingCompleted } from '@/utils/onboarding'
import { type Href, useRouter } from 'expo-router'
import React, { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

const PAGE_COUNT = 3

interface OnboardingPageProps {
	page: number
	// Gives the page its colour
	city: string
	title: string
	description: string
	// A sample of the real screen this page talks about
	children: ReactNode
	// Left out on the last page
	next?: Href
}

export default function OnboardingPage({
	page,
	city,
	title,
	description,
	children,
	next,
}: OnboardingPageProps) {
	const router = useRouter()

	const finish = async () => {
		try {
			await markOnboardingCompleted()
		} catch (error) {
			Logger.error('Error completing onboarding:', error)
		}
		router.replace('/login')
	}

	return (
		<PhotoScreen
			city={city}
			heroHeight={330}
			title={title}
			subtitle={description}
			footer={
				next ? (
					<>
						<Button
							title="Next"
							size="large"
							onPress={() => router.replace(next)}
						/>
						<Button title="Skip" variant="ghost" onPress={finish} />
					</>
				) : (
					<Button title="Get started" size="large" onPress={finish} />
				)
			}
		>
			<View accessible accessibilityLabel={`Page ${page} of ${PAGE_COUNT}`}>
				<RouteLine stops={PAGE_COUNT} reached={page - 1} />
			</View>
			<View
				style={styles.sample}
				accessibilityElementsHidden
				importantForAccessibility="no-hide-descendants"
			>
				{children}
			</View>
		</PhotoScreen>
	)
}

const styles = StyleSheet.create({
	sample: {
		marginTop: 24,
		pointerEvents: 'none',
	},
})

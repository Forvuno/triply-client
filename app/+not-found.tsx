import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import { useRouter } from 'expo-router'

export default function NotFoundScreen() {
	const router = useRouter()

	return (
		<PhotoScreen
			heroHeight={360}
			title="Page not found"
			subtitle="The link may be old or mistyped."
		>
			{/* The start route sends signed-in people home and everyone else to sign in */}
			<Button
				title="Go to home"
				size="large"
				onPress={() => router.replace('/')}
			/>
		</PhotoScreen>
	)
}

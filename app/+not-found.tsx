import Button from '@/components/ui/Button'
import PhotoScreen from '@/components/ui/PhotoScreen'
import { useStrings } from '@/i18n'
import { useRouter } from 'expo-router'

export default function NotFoundScreen() {
	const t = useStrings()
	const router = useRouter()

	return (
		<PhotoScreen
			heroHeight={360}
			title={t.notFound.title}
			subtitle={t.notFound.subtitle}
		>
			{/* The start route sends signed-in people home and everyone else to sign in */}
			<Button
				title={t.goHome}
				size="large"
				onPress={() => router.replace('/')}
			/>
		</PhotoScreen>
	)
}

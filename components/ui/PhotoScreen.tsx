import CityPhoto, { PhotoLabel } from '@/components/ui/CityPhoto'
import ScreenHeader from '@/components/ui/ScreenHeader'
import { ON_COLOR } from '@/constants/Colors'
import { themedStyles, usePalette } from '@/hooks/usePalette'
import { useStrings } from '@/i18n'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import React, { ReactNode, useState } from 'react'
import {
	Modal,
	Platform,
	Pressable,
	ScrollView,
	Text,
	TouchableOpacity,
	View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export const SCREEN_PADDING = 20

interface PhotoScreenProps {
	// Left out, the hero has the brand colour
	city?: string
	imageUrl?: string | null
	heroHeight: number
	title: string
	subtitle?: string
	onHeroPress?: () => void
	// Shows a back button in place of the wordmark
	onBack?: () => void
	// Right side of the top bar
	action?: ReactNode
	// Stays below the scrolling content
	footer?: ReactNode
	// Opens the screen as a modal, and is called to close it
	onModalClose?: () => void
	children?: ReactNode
}

export function useTopInset() {
	const insets = useSafeAreaInsets()
	// On Android the root layout already keeps screens below the status bar.
	return Platform.OS === 'android' ? 0 : insets.top
}

export default function PhotoScreen({
	city,
	imageUrl,
	heroHeight,
	title,
	subtitle,
	onHeroPress,
	onBack,
	action,
	footer,
	onModalClose,
	children,
}: PhotoScreenProps) {
	const palette = usePalette()
	const styles = useStyles()
	const t = useStrings()
	const insets = useSafeAreaInsets()
	const screenInset = useTopInset()
	const inModal = !!onModalClose
	// A Modal is not kept below the status bar by the root layout
	const topInset = inModal ? insets.top : screenInset
	// On iOS a Modal keeps the status bar it opened over if the style is set before it is shown
	const [modalReady, setModalReady] = useState(Platform.OS !== 'ios')
	const [heroPassed, setHeroPassed] = useState(false)
	const statusBarStyle = heroPassed ? 'auto' : 'light'

	const screen = (
		<View style={styles.container}>
			{topInset > 0 &&
				(inModal ? (
					modalReady && <StatusBar style={statusBarStyle} />
				) : (
					<Stack.Screen options={{ statusBarStyle }} />
				))}
			<ScrollView
				showsVerticalScrollIndicator={false}
				bounces={false}
				keyboardShouldPersistTaps="handled"
				keyboardDismissMode="on-drag"
				contentContainerStyle={{
					paddingBottom: footer ? 24 : 32 + insets.bottom,
				}}
				scrollEventThrottle={16}
				onScroll={({ nativeEvent }) =>
					setHeroPassed(
						nativeEvent.contentOffset.y > heroHeight - topInset,
					)
				}
			>
				<CityPhoto
					city={city}
					imageUrl={imageUrl}
					style={{ minHeight: heroHeight }}
				>
					{imageUrl && (
						<LinearGradient
							colors={['rgba(0,0,0,0.45)', 'transparent']}
							style={styles.topShade}
						/>
					)}
					<View style={[styles.topBar, { marginTop: topInset }]}>
						{onBack ? (
							<TouchableOpacity
								style={styles.back}
								onPress={onBack}
								accessibilityRole="button"
								accessibilityLabel={t.back}
							>
								<Ionicons
									name="arrow-back"
									size={24}
									color={palette.text}
								/>
							</TouchableOpacity>
						) : (
							!inModal && (
								<Text style={styles.wordmark}>Tripvuno</Text>
							)
						)}
						{action}
					</View>
					<Pressable
						style={styles.hero}
						disabled={!onHeroPress}
						onPress={onHeroPress}
						accessibilityRole={onHeroPress ? 'button' : 'header'}
					>
						<PhotoLabel imageUrl={imageUrl} style={styles.heroText}>
							<Text style={styles.title}>{title}</Text>
							{subtitle && (
								<Text style={styles.subtitle}>{subtitle}</Text>
							)}
						</PhotoLabel>
					</Pressable>
				</CityPhoto>
				<View style={styles.content}>{children}</View>
			</ScrollView>

			{footer && (
				<View
					style={[
						styles.footer,
						{ paddingBottom: 12 + insets.bottom },
					]}
				>
					{footer}
				</View>
			)}

			{heroPassed && (
				<View style={[styles.passedBar, { paddingTop: topInset }]}>
					{onBack && <ScreenHeader title={title} onBack={onBack} />}
				</View>
			)}
		</View>
	)

	if (!inModal) return screen

	return (
		<Modal
			visible
			animationType="slide"
			// shortcut: on iOS a theme change made while this is open shows after it closes; overFullScreen avoids that but loses the white status bar
			presentationStyle="fullScreen"
			onRequestClose={onModalClose}
			onShow={() => setModalReady(true)}
		>
			{screen}
		</Modal>
	)
}

const useStyles = themedStyles((palette) => ({
	container: {
		flex: 1,
		backgroundColor: palette.backgroundSecondary,
	},
	topShade: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		height: 140,
	},
	topBar: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingHorizontal: SCREEN_PADDING,
		paddingVertical: 8,
	},
	wordmark: {
		fontSize: 22,
		fontWeight: '800',
		letterSpacing: -0.5,
		color: ON_COLOR,
	},
	back: {
		width: 44,
		height: 44,
		borderRadius: 22,
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: palette.background,
	},
	hero: {
		flex: 1,
		justifyContent: 'flex-end',
	},
	heroText: {
		paddingHorizontal: SCREEN_PADDING,
		paddingTop: 72,
		paddingBottom: 24,
	},
	title: {
		fontSize: 40,
		lineHeight: 44,
		fontWeight: '800',
		letterSpacing: -1,
		color: ON_COLOR,
	},
	subtitle: {
		marginTop: 8,
		fontSize: 16,
		lineHeight: 22,
		fontWeight: '500',
		color: ON_COLOR,
	},
	content: {
		paddingHorizontal: SCREEN_PADDING,
		paddingTop: 20,
	},
	footer: {
		gap: 4,
		paddingHorizontal: SCREEN_PADDING,
		paddingTop: 12,
		borderTopWidth: 1,
		borderTopColor: palette.secondary,
	},
	passedBar: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		backgroundColor: palette.backgroundSecondary,
	},
}))

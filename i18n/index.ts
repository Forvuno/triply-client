import { Logger } from '@/services/logger'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useSyncExternalStore } from 'react'
import { en, type Strings } from './en'
import { tr } from './tr'

export type { Strings }
export type Language = 'en' | 'tr'

const STORAGE_KEY = 'language'
const STRINGS: Record<Language, Strings> = { en, tr }

const phoneLanguage: Language = Intl.DateTimeFormat()
	.resolvedOptions()
	.locale.startsWith('tr')
	? 'tr'
	: 'en'

let language = phoneLanguage
const listeners = new Set<() => void>()

const apply = (next: Language) => {
	language = next
	listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
	listeners.add(listener)
	return () => {
		listeners.delete(listener)
	}
}

// Resolves once the saved choice is loaded; until then the phone's language is used
export const languageReady: Promise<void> = AsyncStorage.getItem(STORAGE_KEY)
	.then((saved) => {
		if (saved === 'en' || saved === 'tr') apply(saved)
	})
	.catch((error) => Logger.error('Error reading language:', error))

export const setLanguage = (next: Language) => {
	apply(next)
	AsyncStorage.setItem(STORAGE_KEY, next).catch((error) =>
		Logger.error('Error saving language:', error),
	)
}

// In components use the hooks below, so they update when the language changes
export const getLanguage = () => language
export const getStrings = () => STRINGS[language]
export const getLocale = () => (language === 'tr' ? 'tr-TR' : 'en-US')

export const useLanguage = () =>
	// Web's static HTML is always English
	useSyncExternalStore(subscribe, getLanguage, (): Language => 'en')

export const useStrings = () => STRINGS[useLanguage()]

export const formatMoney = (dollars: number) =>
	`$${dollars.toLocaleString(getLocale(), { maximumFractionDigits: 2 })}`

// Server messages are English: other languages show only the errors they have a text for
export const getErrorText = (
	error: { code?: string; message?: string },
	fallback: string,
) =>
	getStrings().serverErrors[error.code ?? ''] ??
	((language === 'en' && error.message) || fallback)

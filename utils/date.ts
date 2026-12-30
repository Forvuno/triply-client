import { getLanguage, getLocale } from '@/i18n'

export const formatDateOnly = (dateInput: Date | string) => {
	const d = new Date(dateInput)
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
		2,
		'0',
	)}-${String(d.getDate()).padStart(2, '0')}`
}

// Without a time, date-only strings parse as UTC and can show the day before.
export const parseDateOnly = (date: string) => new Date(`${date}T00:00`)

const formatDay = (date: Date) =>
	date.toLocaleDateString(getLocale(), { month: 'short', day: 'numeric' })

export const formatDateRange = (startDate: string, endDate: string) => {
	const start = parseDateOnly(startDate)
	const end = parseDateOnly(endDate)
	if (startDate === endDate) return formatDay(start)
	const sameMonth =
		start.getMonth() === end.getMonth() &&
		start.getFullYear() === end.getFullYear()
	if (!sameMonth) return `${formatDay(start)} – ${formatDay(end)}`
	// The month goes last in Turkish
	return getLanguage() === 'tr'
		? `${start.getDate()} – ${formatDay(end)}`
		: `${formatDay(start)} – ${end.getDate()}`
}

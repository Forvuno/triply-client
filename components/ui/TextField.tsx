import Colors from '@/constants/Colors'
import React from 'react'
import {
	StyleSheet,
	Text,
	TextInput,
	type TextInputInstance,
	type TextInputProps,
	View,
	type ViewStyle,
} from 'react-native'

const palette = Colors.light

interface TextFieldProps extends TextInputProps {
	label: string
	hint?: string
	containerStyle?: ViewStyle
	ref?: React.Ref<TextInputInstance>
}

export default function TextField({
	label,
	hint,
	containerStyle,
	style,
	...inputProps
}: TextFieldProps) {
	return (
		<View style={containerStyle}>
			<Text style={styles.label}>{label}</Text>
			<TextInput
				accessibilityLabel={label}
				style={[styles.input, style]}
				{...inputProps}
			/>
			{hint && <Text style={styles.hint}>{hint}</Text>}
		</View>
	)
}

const styles = StyleSheet.create({
	label: {
		marginBottom: 8,
		fontSize: 16,
		fontWeight: '600',
		color: palette.text,
	},
	input: {
		minHeight: 56,
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderWidth: 1,
		borderColor: palette.icon,
		borderRadius: 16,
		fontSize: 16,
		color: palette.text,
		backgroundColor: palette.background,
	},
	hint: {
		marginTop: 8,
		fontSize: 14,
		lineHeight: 20,
		color: palette.icon,
	},
})

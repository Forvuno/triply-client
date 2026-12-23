import Colors from '@/constants/Colors'
import React from 'react'
import { StyleSheet, View } from 'react-native'

const palette = Colors.light

interface RouteLineProps {
	stops: number
	// Index of the last stop reached. Left out, the line shows a whole route with solid ends.
	reached?: number
}

export default function RouteLine({ stops, reached }: RouteLineProps) {
	return (
		<View style={styles.line}>
			{Array.from({ length: stops }, (_, stop) => {
				const isEnd = stop === 0 || stop === stops - 1
				const isAhead = reached !== undefined && stop > reached
				const isSolid = reached === undefined ? isEnd : !isAhead
				return (
					<React.Fragment key={stop}>
						{stop > 0 && (
							<View
								style={[
									styles.segment,
									isAhead && styles.segmentAhead,
								]}
							/>
						)}
						<View
							style={[
								styles.stop,
								isEnd && styles.end,
								isSolid && styles.solid,
								isAhead && styles.stopAhead,
							]}
						/>
					</React.Fragment>
				)
			})}
		</View>
	)
}

const styles = StyleSheet.create({
	line: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	segment: {
		flex: 1,
		height: 2,
		backgroundColor: palette.primary,
	},
	segmentAhead: {
		backgroundColor: palette.secondary,
	},
	stop: {
		width: 10,
		height: 10,
		borderRadius: 5,
		borderWidth: 2,
		borderColor: palette.primary,
	},
	end: {
		width: 14,
		height: 14,
		borderRadius: 7,
	},
	solid: {
		backgroundColor: palette.primary,
	},
	stopAhead: {
		borderColor: palette.secondary,
	},
})

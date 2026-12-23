import { installDevTools } from '@forvuno/sdk/devtools'
import { devTools } from './flag'

// First import of app/_layout.tsx: runs after Expo has installed its fetch, before the app's own code logs or fetches.
if (devTools) {
	installDevTools()
}

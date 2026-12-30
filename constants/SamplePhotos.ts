const BUCKET = 'https://bekarasu-triply.s3.eu-central-1.amazonaws.com'

// The intro opens before sign-in, when the server's city list can't be read yet.
// These are the photos the server has for the same cities.
export const SAMPLE_PHOTOS = {
	florence: `${BUCKET}/Florence_Duomo_from_Michelangelo_hill.jpg`,
	istanbul: `${BUCKET}/2560px-Istanbul_panorama_16293921746.jpg`,
	paris: `${BUCKET}/Eiffel_tower_from_trocadero.jpg`,
	rome: `${BUCKET}/The_Colosseum.jpg`,
}

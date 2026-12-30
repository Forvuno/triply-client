# Tripvuno App - Design System Documentation

## Overview
This document outlines the modern, user-friendly design system implemented for the Tripvuno travel planning app. The design focuses on creating an engaging, intuitive experience that encourages users to explore and plan their adventures.

## Design Principles

### 1. **Visual Hierarchy**
- Clear typography scales with meaningful spacing
- Strategic use of color to guide user attention
- Consistent spacing between sections

### 2. **Photo-led**
- The city's photo carries the screen; titles are white on the photo
- Photos come from the backend (`imageUrl`, stored on S3). Never bundle or link other photos
- The intro opens before sign-in, so it links the same S3 files from `constants/SamplePhotos.ts`
- A city without a photo, or whose photo fails to load, gets the shared drawing `assets/images/city-fallback.png`, never a plain colour
- Screens without a city (sign in, sign up) use the brand colour `BRAND_DARK`

### 3. **User Experience**
- Touch-friendly button sizes (minimum 44px touch targets)
- Consistent spacing using 8px grid system
- Intuitive navigation with clear visual cues

## Color Palette

The app follows the phone's light or dark setting. The values below are the light theme; both palettes are in `constants/Colors.ts`, and `hooks/usePalette.ts` gives styles the right one.

### Dark theme
- **Background**: `#15232f`, **Surface**: `#1f3243`, **Borders**: `#37495a`
- **Text Primary**: `#f9fafb`, **Text Secondary**: `#d1d5db`
- **Primary** (links, icons): `#9fbfca`; the primary button stays `#3a7093` with white text
- Photos, the city drawing and the brand hero are the same in both themes

### Primary Colors
Taken from the app icon: navy, sea blue and cream.
- **Primary**: `#3a7093` (sea blue)
- **Brand Dark**: `#22384c` (navy)
- **Primary Light**: `#e6eff3`, also the background of a selected card

### Neutral Colors
- **Text Primary**: `#1f2937` (Gray 800)
- **Text Secondary**: `#5f6b78`
- **Background**: `#fbf6ec` (cream)
- **Surface**: `#ffffff` (White)
- **Border**: `#f0e9da`

### Semantic Colors
- **Success**: `#10b981` (Emerald 500)
- **Warning**: `#f59e0b` (Amber 500)
- **Error**: `#ef4444` (Red 500)

## Typography

### Font Weights
- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700
- **Extra Bold**: 800

### Font Scales
- **Hero Title**: 40px, weight 800, letter-spacing -1
- **Title**: 26px, weight 800, letter-spacing -0.5
- **Section Title**: 22px, weight 700
- **Body Large**: 18px, weight 500
- **Body**: 16px, weight 400
- **Caption**: 14px, weight 500
- **Small**: 12px, weight 500

## Component Library

### 1. **Buttons**
- `components/ui/Button.tsx`, radius 28, optional Ionicons `icon`
- Primary: `#3a7093` with white text, no gradient or shadow
- Secondary: `#e9e3d6`; ghost: text only

### 2. **Cards**
- Background `#ffffff`, border 1px solid `#e9e3d6`, radius 20px, padding 16px
- No shadow

### 3. **Input Fields**
- `components/ui/TextField.tsx`: label above, optional hint below, radius 16px, at least 56px high

### 4. **Photo parts**
- `PhotoScreen`: scrolling screen with the photo hero, status bar colours, back button and optional fixed footer
- `CityPhoto`: the city's photo or the shared drawing; the brand colour when there is no city. `PhotoLabel` darkens the photo behind white text
- `CityTile`: city tile with an optional selected check

### 5. **Icons**
- `IconText`: a small Ionicons icon beside a fact (dates, duration, budget, places, walking)
- Keep icons next to facts and choices. Activity icons come from the backend (`criteria.icon`)

## Screen-Specific Improvements

### Home
- Hero: photo of the next trip's city, "Rome in 12 days", dates, length and budget. "Where to next?" when there is no trip
- Later trips as rows with a 72px photo; popular destinations as photo tiles

### My trips
- One photo card per trip with the first city's photo, city names, dates, duration, budget and places

### Trip details
- Hero: the selected city. City tabs with small round photos, then the map and one card per day
- A day's colour is the same on its card, its stops and its line on the map

### Create trip
- Popular cities in one swipeable row; search results and chosen cities with a photo
- Reorder cities by dragging the handle on the left
- City form: photo hero, budget, days, then activity cards (icon, name, description) grouped by category

### Loading, onboarding, sign in
- Loading: photo of the trip's cities, progress line and an icon for each step
- Onboarding: city photos with a sample of the real screen; sign in, sign up and code entry: brand colour

## Design Tokens

### Spacing Scale
- `4px` - xs
- `8px` - sm
- `12px` - md
- `16px` - lg
- `20px` - xl
- `24px` - 2xl
- `32px` - 3xl
- `40px` - 4xl
- `48px` - 5xl

### Border Radius
- `8px` - Small elements
- `12px` - Medium elements
- `16px` - Standard elements
- `20px` - Cards and photo tiles
- `28px` - Buttons

### Shadows
- None on cards and buttons; borders and photos separate content

## Accessibility Considerations

1. **Color Contrast**
   - All text meets WCAG 2.1 AA standards
   - Interactive elements have sufficient contrast

2. **Touch Targets**
   - Minimum 44px touch targets for all interactive elements
   - Adequate spacing between adjacent targets

3. **Typography**
   - Readable font sizes (minimum 16px for body text)
   - Sufficient line height for readability

## Future Enhancements

1. **Animations**
   - Micro-interactions for enhanced user experience
   - Page transition animations
   - Loading state animations

2. **Advanced Components**
   - Custom date picker with improved UX
   - Enhanced image components with lazy loading
   - Advanced form validation with visual feedback

## Implementation Notes

### Dependencies Added
- `expo-linear-gradient` for the shade behind text on photos
- Enhanced TypeScript typing throughout

### Component Structure
- Modular component design for reusability
- Consistent prop interfaces across components
- Proper TypeScript definitions for all props

### Performance Considerations
- Minimal re-renders through proper state management

This design system provides a solid foundation for a modern, engaging travel planning application that users will find both beautiful and functional.
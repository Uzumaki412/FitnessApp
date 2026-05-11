# Fitness Tracking App

A React Native fitness tracking application built with Expo that helps users log meals, track macros, and achieve their fitness goals.

## Features

### 🍽️ Food Logging

- **USDA FoodData Central Integration** — Search real food items from the USDA database
- **Real-time Macro Tracking** — Log calories, protein, carbs, and fats with instant totals
- **Serving Size Adjustment** — Automatically scale macros when changing serving sizes
- **Swipe-to-Delete** — Quick removal of logged items with automatic total recalculation
- **Edit Functionality** — Modify serving amounts and macros after logging

### 🎯 Goal Setting & Tracking

- **Onboarding Flow** — Easy-to-use setup with personal metrics (age, height, weight, goals)
- **Weight Loss Pace Selection** — Three options (mild, regular, extreme) with live calorie impact preview
- **Calorie Targets** — Daily calorie deficit calculations based on selected pace
- **Macro Targets** — Protein, carb, and fat goals displayed alongside consumed values
- **Progress Visualization** — Calorie progress bar showing consumed vs. target

### 📊 Dashboard

- **Quick Stats** — At-a-glance view of calories eaten vs. target
- **Macro Breakdown** — Protein, carbs, and fats consumed and targeted
- **Food Diary** — List of all logged foods with easy editing and deletion

### 🎨 UI/UX

- **Dark/Light Mode** — Theme context with color management
- **Floating Navigation** — Modern bottom navigation with Home + Add Food buttons
- **Clean Design** — Intuitive interface focused on core functionality

## Tech Stack

- **Framework:** React Native + Expo (SDK 54)
- **State Management:** React Hooks (useState, useEffect, useRef, useMemo)
- **Animations:** Animated API + PanResponder for swipe gestures
- **API:** USDA FoodData Central (free tier)
- **Styling:** React Native StyleSheet

## Installation

### Prerequisites

- Node.js (v14+)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`

### Setup

1. **Clone/Navigate to project:**

   ```bash
   cd fitnessApp
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set USDA API Key:**
   Create a `.env` file in the project root:

   ```
   EXPO_PUBLIC_USDA_API_KEY=your_api_key_here
   ```

   Get a free key at: https://fdc.nal.usda.gov/api-key-signup.html

4. **Start the app:**
   ```bash
   npm start
   ```
   Then press `i` for iOS or `a` for Android in the terminal, or scan the QR code with Expo Go app.

## Usage

### Onboarding

1. Enter personal metrics (age, height, weight, goal weight)
2. Select activity level
3. Choose weight loss pace (mild/regular/extreme)
4. Review calculated calorie and macro targets

### Logging Food

1. Tap the **+** button at the bottom
2. Tap **Log Food**
3. Search for food in the USDA database (min. 2 characters)
4. Tap a food result to add it
5. Edit serving size or amount in the food detail view if needed

### Editing Food

1. Tap on any logged food item
2. Adjust serving amount or size
3. Macros auto-scale as you change serving size
4. Tap "Save Changes"

### Deleting Food

1. Swipe left on a logged food item
2. Tap the red **Delete** button
3. Totals update automatically

## Project Structure

```
fitnessApp/
├── components/
│   ├── Dashboard.js          # Main diary, food logging, metrics
│   ├── OnboardingFlow.js     # Initial setup and goal configuration
│   ├── MealLogger.js         # Alternative logging interface
│   ├── RecipeBuilder.js      # Recipe management
│   └── WaterIntake.js        # Water tracking component
├── services/
│   └── usdaFoodDataCentral.js  # USDA API wrapper
├── utils/
│   └── calculator.js         # Fitness calculations (BMR, TDEE, macros)
├── contexts/
│   └── ThemeContext.js       # Dark/light mode management
├── App.js                     # Root component
├── app.json                   # Expo configuration
├── package.json
├── .env                       # API keys (create this)
└── README.md                  # This file
```

## Key Calculations

### Basal Metabolic Rate (BMR)

Uses **Mifflin-St Jeor formula**:

- BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) ± 5
- Multiplied by activity level (1.2 sedentary → 1.9 extremely active)

### Calorie Target

- Base: Maintenance calories × activity level
- Deficit: -275 kcal (mild), -550 kcal (regular), -1100 kcal (extreme)
- Safety floor: 1500 kcal (male), 1200 kcal (female)

### Protein Goal

- Formula: (1.8 + (activityLevel - 1.2) × 0.35) × max(currentWeight, goalWeight)
- Range: ~1.8–2.15 g/kg based on activity

### Macro Distribution

- **Protein:** 30% of calorie target (÷ 4 cal/g)
- **Fats:** 25% of calorie target (÷ 9 cal/g)
- **Carbs:** Remaining calories (÷ 4 cal/g)

## API Integration

### USDA FoodData Central

- **Endpoint:** `https://api.nal.usda.gov/fdc/v1/foods/search`
- **Rate Limit:** Free tier allows reasonable requests
- **Nutrient IDs Used:**
  - Calories: 1008
  - Protein: 1003
  - Carbs: 1005
  - Fat: 1004

### Error Handling

- Debounced search (350ms) to reduce API calls
- AbortController for cancellation on component unmount
- Clear error messages if API key is missing or invalid

## Features Implemented

✅ Onboarding with test profile defaults  
✅ USDA food search integration  
✅ Real-time macro calculation  
✅ Swipe-to-delete with animations  
✅ Auto-scaling macros on serving size change  
✅ Calorie progress tracking  
✅ Weight loss pace selector with previews  
✅ Dark/light theme support  
✅ Edit food details  
✅ Floating navigation

## Features Coming Soon

- 🏃 Exercise logging and calorie burn tracking
- 📊 Weekly/monthly progress charts
- ⭐ Favorite meals and quick-add
- 🔖 Meal recipe templates
- 📱 Barcode scanning (expo-barcode-scanner installed)
- ☁️ Backend sync and user accounts
- 📈 Progress photos and weight tracking

## Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_USDA_API_KEY=your_free_api_key_from_fdc.nal.usda.gov
```

The app will show a clear error if this variable is missing.

## Testing

### Test Profile (Built-in)

The onboarding has test defaults for quick testing:

- Age: 20
- Height: 6 feet (183 cm)
- Weight: 105 kg
- Goal: 80 kg
- Activity: Moderately active
- Pace: Regular (0.5 kg/week)

## Troubleshooting

### "Could not fetch USDA foods right now"

- ✓ Check API key is set in `.env`
- ✓ Verify key is valid at https://fdc.nal.usda.gov
- ✓ Restart the app after adding `.env`

### Macros not updating

- ✓ Wait for USDA search results to load (2+ characters required)
- ✓ Ensure food has nutritional data available
- ✓ Try a different food search

### Swipe delete not working

- ✓ Swipe left on the food row
- ✓ Red Delete button should appear
- ✓ Tap Delete button to confirm

## Development

### Adding a New Component

1. Create file in `components/`
2. Import required React Native modules
3. Use `useTheme()` for color consistency
4. Export as default

### Modifying Calculations

Edit `utils/calculator.js` and update the corresponding calculation function.

### Styling

All styles are inline in components using `StyleSheet.create()`. Update the relevant component's styles object.

## Contributing

To contribute improvements:

1. Test locally with `npm start`
2. Verify no errors in console
3. Test on both dark and light modes
4. Update this README if adding features

## License

Personal fitness tracking project.

## Support

For issues or questions about the app, check:

- USDA API docs: https://fdc.nal.usda.gov/api-documentation.html
- Expo docs: https://docs.expo.dev/
- React Native docs: https://reactnative.dev/

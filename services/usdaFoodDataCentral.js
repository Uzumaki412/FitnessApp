const USDA_API_BASE_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';

const CALORIES_NUTRIENT_ID = 1008;
const PROTEIN_NUTRIENT_ID = 1003;
const CARBS_NUTRIENT_ID = 1005;
const FAT_NUTRIENT_ID = 1004;

function getNutrientValue(foodNutrients = [], nutrientId) {
  const match = foodNutrients.find((nutrient) => nutrient.nutrientId === nutrientId);
  if (!match || typeof match.value !== 'number') {
    return 0;
  }
  return match.value;
}

function getServingSizeText(food) {
  if (food.householdServingFullText) {
    return food.householdServingFullText;
  }

  if (typeof food.servingSize === 'number' && food.servingSizeUnit) {
    return `${food.servingSize} ${food.servingSizeUnit}`;
  }

  return '100 g';
}

function mapUsdaFood(food) {
  return {
    fdcId: food.fdc_id,
    name: food.description || 'Unknown food',
    servingSize: getServingSizeText(food),
    calories: Math.round(getNutrientValue(food.foodNutrients, CALORIES_NUTRIENT_ID)),
    protein: Math.round(getNutrientValue(food.foodNutrients, PROTEIN_NUTRIENT_ID) * 10) / 10,
    carbs: Math.round(getNutrientValue(food.foodNutrients, CARBS_NUTRIENT_ID) * 10) / 10,
    fats: Math.round(getNutrientValue(food.foodNutrients, FAT_NUTRIENT_ID) * 10) / 10,
  };
}

export async function searchUsdaFoods(query, signal) {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return [];
  }

  const apiKey = process.env.EXPO_PUBLIC_USDA_API_KEY;
  if (!apiKey) {
    throw new Error('USDA API key not configured. Set EXPO_PUBLIC_USDA_API_KEY environment variable.');
  }

  const endpoint = `${USDA_API_BASE_URL}?query=${encodeURIComponent(trimmedQuery)}&pageSize=12&api_key=${encodeURIComponent(apiKey)}`;

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`USDA request failed: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();
    const foods = Array.isArray(data.foods) ? data.foods : [];

    return foods.map(mapUsdaFood);
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    throw new Error(`USDA API error: ${err.message}`);
  }
}

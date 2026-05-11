/**
 * Calculate maintenance calories using Mifflin-St Jeor formula
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {number} age - Age in years
 * @param {string} gender - 'male' or 'female'
 * @param {number} activityLevel - 1.2 (sedentary) to 1.9 (very active)
 * @returns {number} Daily maintenance calories
 */
export const calculateMaintenanceCalories = (weight, height, age, gender, activityLevel) => {
  let bmr;

  if (gender.toLowerCase() === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  return Math.round(bmr * activityLevel);
};

/**
 * Calculate daily calorie target using Mifflin-St Jeor formula
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {number} age - Age in years
 * @param {string} gender - 'male' or 'female'
 * @param {number} activityLevel - 1.2 (sedentary) to 1.9 (very active)
 * @param {number} goalWeight - Goal weight in kg
 * @param {string} weightLossPace - 'mild' | 'regular' | 'extreme'
 * @returns {number} Daily calorie target
 */
export const calculateCalorieTarget = (weight, height, age, gender, activityLevel, goalWeight, weightLossPace = 'regular') => {
  const maintenanceCalories = calculateMaintenanceCalories(weight, height, age, gender, activityLevel);
  const isCutting = typeof goalWeight === 'number' && !Number.isNaN(goalWeight) ? goalWeight < weight : false;

  if (!isCutting) {
    return maintenanceCalories;
  }

  const dailyDeficitByPace = {
    mild: 275,
    regular: 550,
    extreme: 1100,
  };
  const selectedDeficit = dailyDeficitByPace[weightLossPace] || dailyDeficitByPace.regular;
  const minimumCalories = gender.toLowerCase() === 'male' ? 1500 : 1200;

  return Math.max(Math.round(maintenanceCalories - selectedDeficit), minimumCalories);
};

/**
 * Calculate daily protein goal in grams
 * @param {number} currentWeight - Current weight in kg
 * @param {number} goalWeight - Goal weight in kg
 * @param {number} activityLevel - Activity level multiplier
 * @returns {number} Daily protein goal in grams
 */
export const calculateProteinGoal = (currentWeight, goalWeight, activityLevel) => {
  const proteinPerKg = 1.8 + (activityLevel - 1.2) * 0.35;
  const baseTarget = Math.max(currentWeight, goalWeight) * proteinPerKg;
  return Math.round(baseTarget);
};

/**
 * Calculate daily water intake in liters
 * @param {number} weight - Current weight in kg
 * @param {number} activityLevel - Activity level multiplier
 * @returns {number} Daily water intake in liters
 */
export const calculateWaterIntake = (weight, activityLevel) => {
  // Base: 30ml per kg, increased by activity level
  const baseWater = weight * 0.03;
  const activityBonus = (activityLevel - 1.2) * 0.2; // Additional water for active people
  return Math.round((baseWater + activityBonus) * 100) / 100;
};

/**
 * Calculate daily step goal based on activity level
 * @param {number} activityLevel - Activity level multiplier
 * @returns {number} Daily step goal
 */
export const calculateStepGoal = (activityLevel) => {
  const activityMap = {
    1.2: 5000, // Sedentary
    1.375: 7000, // Lightly active
    1.55: 10000, // Moderately active
    1.725: 12000, // Very active
    1.9: 15000, // Extremely active
  };

  // Find closest activity level
  const closestLevel = Object.keys(activityMap).reduce((prev, curr) => {
    return Math.abs(curr - activityLevel) < Math.abs(prev - activityLevel) ? curr : prev;
  });

  return activityMap[closestLevel];
};

/**
 * Convert height from cm to feet and inches
 * @param {number} cm - Height in centimeters
 * @returns {object} Height in feet and inches
 */
export const cmToFeetInches = (cm) => {
  const totalInches = cm / 2.54;
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { feet, inches };
};

/**
 * Get activity level value from label
 * @param {string} label - Activity level label
 * @returns {number} Activity level multiplier
 */
export const getActivityLevelValue = (label) => {
  const levels = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extremely_active: 1.9,
  };
  return levels[label] || 1.55;
};

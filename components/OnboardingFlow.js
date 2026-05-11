import React, { useState } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import {
  calculateCalorieTarget,
  calculateMaintenanceCalories,
  calculateProteinGoal,
  calculateWaterIntake,
  calculateStepGoal,
  getActivityLevelValue,
} from '../utils/calculator';
import { onboardingStyles } from '../utils/styles';
import { useTheme } from '../contexts/ThemeContext';

export default function OnboardingFlow({ onComplete }) {
  const { colors, isDarkMode } = useTheme();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '20',
    height: '6',
    weight: '105',
    gender: 'male',
    goalWeight: '80',
    activityLevel: 'moderately_active',
    weightLossPace: 'regular',
    heightUnit: 'feet',
    weightUnit: 'kg',
  });
  const [results, setResults] = useState(null);

  const steps = ['Basic Info', 'Measurements', 'Goals', 'Activity Level', 'Summary'];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleGenderSelect = (gender) => {
    setFormData(prev => ({
      ...prev,
      gender,
    }));
  };

  const handleActivitySelect = (level) => {
    setFormData(prev => ({
      ...prev,
      activityLevel: level,
    }));
  };

  const handleWeightLossPaceSelect = (pace) => {
    setFormData(prev => ({
      ...prev,
      weightLossPace: pace,
    }));
  };

  const handleUnitChange = (field, unit) => {
    setFormData(prev => ({
      ...prev,
      [field]: unit,
    }));
  };

  // Convert height to cm for calculations
  const getHeightInCm = () => {
    const value = parseFloat(formData.height);
    if (formData.heightUnit === 'cm') return value;
    if (formData.heightUnit === 'feet') {
      // value is in feet, convert to cm
      return value * 30.48;
    }
    // inches to cm
    return value * 2.54;
  };

  // Convert weight to kg for calculations
  const getWeightInKg = () => {
    const value = parseFloat(formData.weight);
    if (formData.weightUnit === 'kg') return value;
    // lbs to kg
    return value / 2.20462;
  };

  // Convert goal weight to kg for calculations
  const getGoalWeightInKg = () => {
    const value = parseFloat(formData.goalWeight);
    if (formData.weightUnit === 'kg') return value;
    // lbs to kg
    return value / 2.20462;
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const calculateResults = () => {
    const weight = getWeightInKg();
    const height = getHeightInCm();
    const age = parseInt(formData.age);
    const goalWeight = getGoalWeightInKg();
    const activityLevel = getActivityLevelValue(formData.activityLevel);

    const calories = calculateCalorieTarget(
      weight,
      height,
      age,
      formData.gender,
      activityLevel,
      goalWeight,
      formData.weightLossPace
    );
    const maintenanceCalories = calculateMaintenanceCalories(weight, height, age, formData.gender, activityLevel);
    const protein = calculateProteinGoal(weight, goalWeight, activityLevel);
    const water = calculateWaterIntake(weight, activityLevel);
    const steps = calculateStepGoal(activityLevel);

    const goals = {
      calories,
      maintenanceCalories,
      protein,
      water,
      steps,
      goalWeight,
      currentWeight: weight,
      age,
      gender: formData.gender,
      heightUnit: formData.heightUnit,
      weightUnit: formData.weightUnit,
    };

    setResults({
      calories,
      maintenanceCalories,
      protein,
      water,
      steps,
    });

    // Store goals for passing to Dashboard
    setFormData(prev => ({ ...prev, calculatedGoals: goals }));
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return formData.age && formData.gender;
      case 1:
        return formData.height && formData.weight;
      case 2:
        return formData.goalWeight;
      case 3:
        return formData.activityLevel && formData.weightLossPace;
      default:
        return true;
    }
  };

  const getCaloriePreviewForPace = (pace) => {
    const weight = getWeightInKg();
    const height = getHeightInCm();
    const age = parseInt(formData.age);
    const goalWeight = getGoalWeightInKg();
    const activityLevel = getActivityLevelValue(formData.activityLevel);

    if (!weight || !height || !age || !formData.gender || !formData.activityLevel || !goalWeight) {
      return null;
    }

    return calculateCalorieTarget(weight, height, age, formData.gender, activityLevel, goalWeight, pace);
  };

  const getMaintenancePreview = () => {
    const weight = getWeightInKg();
    const height = getHeightInCm();
    const age = parseInt(formData.age);
    const activityLevel = getActivityLevelValue(formData.activityLevel);

    if (!weight || !height || !age || !formData.gender || !formData.activityLevel) {
      return null;
    }

    return calculateMaintenanceCalories(weight, height, age, formData.gender, activityLevel);
  };

  if (results) {
    return <SummaryScreen results={results} formData={formData} onComplete={onComplete} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <Text style={[styles.stepTitle, { color: colors.text }]}>{steps[currentStep]}</Text>
          <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#333333' : '#e0e0e0' }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentStep + 1) / steps.length) * 100}%`, backgroundColor: colors.primary },
              ]}
            />
          </View>
          <Text style={[styles.stepIndicator, { color: colors.textSecondary }]}>
            Step {currentStep + 1} of {steps.length}
          </Text>
        </View>

        {/* Step 0: Basic Info */}
        {currentStep === 0 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.label, { color: colors.text }]}>What is your age?</Text>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, placeholderTextColor: colors.textSecondary }]}
              placeholder="Enter age"
              keyboardType="numeric"
              value={formData.age}
              placeholderTextColor={colors.textSecondary}
              onChangeText={(value) => handleInputChange('age', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>What is your gender?</Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'male' && [styles.genderButtonActive, { backgroundColor: colors.primary }],
                  formData.gender !== 'male' && { borderColor: colors.border },
                ]}
                onPress={() => handleGenderSelect('male')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    formData.gender === 'male' && [styles.genderButtonTextActive, { color: colors.surface }],
                    formData.gender !== 'male' && { color: colors.textSecondary },
                  ]}
                >
                  Male
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'female' && [styles.genderButtonActive, { backgroundColor: colors.primary }],
                  formData.gender !== 'female' && { borderColor: colors.border },
                ]}
                onPress={() => handleGenderSelect('female')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    formData.gender === 'female' && [styles.genderButtonTextActive, { color: colors.surface }],
                    formData.gender !== 'female' && { color: colors.textSecondary },
                  ]}
                >
                  Female
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Step 1: Measurements */}
        {currentStep === 1 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.label, { color: colors.text }]}>What is your height?</Text>
            <View style={styles.unitToggleContainer}>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.heightUnit === 'cm' && [styles.unitToggleButtonActive, { backgroundColor: colors.primary }],
                  formData.heightUnit !== 'cm' && { borderColor: colors.border },
                ]}
                onPress={() => {
                  handleUnitChange('heightUnit', 'cm');
                  handleInputChange('height', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.heightUnit === 'cm' && [styles.unitToggleTextActive, { color: colors.surface }],
                    formData.heightUnit !== 'cm' && { color: colors.textSecondary },
                  ]}
                >
                  Centimeters
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.heightUnit === 'feet' && [styles.unitToggleButtonActive, { backgroundColor: colors.primary }],
                  formData.heightUnit !== 'feet' && { borderColor: colors.border },
                ]}
                onPress={() => {
                  handleUnitChange('heightUnit', 'feet');
                  handleInputChange('height', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.heightUnit === 'feet' && [styles.unitToggleTextActive, { color: colors.surface }],
                    formData.heightUnit !== 'feet' && { color: colors.textSecondary },
                  ]}
                >
                  Feet/Inches
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
              placeholder={formData.heightUnit === 'cm' ? 'E.g., 180' : 'E.g., 5.10'}
              keyboardType="decimal-pad"
              value={formData.height}
              onChangeText={(value) => handleInputChange('height', value)}
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={[styles.unitHint, { color: colors.textSecondary }]}>
              {formData.heightUnit === 'cm' ? 'in centimeters' : 'in feet (e.g., 5.10 for 5 feet 10 inches)'}
            </Text>

            <Text style={[styles.label, { marginTop: 20, color: colors.text }]}>What is your current weight?</Text>
            <View style={styles.unitToggleContainer}>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.weightUnit === 'kg' && [styles.unitToggleButtonActive, { backgroundColor: colors.primary }],
                  formData.weightUnit !== 'kg' && { borderColor: colors.border },
                ]}
                onPress={() => {
                  handleUnitChange('weightUnit', 'kg');
                  handleInputChange('weight', '');
                  handleInputChange('goalWeight', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.weightUnit === 'kg' && [styles.unitToggleTextActive, { color: colors.surface }],
                    formData.weightUnit !== 'kg' && { color: colors.textSecondary },
                  ]}
                >
                  Kilograms
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.weightUnit === 'lbs' && [styles.unitToggleButtonActive, { backgroundColor: colors.primary }],
                  formData.weightUnit !== 'lbs' && { borderColor: colors.border },
                ]}
                onPress={() => {
                  handleUnitChange('weightUnit', 'lbs');
                  handleInputChange('weight', '');
                  handleInputChange('goalWeight', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.weightUnit === 'lbs' && [styles.unitToggleTextActive, { color: colors.surface }],
                    formData.weightUnit !== 'lbs' && { color: colors.textSecondary },
                  ]}
                >
                  Pounds
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
              placeholder={formData.weightUnit === 'kg' ? 'E.g., 75' : 'E.g., 165'}
              keyboardType="decimal-pad"
              value={formData.weight}
              onChangeText={(value) => handleInputChange('weight', value)}
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={[styles.unitHint, { color: colors.textSecondary }]}>
              {formData.weightUnit === 'kg' ? 'in kilograms' : 'in pounds'}
            </Text>
          </View>
        )}

        {/* Step 2: Goals */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.label, { color: colors.text }]}>What is your goal weight? ({formData.weightUnit})</Text>
            <TextInput
              style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
              placeholder={formData.weightUnit === 'kg' ? 'E.g., 70' : 'E.g., 154'}
              keyboardType="decimal-pad"
              value={formData.goalWeight}
              onChangeText={(value) => handleInputChange('goalWeight', value)}
              placeholderTextColor={colors.textSecondary}
            />
            <Text style={[styles.note, { color: colors.textSecondary }]}>
              This helps us calculate your protein and nutritional targets
            </Text>
          </View>
        )}

        {/* Step 3: Activity Level */}
        {currentStep === 3 && (
          <View style={styles.stepContainer}>
            <Text style={[styles.label, { color: colors.text }]}>What is your activity level?</Text>
            {[
              { label: 'Sedentary', value: 'sedentary', desc: 'Little or no exercise' },
              {
                label: 'Lightly Active',
                value: 'lightly_active',
                desc: 'Exercise 1-3 days/week',
              },
              {
                label: 'Moderately Active',
                value: 'moderately_active',
                desc: 'Exercise 3-5 days/week',
              },
              {
                label: 'Very Active',
                value: 'very_active',
                desc: 'Exercise 6-7 days/week',
              },
              {
                label: 'Extremely Active',
                value: 'extremely_active',
                desc: 'Physical job or training twice daily',
              },
            ].map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.activityOption,
                  formData.activityLevel === option.value && styles.activityOptionActive,
                ]}
                onPress={() => handleActivitySelect(option.value)}
              >
                <Text
                  style={[
                    styles.activityOptionLabel,
                    { color: formData.activityLevel === option.value ? colors.surface : colors.text },
                  ]}
                >
                  {option.label}
                </Text>
                <Text style={[styles.activityOptionDesc, { color: colors.textSecondary }]}>{option.desc}</Text>
              </TouchableOpacity>
            ))}

            {formData.activityLevel ? (
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.label, { color: colors.text }]}>Maintenance calories</Text>
                <Text style={[styles.note, { color: colors.textSecondary }]}>~{getMaintenancePreview()} kcal/day</Text>

                <Text style={[styles.label, { marginTop: 16, color: colors.text }]}>How fast do you want to lose weight?</Text>
                {[
                  {
                    key: 'mild',
                    title: 'Mild weight loss',
                    pace: '0.25 kg/week',
                  },
                  {
                    key: 'regular',
                    title: 'Regular weight loss',
                    pace: '0.5 kg/week',
                  },
                  {
                    key: 'extreme',
                    title: 'Extreme weight loss',
                    pace: '1 kg/week',
                  },
                ].map((option) => {
                  const optionCalories = getCaloriePreviewForPace(option.key);
                  const isSelected = formData.weightLossPace === option.key;

                  return (
                    <TouchableOpacity
                      key={option.key}
                      style={[
                        styles.activityOption,
                        isSelected && [styles.activityOptionActive, { backgroundColor: colors.primary }],
                        !isSelected && { borderColor: colors.border },
                      ]}
                      onPress={() => handleWeightLossPaceSelect(option.key)}
                    >
                      <Text
                        style={[
                          styles.activityOptionLabel,
                          { color: isSelected ? colors.surface : colors.text },
                        ]}
                      >
                        {option.title}
                      </Text>
                      <Text style={[styles.activityOptionDesc, { color: isSelected ? colors.surface : colors.textSecondary }]}>
                        {option.pace} • {optionCalories ? `${optionCalories} kcal/day` : '-- kcal/day'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        )}

        {/* Step 4: Summary */}
        {currentStep === 4 && (
          <View style={styles.stepContainer}>
            <Text style={styles.label}>Review Your Information</Text>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryItem}>Age: {formData.age} years</Text>
              <Text style={styles.summaryItem}>Gender: {formData.gender}</Text>
              <Text style={styles.summaryItem}>Height: {formData.height} {formData.heightUnit}</Text>
              <Text style={styles.summaryItem}>Current Weight: {formData.weight} {formData.weightUnit}</Text>
              <Text style={styles.summaryItem}>Goal Weight: {formData.goalWeight} {formData.weightUnit}</Text>
              <Text style={styles.summaryItem}>Activity Level: {formData.activityLevel}</Text>
            </View>
            <Text style={styles.note}>
              Click next to see your personalized health targets
            </Text>
          </View>
        )}

        {/* Navigation Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: currentStep === 0 ? colors.border : colors.primary }, currentStep === 0 && styles.buttonDisabled]}
            onPress={handlePrevious}
            disabled={currentStep === 0}
          >
            <Text style={[styles.buttonText, { color: colors.surface }]}>← Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: !isStepValid() ? colors.border : colors.primary }, !isStepValid() && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={!isStepValid()}
          >
            <Text style={[styles.buttonText, { color: colors.surface }]}>
              {currentStep === steps.length - 1 ? 'Complete' : 'Next →'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SummaryScreen({ results, formData, onComplete }) {
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 400;
  const isMediumScreen = windowWidth < 600;

  const handleStartJourney = () => {
    // Create goals object
    const goals = {
      calories: results.calories,
      maintenanceCalories: results.maintenanceCalories,
      protein: results.protein,
      water: results.water,
      steps: results.steps,
      weightLossPace: formData.weightLossPace,
      goalWeight: parseFloat(formData.goalWeight),
      currentWeight: parseFloat(formData.weight),
      age: parseInt(formData.age),
      gender: formData.gender,
      heightUnit: formData.heightUnit,
      weightUnit: formData.weightUnit,
    };
    onComplete(goals);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.summaryContainer}>
          <Text style={[styles.congratulations, isSmallScreen && styles.congratulationsSmall]}>🎉</Text>
          <Text style={[styles.summaryTitle, isSmallScreen && styles.summaryTitleSmall]}>
            Your Personalized Health Targets
          </Text>

          <View style={[styles.metricsContainer, isMediumScreen && styles.metricsContainerCompact]}>
            <MetricCard
              title="Daily Calorie Target"
              value={results.calories}
              unit="kcal"
              icon="🔥"
              description="Adjust based on your goals"
              isSmallScreen={isSmallScreen}
            />
            <MetricCard
              title="Daily Protein Goal"
              value={results.protein}
              unit="g"
              icon="💪"
              description="Supports muscle recovery"
              isSmallScreen={isSmallScreen}
            />
            <MetricCard
              title="Water Intake Goal"
              value={results.water}
              unit="L"
              icon="💧"
              description="Drink throughout the day"
              isSmallScreen={isSmallScreen}
            />
            <MetricCard
              title="Daily Step Goal"
              value={results.steps}
              unit="steps"
              icon="🚶"
              description="Increases gradually"
              isSmallScreen={isSmallScreen}
            />
          </View>

          <TouchableOpacity style={styles.completeButton} onPress={handleStartJourney}>
            <Text style={styles.completeButtonText}>Start My Journey</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ title, value, unit, icon, description, isSmallScreen }) {
  return (
    <View style={[styles.metricCard, isSmallScreen && styles.metricCardSmall]}>
      <Text style={[styles.metricIcon, isSmallScreen && styles.metricIconSmall]}>{icon}</Text>
      <Text style={[styles.metricTitle, isSmallScreen && styles.metricTitleSmall]}>{title}</Text>
      <View style={styles.metricValue}>
        <Text style={[styles.metricNumber, isSmallScreen && styles.metricNumberSmall]}>{value}</Text>
        <Text style={[styles.metricUnit, isSmallScreen && styles.metricUnitSmall]}>{unit}</Text>
      </View>
      <Text style={[styles.metricDescription, isSmallScreen && styles.metricDescriptionSmall]}>
        {description}
      </Text>
    </View>
  );
}

const styles = onboardingStyles;

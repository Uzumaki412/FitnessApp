import React, { useState } from 'react';
import {
  StyleSheet,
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
  calculateProteinGoal,
  calculateWaterIntake,
  calculateStepGoal,
  getActivityLevelValue,
} from '../utils/calculator';

export default function OnboardingFlow({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '',
    height: '',
    weight: '',
    gender: '',
    goalWeight: '',
    activityLevel: '',
    heightUnit: 'cm',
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

    const calories = calculateCalorieTarget(weight, height, age, formData.gender, activityLevel);
    const protein = calculateProteinGoal(goalWeight, activityLevel);
    const water = calculateWaterIntake(weight, activityLevel);
    const steps = calculateStepGoal(activityLevel);

    const goals = {
      calories,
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
        return formData.activityLevel;
      default:
        return true;
    }
  };

  if (results) {
    return <SummaryScreen results={results} formData={formData} onComplete={onComplete} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <Text style={styles.stepTitle}>{steps[currentStep]}</Text>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${((currentStep + 1) / steps.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.stepIndicator}>
            Step {currentStep + 1} of {steps.length}
          </Text>
        </View>

        {/* Step 0: Basic Info */}
        {currentStep === 0 && (
          <View style={styles.stepContainer}>
            <Text style={styles.label}>What is your age?</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter age"
              keyboardType="numeric"
              value={formData.age}
              onChangeText={(value) => handleInputChange('age', value)}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>What is your gender?</Text>
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'male' && styles.genderButtonActive,
                ]}
                onPress={() => handleGenderSelect('male')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    formData.gender === 'male' && styles.genderButtonTextActive,
                  ]}
                >
                  Male
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.genderButton,
                  formData.gender === 'female' && styles.genderButtonActive,
                ]}
                onPress={() => handleGenderSelect('female')}
              >
                <Text
                  style={[
                    styles.genderButtonText,
                    formData.gender === 'female' && styles.genderButtonTextActive,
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
            <Text style={styles.label}>What is your height?</Text>
            <View style={styles.unitToggleContainer}>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.heightUnit === 'cm' && styles.unitToggleButtonActive,
                ]}
                onPress={() => {
                  handleUnitChange('heightUnit', 'cm');
                  handleInputChange('height', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.heightUnit === 'cm' && styles.unitToggleTextActive,
                  ]}
                >
                  Centimeters
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.heightUnit === 'feet' && styles.unitToggleButtonActive,
                ]}
                onPress={() => {
                  handleUnitChange('heightUnit', 'feet');
                  handleInputChange('height', '');
                }}
              >
                <Text
                  style={[
                    styles.unitToggleText,
                    formData.heightUnit === 'feet' && styles.unitToggleTextActive,
                  ]}
                >
                  Feet/Inches
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder={formData.heightUnit === 'cm' ? 'E.g., 180' : 'E.g., 5.10'}
              keyboardType="decimal-pad"
              value={formData.height}
              onChangeText={(value) => handleInputChange('height', value)}
              placeholderTextColor="#999"
            />
            <Text style={styles.unitHint}>
              {formData.heightUnit === 'cm' ? 'in centimeters' : 'in feet (e.g., 5.10 for 5 feet 10 inches)'}
            </Text>

            <Text style={[styles.label, { marginTop: 20 }]}>What is your current weight?</Text>
            <View style={styles.unitToggleContainer}>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.weightUnit === 'kg' && styles.unitToggleButtonActive,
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
                    formData.weightUnit === 'kg' && styles.unitToggleTextActive,
                  ]}
                >
                  Kilograms
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.unitToggleButton,
                  formData.weightUnit === 'lbs' && styles.unitToggleButtonActive,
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
                    formData.weightUnit === 'lbs' && styles.unitToggleTextActive,
                  ]}
                >
                  Pounds
                </Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              placeholder={formData.weightUnit === 'kg' ? 'E.g., 75' : 'E.g., 165'}
              keyboardType="decimal-pad"
              value={formData.weight}
              onChangeText={(value) => handleInputChange('weight', value)}
              placeholderTextColor="#999"
            />
            <Text style={styles.unitHint}>
              {formData.weightUnit === 'kg' ? 'in kilograms' : 'in pounds'}
            </Text>
          </View>
        )}

        {/* Step 2: Goals */}
        {currentStep === 2 && (
          <View style={styles.stepContainer}>
            <Text style={styles.label}>What is your goal weight? ({formData.weightUnit})</Text>
            <TextInput
              style={styles.input}
              placeholder={formData.weightUnit === 'kg' ? 'E.g., 70' : 'E.g., 154'}
              keyboardType="decimal-pad"
              value={formData.goalWeight}
              onChangeText={(value) => handleInputChange('goalWeight', value)}
              placeholderTextColor="#999"
            />
            <Text style={styles.note}>
              This helps us calculate your protein and nutritional targets
            </Text>
          </View>
        )}

        {/* Step 3: Activity Level */}
        {currentStep === 3 && (
          <View style={styles.stepContainer}>
            <Text style={styles.label}>What is your activity level?</Text>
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
                    formData.activityLevel === option.value && styles.activityOptionLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
                <Text style={styles.activityOptionDesc}>{option.desc}</Text>
              </TouchableOpacity>
            ))}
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
            style={[styles.button, currentStep === 0 && styles.buttonDisabled]}
            onPress={handlePrevious}
            disabled={currentStep === 0}
          >
            <Text style={styles.buttonText}>← Previous</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, !isStepValid() && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={!isStepValid()}
          >
            <Text style={styles.buttonText}>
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
      protein: results.protein,
      water: results.water,
      steps: results.steps,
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  progressContainer: {
    marginBottom: 30,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  stepIndicator: {
    fontSize: 14,
    color: '#666',
  },
  stepContainer: {
    marginVertical: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
    backgroundColor: '#fff',
    color: '#333',
  },
  note: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  genderButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#ddd',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  genderButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  genderButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  genderButtonTextActive: {
    color: '#4CAF50',
  },
  activityOption: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  activityOptionActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  activityOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  activityOptionLabelActive: {
    color: '#4CAF50',
  },
  activityOptionDesc: {
    fontSize: 13,
    color: '#999',
  },
  summaryBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginVertical: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  summaryItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 30,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  summaryContainer: {
    alignItems: 'center',
  },
  congratulations: {
    fontSize: 48,
    marginBottom: 10,
  },
  congratulationsSmall: {
    fontSize: 36,
    marginBottom: 5,
  },
  summaryTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 30,
    textAlign: 'center',
  },
  summaryTitleSmall: {
    fontSize: 18,
    marginBottom: 20,
  },
  metricsContainer: {
    width: '100%',
    marginBottom: 30,
  },
  metricsContainerCompact: {
    marginBottom: 20,
  },
  metricCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    alignItems: 'center',
    borderLeftWidth: 5,
    borderLeftColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricCardSmall: {
    padding: 14,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  metricIcon: {
    fontSize: 32,
    marginBottom: 10,
  },
  metricIconSmall: {
    fontSize: 24,
    marginBottom: 6,
  },
  metricTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  metricTitleSmall: {
    fontSize: 12,
    marginBottom: 6,
  },
  metricValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  metricNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  metricNumberSmall: {
    fontSize: 24,
  },
  metricUnit: {
    fontSize: 14,
    color: '#999',
    marginLeft: 6,
  },
  metricUnitSmall: {
    fontSize: 11,
    marginLeft: 4,
  },
  metricDescription: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  metricDescriptionSmall: {
    fontSize: 10,
  },
  unitToggleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  unitToggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  unitToggleButtonActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  unitToggleText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  unitToggleTextActive: {
    color: '#4CAF50',
  },
  unitHint: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 15,
  },
  completeButton: {
    width: '100%',
    paddingVertical: 16,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  completeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
});

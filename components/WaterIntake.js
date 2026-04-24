import React, { useState, useEffect } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { calculateWaterIntake } from '../utils/calculator';
import { waterIntakeStyles } from '../utils/styles';
import { useTheme } from '../contexts/ThemeContext';

export default function WaterIntake({ 
  userWeight = 75, 
  activityLevel = 1.55,
  currentIntake = 0,
  onIntakeChange 
}) {
  const { colors, isDarkMode } = useTheme();
  const [waterIntake, setWaterIntake] = useState(currentIntake);
  const [dailyGoal, setDailyGoal] = useState(
    calculateWaterIntake(userWeight, activityLevel)
  );

  useEffect(() => {
    // Update daily goal when weight or activity level changes
    const newGoal = calculateWaterIntake(userWeight, activityLevel);
    setDailyGoal(newGoal);
  }, [userWeight, activityLevel]);

  const addWater = (amount) => {
    const newIntake = Math.round((waterIntake + amount) * 100) / 100;
    setWaterIntake(newIntake);
    onIntakeChange?.(newIntake);
  };

  const removeWater = (amount) => {
    const newIntake = Math.max(0, Math.round((waterIntake - amount) * 100) / 100);
    setWaterIntake(newIntake);
    onIntakeChange?.(newIntake);
  };

  const resetIntake = () => {
    Alert.alert(
      'Reset Water Intake',
      'Are you sure you want to reset your water intake for today?',
      [
        { text: 'Cancel', onPress: () => {}, style: 'cancel' },
        {
          text: 'Reset',
          onPress: () => {
            setWaterIntake(0);
            onIntakeChange?.(0);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getProgressColor = (current, target) => {
    const percentage = (current / target) * 100;
    if (percentage >= 100) return '#4CAF50'; // Green - goal reached
    if (percentage >= 75) return '#8BC34A'; // Light green - almost there
    if (percentage >= 50) return '#FFC107'; // Amber - halfway
    if (percentage >= 25) return '#FF9800'; // Orange - some progress
    return '#F44336'; // Red - needs attention
  };

  const percentage = getProgressPercentage(waterIntake, dailyGoal);
  const progressColor = getProgressColor(waterIntake, dailyGoal);
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 400;

  const remaining = Math.max(0, Math.round((dailyGoal - waterIntake) * 100) / 100);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View>
          <Text style={[styles.cardTitle, { color: colors.text }]}>💧 Water Intake</Text>
          <Text style={[styles.goalText, { color: colors.textSecondary }]}>Daily Goal: {dailyGoal}L</Text>
        </View>
        <View style={[styles.intakeDisplay, { backgroundColor: colors.primary }]}>
          <Text style={[styles.intakeValue, { color: colors.surface }]}>{waterIntake}</Text>
          <Text style={[styles.intakeUnit, { color: colors.surface }]}>L</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#333333' : '#e0e0e0' }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${percentage}%`, backgroundColor: progressColor },
            ]}
          />
        </View>
      </View>

      {/* Progress Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Progress</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>{percentage.toFixed(0)}%</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.background }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Remaining</Text>
          <Text style={[styles.statValue, { color: remaining === 0 ? colors.success : '#FF9800' }]}>
            {remaining}L
          </Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.background }]}>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Glasses</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>
            {Math.round(waterIntake / 0.25)}/{Math.round(dailyGoal / 0.25)}
          </Text>
        </View>
      </View>

      {/* Quick Add Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.quickButton, styles.buttonSmall, { backgroundColor: colors.primary }]}
          onPress={() => addWater(0.25)}
        >
          <Text style={[styles.buttonText, { color: colors.surface }]}>+250ml</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickButton, styles.buttonLarge, { backgroundColor: colors.primary }]}
          onPress={() => addWater(0.5)}
        >
          <Text style={[styles.buttonText, { color: colors.surface }]}>+500ml</Text>
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonContainer}>
        <TouchableOpacity
          style={[styles.actionButton, { borderColor: colors.border, opacity: waterIntake === 0 ? 0.5 : 1 }]}
          onPress={() => removeWater(0.25)}
          disabled={waterIntake === 0}
        >
          <Text style={[styles.actionButtonText, { color: colors.text }]}>−250ml</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.resetButton, { backgroundColor: colors.primary }]}
          onPress={resetIntake}
        >
          <Text style={[styles.actionButtonText, styles.resetButtonText, { color: colors.surface }]}>Reset</Text>
        </TouchableOpacity>
      </View>

      {/* Encouragement Message */}
      {waterIntake >= dailyGoal && (
        <View style={styles.achievementContainer}>
          <Text style={styles.achievementText}>🎉 Goal Achieved! Great job staying hydrated!</Text>
        </View>
      )}
    </View>
  );
}

const styles = waterIntakeStyles;

import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { calculateWaterIntake } from '../utils/calculator';

export default function WaterIntake({ 
  userWeight = 75, 
  activityLevel = 1.55,
  currentIntake = 0,
  onIntakeChange 
}) {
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
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.cardTitle}>💧 Water Intake</Text>
          <Text style={styles.goalText}>Daily Goal: {dailyGoal}L</Text>
        </View>
        <View style={styles.intakeDisplay}>
          <Text style={styles.intakeValue}>{waterIntake}</Text>
          <Text style={styles.intakeUnit}>L</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { backgroundColor: '#e0e0e0' }]}>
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
          <Text style={styles.statLabel}>Progress</Text>
          <Text style={styles.statValue}>{percentage.toFixed(0)}%</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Remaining</Text>
          <Text style={[styles.statValue, { color: remaining === 0 ? '#4CAF50' : '#FF9800' }]}>
            {remaining}L
          </Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Glasses</Text>
          <Text style={styles.statValue}>
            {Math.round(waterIntake / 0.25)}/{Math.round(dailyGoal / 0.25)}
          </Text>
        </View>
      </View>

      {/* Quick Add Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.quickButton, styles.buttonSmall]}
          onPress={() => addWater(0.25)}
        >
          <Text style={styles.buttonText}>+250ml</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.quickButton, styles.buttonLarge]}
          onPress={() => addWater(0.5)}
        >
          <Text style={styles.buttonText}>+500ml</Text>
        </TouchableOpacity>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => removeWater(0.25)}
          disabled={waterIntake === 0}
        >
          <Text style={styles.actionButtonText}>−250ml</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.resetButton]}
          onPress={resetIntake}
        >
          <Text style={[styles.actionButtonText, styles.resetButtonText]}>Reset</Text>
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

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  goalText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  intakeDisplay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  intakeValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  intakeUnit: {
    fontSize: 14,
    color: '#666',
    marginTop: -4,
  },
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#f0f0f0',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  quickButton: {
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
  },
  buttonSmall: {
    flex: 0.8,
  },
  buttonLarge: {
    flex: 1.2,
    backgroundColor: '#1976D2',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButtonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  resetButton: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFE6E6',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  resetButtonText: {
    color: '#FF6B6B',
  },
  achievementContainer: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  achievementText: {
    fontSize: 13,
    color: '#2E7D32',
    fontWeight: '600',
    textAlign: 'center',
  },
});

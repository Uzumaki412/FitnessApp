import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import MealLogger from './MealLogger';
import WaterIntake from './WaterIntake';
import { commonStyles } from '../utils/styles';

export default function Dashboard({ userGoals }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [dailyMeals, setDailyMeals] = useState([]);
  const [waterIntake, setWaterIntake] = useState(0);

  // Mock daily data
  const [dailyData] = useState({
    weight: 75,
    caloriesConsumed: 1850,
    caloriesTarget: userGoals?.calories || 2200,
    proteinIntake: 120,
    proteinGoal: userGoals?.protein || 150,
    waterGoal: userGoals?.water || 3.5,
    stepsCount: 8432,
    stepsGoal: userGoals?.steps || 10000,
    workoutCompleted: true,
  });

  const goalWeight = userGoals?.goalWeight || 70;
  const windowWidth = Dimensions.get('window').width;
  const isSmallScreen = windowWidth < 400;

  const getProgressColor = (current, target) => {
    const percentage = (current / target) * 100;
    if (percentage >= 95) return '#4CAF50'; // Green - almost there
    if (percentage >= 75) return '#FFC107'; // Amber - on track
    if (percentage >= 50) return '#FF9800'; // Orange - moderate progress
    return '#F44336'; // Red - needs attention
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, isSmallScreen && styles.headerTitleSmall]}>
            Your Progress
          </Text>
          <Text style={styles.headerDate}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
            onPress={() => setActiveTab('overview')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'overview' && styles.tabTextActive,
              ]}
            >
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'meals' && styles.tabActive]}
            onPress={() => setActiveTab('meals')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'meals' && styles.tabTextActive,
              ]}
            >
              Meals
            </Text>
          </TouchableOpacity>
        </View>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {/* Weight Progress */}
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>⚖️ Weight Progress</Text>
              </View>
              <View style={styles.weightCompare}>
                <View style={styles.weightBox}>
                  <Text style={styles.weightLabel}>Current</Text>
                  <Text style={styles.weightValue}>{dailyData.weight}</Text>
                  <Text style={styles.weightUnit}>kg</Text>
                </View>
                <View style={styles.weightArrow}>
                  <Text style={styles.arrow}>→</Text>
                </View>
                <View style={styles.weightBox}>
                  <Text style={styles.weightLabel}>Goal</Text>
                  <Text style={styles.weightValue}>{goalWeight}</Text>
                  <Text style={styles.weightUnit}>kg</Text>
                </View>
              </View>
              <View style={styles.weightProgress}>
                <Text style={styles.progressText}>
                  {Math.abs(dailyData.weight - goalWeight).toFixed(1)} kg to goal
                </Text>
              </View>
            </View>

            {/* Daily Calories */}
            <MetricCard
              icon="🔥"
              title="Daily Calories"
              current={dailyData.caloriesConsumed}
              target={dailyData.caloriesTarget}
              unit="kcal"
              color={getProgressColor(dailyData.caloriesConsumed, dailyData.caloriesTarget)}
            />

            {/* Protein Intake */}
            <MetricCard
              icon="💪"
              title="Protein Intake"
              current={dailyData.proteinIntake}
              target={dailyData.proteinGoal}
              unit="g"
              color={getProgressColor(dailyData.proteinIntake, dailyData.proteinGoal)}
            />

            {/* Water Intake */}
            <WaterIntake
              userWeight={dailyData.weight}
              activityLevel={userGoals?.activityLevel || 1.55}
              currentIntake={waterIntake}
              onIntakeChange={setWaterIntake}
            />
          </View>
        )}

        {/* Meals Tab */}
        {activeTab === 'meals' && (
          <MealLogger 
            userGoals={userGoals}
            onMealAdded={(meals) => setDailyMeals(meals)}
            dailyMeals={dailyMeals}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function MetricCard({ icon, title, current, target, unit, color }) {
  const percentage = getProgressPercentage(current, target);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>
          {icon} {title}
        </Text>
        <Text style={styles.cardValue}>
          {current} / {target} {unit}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { backgroundColor: '#e0e0e0' }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${percentage}%`, backgroundColor: color },
            ]}
          />
        </View>
      </View>
      <Text style={styles.progressLabel}>
        {percentage.toFixed(0)}% complete
      </Text>
    </View>
  );
}

function getProgressPercentage(current, target) {
  return Math.min((current / target) * 100, 100);
}

const styles = commonStyles;

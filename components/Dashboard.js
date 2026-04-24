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
import { useTheme } from '../contexts/ThemeContext';

export default function Dashboard({ userGoals }) {
  const { colors, isDarkMode } = useTheme();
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, isSmallScreen && styles.headerTitleSmall, { color: colors.text }]}>
            Your Progress
          </Text>
          <Text style={[styles.headerDate, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Tab Navigation */}
        <View style={[styles.tabContainer, { borderBottomColor: colors.border }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'overview' && [styles.tabActive, { borderBottomColor: colors.primary }],
            ]}
            onPress={() => setActiveTab('overview')}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.textSecondary },
                activeTab === 'overview' && [styles.tabTextActive, { color: colors.primary }],
              ]}
            >
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'meals' && [styles.tabActive, { borderBottomColor: colors.primary }],
            ]}
            onPress={() => setActiveTab('meals')}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.textSecondary },
                activeTab === 'meals' && [styles.tabTextActive, { color: colors.primary }],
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
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.text }]}>⚖️ Weight Progress</Text>
              </View>
              <View style={styles.weightCompare}>
                <View style={styles.weightBox}>
                  <Text style={[styles.weightLabel, { color: colors.textSecondary }]}>Current</Text>
                  <Text style={[styles.weightValue, { color: colors.text }]}>{dailyData.weight}</Text>
                  <Text style={[styles.weightUnit, { color: colors.textSecondary }]}>kg</Text>
                </View>
                <View style={styles.weightArrow}>
                  <Text style={[styles.arrow, { color: colors.text }]}>→</Text>
                </View>
                <View style={styles.weightBox}>
                  <Text style={[styles.weightLabel, { color: colors.textSecondary }]}>Goal</Text>
                  <Text style={[styles.weightValue, { color: colors.text }]}>{goalWeight}</Text>
                  <Text style={[styles.weightUnit, { color: colors.textSecondary }]}>kg</Text>
                </View>
              </View>
              <View style={styles.weightProgress}>
                <Text style={[styles.progressText, { color: colors.success }]}>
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
              colors={colors}
            />

            {/* Protein Intake */}
            <MetricCard
              icon="💪"
              title="Protein Intake"
              current={dailyData.proteinIntake}
              target={dailyData.proteinGoal}
              unit="g"
              color={getProgressColor(dailyData.proteinIntake, dailyData.proteinGoal)}
              colors={colors}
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

function MetricCard({ icon, title, current, target, unit, color, colors }) {
  const percentage = getProgressPercentage(current, target);
  const isDarkMode = colors && colors.text === '#E0E0E0';

  return (
    <View style={[styles.card, { backgroundColor: colors?.surface || styles.card.backgroundColor }]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.cardTitle, { color: colors?.text || '#333' }]}>
          {icon} {title}
        </Text>
        <Text style={[styles.cardValue, { color: colors?.success || '#4CAF50' }]}>
          {current} / {target} {unit}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { backgroundColor: isDarkMode ? '#333333' : '#e0e0e0' }]}>
          <View
            style={[
              styles.progressFill,
              { width: `${percentage}%`, backgroundColor: color },
            ]}
          />
        </View>
      </View>
      <Text style={[styles.progressLabel, { color: colors?.textSecondary || '#999' }]}>
        {percentage.toFixed(0)}% complete
      </Text>
    </View>
  );
}

function getProgressPercentage(current, target) {
  return Math.min((current / target) * 100, 100);
}

const styles = commonStyles;

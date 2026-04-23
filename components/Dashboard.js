import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  ProgressBarAndroid,
} from 'react-native';
import MealLogger from './MealLogger';
import WaterIntake from './WaterIntake';

export default function Dashboard({ userGoals }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDay, setSelectedDay] = useState(0);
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

  // Mock weekly data
  const [weeklyData] = useState({
    weight: [76, 75.5, 75.2, 75, 74.8, 74.7, 75],
    calories: [2100, 2050, 1950, 1850, 1900, 2000, 1950],
    steps: [7000, 8500, 9200, 8432, 7800, 9500, 10000],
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

  const getDayLabel = (index) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const date = new Date(today);
    date.setDate(date.getDate() - (6 - index));
    return days[date.getDay()];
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
            style={[styles.tab, activeTab === 'weekly' && styles.tabActive]}
            onPress={() => setActiveTab('weekly')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'weekly' && styles.tabTextActive,
              ]}
            >
              Weekly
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
          <TouchableOpacity
            style={[styles.tab, activeTab === 'checklist' && styles.tabActive]}
            onPress={() => setActiveTab('checklist')}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === 'checklist' && styles.tabTextActive,
              ]}
            >
              Checklist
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

            {/* Steps Progress */}
            <MetricCard
              icon="🚶"
              title="Daily Steps"
              current={dailyData.stepsCount}
              target={dailyData.stepsGoal}
              unit="steps"
              color={getProgressColor(dailyData.stepsCount, dailyData.stepsGoal)}
            />
          </View>
        )}

        {/* Weekly Tab */}
        {activeTab === 'weekly' && (
          <View style={styles.tabContent}>
            {/* Weekly Weight Chart */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📈 Weight Trend</Text>
              <View style={styles.chartContainer}>
                {weeklyData.weight.map((weight, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${((76 - weight) / 2) * 40}%`,
                          backgroundColor:
                            weight < dailyData.weight ? '#4CAF50' : '#FF9800',
                        },
                      ]}
                    />
                    <Text style={styles.chartLabel}>{getDayLabel(index)}</Text>
                    <Text style={styles.chartValue}>{weight.toFixed(1)}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Weekly Calories Chart */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🔥 Calories Trend</Text>
              <View style={styles.chartContainer}>
                {weeklyData.calories.map((calories, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${(calories / 2500) * 100}%`,
                          backgroundColor:
                            calories <= dailyData.caloriesTarget
                              ? '#4CAF50'
                              : '#FF9800',
                        },
                      ]}
                    />
                    <Text style={styles.chartLabel}>{getDayLabel(index)}</Text>
                    <Text style={styles.chartValue}>{calories}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Weekly Steps Chart */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🚶 Steps Trend</Text>
              <View style={styles.chartContainer}>
                {weeklyData.steps.map((steps, index) => (
                  <View key={index} style={styles.chartBar}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${(steps / 12000) * 100}%`,
                          backgroundColor:
                            steps >= dailyData.stepsGoal
                              ? '#4CAF50'
                              : '#FF9800',
                        },
                      ]}
                    />
                    <Text style={styles.chartLabel}>{getDayLabel(index)}</Text>
                    <Text style={styles.chartValue}>{steps}</Text>
                  </View>
                ))}
              </View>
            </View>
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

        {/* Checklist Tab */}
        {activeTab === 'checklist' && (
          <View style={styles.tabContent}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>✓ Today's Checklist</Text>

              {/* Workout Checklist */}
              <ChecklistItem
                icon="💪"
                title="Workout"
                description="Complete your exercise routine"
                completed={dailyData.workoutCompleted}
              />

              {/* Water Goal Checklist */}
              <ChecklistItem
                icon="💧"
                title={`Water Goal (${dailyData.waterGoal}L)`}
                description={`Current: ${waterIntake}L`}
                completed={waterIntake >= dailyData.waterGoal}
                progress={getProgressPercentage(
                  waterIntake,
                  dailyData.waterGoal
                )}
              />

              {/* Steps Goal Checklist */}
              <ChecklistItem
                icon="🚶"
                title={`Steps Goal (${dailyData.stepsGoal})`}
                description={`Current: ${dailyData.stepsCount}`}
                completed={dailyData.stepsCount >= dailyData.stepsGoal}
                progress={getProgressPercentage(
                  dailyData.stepsCount,
                  dailyData.stepsGoal
                )}
              />

              {/* Calories Goal Checklist */}
              <ChecklistItem
                icon="🔥"
                title={`Calorie Target (${dailyData.caloriesTarget})`}
                description={`Current: ${dailyData.caloriesConsumed}`}
                completed={
                  dailyData.caloriesConsumed <= dailyData.caloriesTarget &&
                  dailyData.caloriesConsumed >= dailyData.caloriesTarget * 0.9
                }
                progress={getProgressPercentage(
                  dailyData.caloriesConsumed,
                  dailyData.caloriesTarget
                )}
              />
            </View>

            {/* Summary Stats */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📊 Daily Summary</Text>
              <View style={styles.summaryGrid}>
                <SummaryStatBox
                  label="Completed"
                  value="3/4"
                  color="#4CAF50"
                />
                <SummaryStatBox
                  label="Progress"
                  value="75%"
                  color="#2196F3"
                />
              </View>
            </View>
          </View>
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

function ChecklistItem({ icon, title, description, completed, progress }) {
  return (
    <View style={[styles.checklistItem, completed && styles.checklistItemCompleted]}>
      <View style={styles.checklistContent}>
        <View style={styles.checklistHeader}>
          <Text style={styles.checklistIcon}>{icon}</Text>
          <View style={styles.checklistTextContainer}>
            <Text style={styles.checklistTitle}>{title}</Text>
            <Text style={styles.checklistDescription}>{description}</Text>
          </View>
        </View>
        {progress !== undefined && (
          <View style={styles.checklistProgressContainer}>
            <View style={styles.checklistProgressBar}>
              <View
                style={[
                  styles.checklistProgressFill,
                  { width: `${progress}%` },
                ]}
              />
            </View>
          </View>
        )}
      </View>
      <View
        style={[
          styles.checklistCheckbox,
          completed && styles.checklistCheckboxCompleted,
        ]}
      >
        {completed && <Text style={styles.checklistCheck}>✓</Text>}
      </View>
    </View>
  );
}

function SummaryStatBox({ label, value, color }) {
  return (
    <View style={styles.summaryStatBox}>
      <Text style={styles.summaryStatLabel}>{label}</Text>
      <Text style={[styles.summaryStatValue, { color }]}>{value}</Text>
    </View>
  );
}

function getProgressPercentage(current, target) {
  return Math.min((current / target) * 100, 100);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headerTitleSmall: {
    fontSize: 24,
  },
  headerDate: {
    fontSize: 14,
    color: '#999',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#4CAF50',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#999',
  },
  tabTextActive: {
    color: '#fff',
  },
  tabContent: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  cardValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
  weightCompare: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
  },
  weightBox: {
    alignItems: 'center',
    flex: 1,
  },
  weightLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  weightValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  weightUnit: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  weightArrow: {
    flex: 0.5,
    alignItems: 'center',
  },
  arrow: {
    fontSize: 24,
    color: '#4CAF50',
  },
  weightProgress: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressLabel: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 12,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginHorizontal: 4,
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    marginBottom: 8,
  },
  chartLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 2,
  },
  chartValue: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  checklistItemCompleted: {
    opacity: 0.6,
  },
  checklistContent: {
    flex: 1,
  },
  checklistHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  checklistIcon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  checklistTextContainer: {
    flex: 1,
  },
  checklistTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  checklistDescription: {
    fontSize: 12,
    color: '#999',
  },
  checklistProgressContainer: {
    marginLeft: 32,
  },
  checklistProgressBar: {
    height: 6,
    backgroundColor: '#e0e0e0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  checklistProgressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  checklistCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checklistCheckboxCompleted: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checklistCheck: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryStatBox: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  summaryStatLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  summaryStatValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});

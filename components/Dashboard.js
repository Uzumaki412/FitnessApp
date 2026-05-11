import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { searchUsdaFoods } from '../services/usdaFoodDataCentral';

const APP_TABS = ['diary', 'foods', 'more'];
const MEAL_SECTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

function getInitialFoodDraft() {
  return {
    name: '',
    servingAmount: '1',
    servingSize: '100g',
    calories: '0',
    protein: '0',
    carbs: '0',
    fats: '0',
  };
}

const METRIC_PAGES = [
  [
    { key: 'protein', label: 'Protein eaten', unit: 'g' },
    { key: 'carbs', label: 'Carbs eaten', unit: 'g' },
    { key: 'fats', label: 'Fat eaten', unit: 'g' },
  ],
  [
    { key: 'fiber', label: 'Fiber eaten', unit: 'g' },
    { key: 'sugar', label: 'Sugar eaten', unit: 'g' },
    { key: 'sodium', label: 'Sodium eaten', unit: 'mg' },
  ],
  [
    { key: 'steps', label: 'Steps', unit: '' },
    { key: 'water', label: 'Water drank', unit: 'L' },
  ],
];

export default function Dashboard({ userGoals }) {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('diary');
  const [diaryFoods, setDiaryFoods] = useState([]);
  const [addFoodModalVisible, setAddFoodModalVisible] = useState(false);
  const [editFoodModalVisible, setEditFoodModalVisible] = useState(false);
  const [quickAddVisible, setQuickAddVisible] = useState(false);
  const [selectedSectionForAdd, setSelectedSectionForAdd] = useState('Breakfast');
  const [foodQuery, setFoodQuery] = useState('');
  const [foodResults, setFoodResults] = useState([]);
  const [foodSearchLoading, setFoodSearchLoading] = useState(false);
  const [foodSearchError, setFoodSearchError] = useState('');
  const [foodDraft, setFoodDraft] = useState(getInitialFoodDraft());
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [metricPage, setMetricPage] = useState(0);

  const caloriesTarget = userGoals?.calories || 2200;
  const expenditure = caloriesTarget;
  const consumed = diaryFoods.reduce((sum, item) => sum + item.calories, 0);
  const proteinConsumed = diaryFoods.reduce((sum, item) => sum + item.protein, 0);
  const carbsConsumed = diaryFoods.reduce((sum, item) => sum + item.carbs, 0);
  const fatsConsumed = diaryFoods.reduce((sum, item) => sum + item.fats, 0);
  const proteinTarget = Math.round(userGoals?.protein || ((caloriesTarget * 0.3) / 4));
  const fatsTarget = Math.round((caloriesTarget * 0.25) / 9);
  const carbsTarget = Math.max(
    Math.round((caloriesTarget - proteinTarget * 4 - fatsTarget * 9) / 4),
    0
  );

  const ui = useMemo(
    () => ({
      page: isDarkMode ? '#080C21' : '#F3F5FB',
      card: isDarkMode ? '#252B45' : '#FFFFFF',
      cardAlt: isDarkMode ? '#1B2038' : '#EEF1FA',
      line: isDarkMode ? '#3A4260' : '#DCE2F3',
      text: isDarkMode ? '#F1F4FF' : '#16203A',
      textSoft: isDarkMode ? '#AEB6CE' : '#5D6887',
      accent: '#FF6A32',
      cyan: '#20C5C9',
      lime: '#6CD27D',
      ringMuted: isDarkMode ? '#414961' : '#CDD5EA',
    }),
    [isDarkMode]
  );

  useEffect(() => {
    if (!addFoodModalVisible) {
      return;
    }

    const query = foodQuery.trim();
    if (query.length < 2) {
      setFoodResults([]);
      setFoodSearchError('');
      setFoodSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setFoodSearchLoading(true);
        setFoodSearchError('');
        const results = await searchUsdaFoods(query, controller.signal);
        setFoodResults(results);
      } catch (error) {
        if (error.name === 'AbortError') {
          return;
        }
        setFoodResults([]);
        setFoodSearchError('Could not fetch USDA foods right now.');
      } finally {
        setFoodSearchLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [foodQuery, addFoodModalVisible]);

  const openAddFoodModal = (sectionName) => {
    setSelectedSectionForAdd(sectionName);
    setFoodQuery('');
    setFoodResults([]);
    setFoodSearchError('');
    setFoodDraft(getInitialFoodDraft());
    setAddFoodModalVisible(true);
  };

  const extractServingSizeValue = (servingSizeStr) => {
    const match = servingSizeStr.match(/^([\d.]+)/);
    return match ? parseFloat(match[1]) : 100;
  };

  const addUsdaFoodToDiary = (food) => {
    const nextFood = {
      id: Date.now().toString(),
      section: selectedSectionForAdd,
      name: food.name,
      servingAmount: 1,
      servingSize: food.servingSize || '100 g',
      originalServingSize: food.servingSize || '100 g',
      calories: Math.round(food.calories || 0),
      protein: Math.round((food.protein || 0) * 10) / 10,
      carbs: Math.round((food.carbs || 0) * 10) / 10,
      fats: Math.round((food.fats || 0) * 10) / 10,
    };

    setDiaryFoods((prev) => [...prev, nextFood]);
    setAddFoodModalVisible(false);
  };

  const saveFoodToDiary = () => {
    if (!foodDraft.name.trim()) {
      Alert.alert('Missing food name', 'Please enter or select a food.');
      return;
    }

    const servingAmount = parseFloat(foodDraft.servingAmount) || 1;
    const calories = parseFloat(foodDraft.calories) || 0;
    const protein = parseFloat(foodDraft.protein) || 0;
    const carbs = parseFloat(foodDraft.carbs) || 0;
    const fats = parseFloat(foodDraft.fats) || 0;

    const nextFood = {
      id: Date.now().toString(),
      section: selectedSectionForAdd,
      name: foodDraft.name.trim(),
      servingAmount,
      servingSize: foodDraft.servingSize.trim() || 'serving',
      calories: Math.round(calories * servingAmount),
      protein: Math.round(protein * servingAmount * 10) / 10,
      carbs: Math.round(carbs * servingAmount * 10) / 10,
      fats: Math.round(fats * servingAmount * 10) / 10,
    };

    setDiaryFoods((prev) => [...prev, nextFood]);
    setAddFoodModalVisible(false);
  };

  const openEditFoodModal = (food) => {
    setEditingFoodId(food.id);
    setFoodDraft({
      name: food.name,
      servingAmount: String(food.servingAmount),
      servingSize: food.servingSize,
      calories: String(food.calories / (food.servingAmount || 1)),
      protein: String(food.protein / (food.servingAmount || 1)),
      carbs: String(food.carbs / (food.servingAmount || 1)),
      fats: String(food.fats / (food.servingAmount || 1)),
    });
    setEditFoodModalVisible(true);
  };

  const saveEditedFood = () => {
    if (!editingFoodId) return;
    const servingAmount = parseFloat(foodDraft.servingAmount) || 1;
    const calories = parseFloat(foodDraft.calories) || 0;
    const protein = parseFloat(foodDraft.protein) || 0;
    const carbs = parseFloat(foodDraft.carbs) || 0;
    const fats = parseFloat(foodDraft.fats) || 0;

    setDiaryFoods((prev) =>
      prev.map((food) =>
        food.id === editingFoodId
          ? {
              ...food,
              name: foodDraft.name.trim() || food.name,
              servingAmount,
              servingSize: foodDraft.servingSize.trim() || food.servingSize,
              originalServingSize: food.originalServingSize || food.servingSize,
              calories: Math.round(calories * servingAmount),
              protein: Math.round(protein * servingAmount * 10) / 10,
              carbs: Math.round(carbs * servingAmount * 10) / 10,
              fats: Math.round(fats * servingAmount * 10) / 10,
            }
          : food
      )
    );
    setEditFoodModalVisible(false);
    setEditingFoodId(null);
  };

  const handlePlusPress = () => {
    setQuickAddVisible(true);
  };

  const handleLogFoodPress = () => {
    setQuickAddVisible(false);
    openAddFoodModal('Breakfast');
  };

  const handleLogExercisePress = () => {
    setQuickAddVisible(false);
    Alert.alert('Exercise', 'Exercise logging will be added next.');
  };

  const deleteFoodFromDiary = (foodId) => {
    setDiaryFoods((prev) => prev.filter((item) => item.id !== foodId));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: ui.page }]}> 
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {activeTab === 'diary' && (
          <DiaryScreen
            ui={ui}
            consumed={consumed}
            expenditure={expenditure}
            diaryFoods={diaryFoods}
            onFoodPress={openEditFoodModal}
            onDeleteFood={deleteFoodFromDiary}
            metricPage={metricPage}
            onSetMetricPage={setMetricPage}
            macroTotals={{ consumed, proteinConsumed, carbsConsumed, fatsConsumed }}
            macroTargets={{ proteinTarget, carbsTarget, fatsTarget }}
          />
        )}

        {activeTab === 'foods' && (
          <FoodsScreen
            ui={ui}
          />
        )}

        {activeTab === 'more' && <MoreScreen ui={ui} />}
      </ScrollView>

      <Modal visible={addFoodModalVisible} animationType="slide" onRequestClose={() => setAddFoodModalVisible(false)}>
        <SafeAreaView style={[styles.container, { backgroundColor: ui.page }]}>
          <View style={[styles.modalTopBar, { borderBottomColor: ui.line }]}> 
            <Text style={[styles.modalHeaderText, { color: ui.text }]}>Add Food</Text>
            <TouchableOpacity onPress={() => setAddFoodModalVisible(false)}>
              <Text style={[styles.modalCloseText, { color: ui.textSoft }]}>Close</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalFormContent}>
            <TextInput
              style={[styles.formInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
              placeholder="Search USDA foods"
              placeholderTextColor={ui.textSoft}
              value={foodQuery}
              onChangeText={setFoodQuery}
            />
            {foodSearchLoading ? <Text style={[styles.searchStatusText, { color: ui.textSoft }]}>Searching USDA...</Text> : null}
            {foodSearchError ? <Text style={[styles.searchStatusText, { color: '#FF9B88' }]}>{foodSearchError}</Text> : null}
            {!foodSearchLoading && !foodSearchError && foodQuery.trim().length > 0 && foodQuery.trim().length < 2 ? (
              <Text style={[styles.searchStatusText, { color: ui.textSoft }]}>Type at least 2 characters to search.</Text>
            ) : null}
            <View style={styles.presetList}>
              {foodResults.map((food) => (
                <TouchableOpacity
                  key={food.fdcId}
                  style={[styles.presetPill, { backgroundColor: ui.cardAlt }]}
                  onPress={() => addUsdaFoodToDiary(food)}
                >
                  <Text style={[styles.presetPillText, { color: ui.text }]}>{food.name}</Text>
                  <Text style={[styles.presetMetaText, { color: ui.textSoft }]}>
                    {Math.round(food.calories)} cal • P {food.protein}g • C {food.carbs}g • F {food.fats}g
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {!foodSearchLoading && foodQuery.trim().length >= 2 && foodResults.length === 0 && !foodSearchError ? (
              <Text style={[styles.searchStatusText, { color: ui.textSoft }]}>No foods found.</Text>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal visible={editFoodModalVisible} animationType="slide" onRequestClose={() => setEditFoodModalVisible(false)}>
        <SafeAreaView style={[styles.container, { backgroundColor: ui.page }]}>
          <View style={[styles.modalTopBar, { borderBottomColor: ui.line }]}> 
            <Text style={[styles.modalHeaderText, { color: ui.text }]}>Edit Food</Text>
            <TouchableOpacity onPress={() => setEditFoodModalVisible(false)}>
              <Text style={[styles.modalCloseText, { color: ui.textSoft }]}>Close</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalFormContent}>
            <View style={styles.inlineFormRow}>
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Serving amount"
                placeholderTextColor={ui.textSoft}
                keyboardType="decimal-pad"
                value={foodDraft.servingAmount}
                onChangeText={(servingAmount) => setFoodDraft((prev) => ({ ...prev, servingAmount }))}
              />
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Serving size"
                placeholderTextColor={ui.textSoft}
                value={foodDraft.servingSize}
                onChangeText={(servingSize) => {
                  const editingFood = diaryFoods.find((f) => f.id === editingFoodId);
                  if (!editingFood) return;
                  
                  const originalValue = extractServingSizeValue(editingFood.originalServingSize || editingFood.servingSize);
                  const newValue = extractServingSizeValue(servingSize);
                  const ratio = originalValue > 0 ? newValue / originalValue : 1;
                  
                  setFoodDraft((prev) => ({
                    ...prev,
                    servingSize,
                    calories: String(Math.round((parseFloat(prev.calories) * ratio) * 100) / 100),
                    protein: String(Math.round((parseFloat(prev.protein) * ratio) * 10) / 10),
                    carbs: String(Math.round((parseFloat(prev.carbs) * ratio) * 10) / 10),
                    fats: String(Math.round((parseFloat(prev.fats) * ratio) * 10) / 10),
                  }));
                }}
              />
            </View>

            <Text style={[styles.macroHeader, { color: ui.text }]}>Macros per serving</Text>
            <View style={styles.inlineFormRow}>
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Calories"
                placeholderTextColor={ui.textSoft}
                keyboardType="decimal-pad"
                value={foodDraft.calories}
                onChangeText={(calories) => setFoodDraft((prev) => ({ ...prev, calories }))}
              />
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Protein"
                placeholderTextColor={ui.textSoft}
                keyboardType="decimal-pad"
                value={foodDraft.protein}
                onChangeText={(protein) => setFoodDraft((prev) => ({ ...prev, protein }))}
              />
            </View>
            <View style={styles.inlineFormRow}>
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Carbs"
                placeholderTextColor={ui.textSoft}
                keyboardType="decimal-pad"
                value={foodDraft.carbs}
                onChangeText={(carbs) => setFoodDraft((prev) => ({ ...prev, carbs }))}
              />
              <TextInput
                style={[styles.formInput, styles.inlineInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
                placeholder="Fats"
                placeholderTextColor={ui.textSoft}
                keyboardType="decimal-pad"
                value={foodDraft.fats}
                onChangeText={(fats) => setFoodDraft((prev) => ({ ...prev, fats }))}
              />
            </View>

            <TouchableOpacity style={[styles.modalActionButton, { backgroundColor: ui.accent }]} onPress={saveEditedFood}>
              <Text style={styles.modalActionText}>Save Changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={quickAddVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQuickAddVisible(false)}
      >
        <TouchableOpacity
          style={styles.actionSheetBackdrop}
          activeOpacity={1}
          onPress={() => setQuickAddVisible(false)}
        >
          <View style={styles.actionSheet}>
            <TouchableOpacity
              style={styles.actionSheetButton}
              onPress={handleLogFoodPress}
            >
              <Text style={styles.actionSheetButtonText}>Log Food</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionSheetButton}
              onPress={handleLogExercisePress}
            >
              <Text style={styles.actionSheetButtonText}>Log Exercise</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <BottomBar ui={ui} activeTab={activeTab} onChangeTab={setActiveTab} onPlusPress={handlePlusPress} />
    </SafeAreaView>
  );
}



function DiaryScreen({
  ui,
  consumed,
  expenditure,
  diaryFoods,
  onFoodPress,
  onDeleteFood,
  metricPage,
  onSetMetricPage,
  macroTotals,
  macroTargets,
}) {
  const calorieProgress = expenditure > 0 ? Math.min(consumed / expenditure, 1) : 0;

  const metricValues = {
    calories: Math.round(macroTotals.consumed),
    protein: Math.round(macroTotals.proteinConsumed * 10) / 10,
    carbs: Math.round(macroTotals.carbsConsumed * 10) / 10,
    fats: Math.round(macroTotals.fatsConsumed * 10) / 10,
    fiber: 0,
    sugar: 0,
    sodium: 0,
    steps: 0,
    water: 0,
  };

  const metricTargets = {
    protein: macroTargets.proteinTarget,
    carbs: macroTargets.carbsTarget,
    fats: macroTargets.fatsTarget,
  };

  return (
    <>
      <View style={styles.diaryHeaderWrap}>
        <View style={styles.headerRow}>
          <Text style={[styles.dayTitle, { color: ui.text }]}>Today</Text>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: ui.card }]}> 
        <View style={styles.rowBetween}>
          <Text style={[styles.energyTitle, { color: ui.text }]}>Calories eaten</Text>
          <Text style={[styles.energyTitle, { color: ui.textSoft }]}>{expenditure} target</Text>
        </View>

        <View style={styles.calorieRow}>
          <Text style={[styles.calorieValue, { color: ui.text }]}>{consumed}</Text>
          <Text style={[styles.calorieTarget, { color: ui.textSoft }]}>/{expenditure}</Text>
        </View>

        <View style={styles.calorieTrack}>
          <View
            style={[
              styles.calorieTrackFill,
              { backgroundColor: ui.accent, width: `${Math.max(calorieProgress * 100, 8)}%` },
            ]}
          />
        </View>

        <View style={styles.metricsGrid}>
          {METRIC_PAGES[0].map((metric) => (
            <View key={metric.key} style={[styles.metricCard, { backgroundColor: ui.cardAlt, borderColor: ui.line }]}>
              <Text style={[styles.metricLabel, { color: ui.textSoft }]}>{metric.label}</Text>
              <View style={styles.metricValueRow}>
                <Text style={[styles.metricValue, { color: ui.text }]}>{metricValues[metric.key]}</Text>
                {metric.unit ? <Text style={[styles.metricUnit, { color: ui.textSoft }]}>{metric.unit}</Text> : null}
                {metricTargets[metric.key] !== undefined ? (
                  <Text style={[styles.metricTarget, { color: ui.textSoft }]}> / {metricTargets[metric.key]}{metric.unit}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      </View>

      {diaryFoods.map((food) => (
        <DiaryFoodRow
          key={food.id}
          food={food}
          ui={ui}
          onFoodPress={onFoodPress}
          onDeleteFood={onDeleteFood}
        />
      ))}
    </>
  );
}

function DiaryFoodRow({ food, ui, onFoodPress, onDeleteFood }) {
  const translateX = React.useRef(new Animated.Value(0)).current;

  const panResponder = React.useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => (
        Math.abs(gestureState.dx) > 8 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy)
      ),
      onPanResponderMove: (_, gestureState) => {
        const nextX = Math.min(0, Math.max(gestureState.dx, -88));
        translateX.setValue(nextX);
      },
      onPanResponderRelease: (_, gestureState) => {
        const shouldOpen = gestureState.dx < -44;
        Animated.spring(translateX, {
          toValue: shouldOpen ? -88 : 0,
          useNativeDriver: true,
          bounciness: 0,
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
        }).start();
      },
    })
  ).current;

  const closeRow = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
    }).start();
  };

  return (
    <View style={styles.diaryFoodSwipeWrap}>
      <TouchableOpacity
        style={styles.diaryFoodDeleteAction}
        onPress={() => {
          closeRow();
          onDeleteFood(food.id);
        }}
      >
        <Text style={styles.diaryFoodDeleteText}>Delete</Text>
      </TouchableOpacity>

      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        <TouchableOpacity
          style={[styles.diaryFoodRow, { backgroundColor: ui.cardAlt, borderColor: ui.line }]}
          onPress={() => onFoodPress(food)}
          activeOpacity={0.85}
        >
          <View style={styles.diaryFoodInfo}>
            <Text style={[styles.diaryFoodName, { color: ui.text }]}>{food.name}</Text>
            <Text style={[styles.diaryFoodMeta, { color: ui.textSoft }]}>
              {food.servingAmount} x {food.servingSize} • P {food.protein}g • C {food.carbs}g • F {food.fats}g
            </Text>
          </View>
          <Text style={[styles.diaryFoodCalories, { color: ui.text }]}>{food.calories} cal</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function FoodsScreen({ ui }) {
  return (
    <>
      <View style={styles.headerRow}>
        <Text style={[styles.pageTitle, { color: ui.text }]}>Foods</Text>
        <View style={styles.headerIcons}>
          <Text style={[styles.headerIcon, { color: ui.text }]}>⌕</Text>
          <Text style={[styles.headerIcon, { color: ui.text }]}>＋</Text>
        </View>
      </View>

      <FoodCard
        ui={ui}
        icon="🍽"
        title="Custom Meals"
        subtitle="Combine your favourite recipes and foods into one meal for faster logging."
        primary="CREATE MEAL"
      />
      <FoodCard
        ui={ui}
        icon="🍴"
        title="Custom Recipes"
        subtitle="Create recipes manually or import them from a website for quick logging."
        primary="CREATE RECIPE"
        secondary="IMPORT RECIPE"
      />
      <FoodCard
        ui={ui}
        icon="🍎"
        title="Custom Foods"
        subtitle="Add any item not in our database as Custom Food."
        primary="CREATE FOOD"
      />

      <View style={[styles.card, { backgroundColor: ui.card }]}> 
        <Text style={[styles.quickTitle, { color: ui.text }]}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            'Add Food',
          ].map((item) => (
            <TouchableOpacity key={item} style={styles.quickItem}>
              <View style={[styles.quickBubble, { backgroundColor: ui.cardAlt }]}>
                <Text style={{ color: ui.accent, fontSize: 20 }}>●</Text>
              </View>
              <Text style={[styles.quickLabel, { color: ui.text }]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.logExerciseBtn, { backgroundColor: ui.accent }]}
        onPress={handleLogExercisePress}
      >
        <Text style={styles.logExerciseBtnText}>Log Exercise</Text>
      </TouchableOpacity>
    </>
  );
}

function MoreScreen({ ui }) {
  const rows = [
    'Account',
    'Profile',
    'Targets',
    'Fasting',
    'Display',
    'Connect Apps & Devices',
    'Sharing',
    'Referrals',
    'Support',
    'About',
  ];

  return (
    <>
      <Text style={[styles.pageTitle, { color: ui.text }]}>More</Text>
      <Text style={[styles.email, { color: ui.text }]}>zaidsami2013@gmail.com</Text>

      <View style={[styles.searchBar, { backgroundColor: '#464C63' }]}> 
        <Text style={[styles.searchText, { color: '#DCE1F3' }]}>⌕  Search...</Text>
      </View>

      <View style={[styles.card, { backgroundColor: ui.card }]}> 
        <TouchableOpacity style={[styles.goldBanner, { backgroundColor: ui.accent }]}>
          <Text style={styles.goldBannerText}>GET GOLD</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: ui.card, paddingVertical: 0 }]}> 
        {rows.map((name) => (
          <View key={name} style={[styles.settingsRow, { borderBottomColor: ui.line }]}> 
            <Text style={[styles.settingsName, { color: ui.text }]}>{name}</Text>
            <Text style={[styles.chevron, { color: ui.textSoft }]}>›</Text>
          </View>
        ))}
      </View>
    </>
  );
}

function BottomBar({ ui, activeTab, onChangeTab, onPlusPress }) {
  return (
    <View style={[styles.bottomBar, { borderColor: ui.line }]}> 
      <TouchableOpacity
        style={[styles.navCircle, activeTab === 'diary' && styles.navCircleActive]}
        onPress={() => onChangeTab('diary')}
      >
        <Text style={[styles.navCircleIcon, { color: activeTab === 'diary' ? '#11172A' : '#E3E8F8' }]}>⌂</Text>
      </TouchableOpacity>

      <Text style={styles.bottomBarLabel}>Home</Text>

      <TouchableOpacity style={styles.navCircle} onPress={onPlusPress}>
        <Text style={styles.plusText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

function FoodCard({ ui, icon, title, subtitle, primary, secondary }) {
  return (
    <View style={[styles.card, { backgroundColor: ui.card }]}> 
      <View style={styles.rowBetween}>
        <View style={styles.foodHead}>
          <Text style={styles.foodIcon}>{icon}</Text>
          <View style={styles.foodTextWrap}>
            <Text style={[styles.foodTitle, { color: ui.text }]}>{title}</Text>
            <Text style={[styles.foodSub, { color: ui.textSoft }]}>{subtitle}</Text>
          </View>
        </View>
        <Text style={[styles.chevron, { color: ui.textSoft }]}>›</Text>
      </View>
      <View style={styles.foodButtons}>
        <TouchableOpacity style={[styles.outlineBtn, { borderColor: '#DCE4F5' }]}>
          <Text style={styles.outlineBtnText}>{primary}</Text>
        </TouchableOpacity>
        {secondary ? <Text style={[styles.secondaryCta, { color: ui.text }]}>{secondary}</Text> : null}
      </View>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    gap: 14,
  },
  headerRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 16,
  },
  diaryHeaderWrap: {
    position: 'relative',
    zIndex: 30,
    marginBottom: 6,
  },
  diaryPlusButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  headerIcon: {
    fontSize: 28,
    fontWeight: '700',
  },
  pageTitle: {
    fontSize: 54,
    fontWeight: '800',
    lineHeight: 58,
  },
  dayTitle: {
    fontSize: 44,
    fontWeight: '800',
  },
  brand: {
    fontSize: 52,
    fontWeight: '800',
  },
  email: {
    fontSize: 18,
    marginBottom: 12,
    fontWeight: '600',
  },
  card: {
    borderRadius: 22,
    padding: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolbarRow: {
    display: 'none',
  },
  toolbarText: {
    display: 'none',
  },
  segmentWrap: {
    display: 'none',
  },
  reportTitle: {
    display: 'none',
  },
  reportBig: {
    display: 'none',
  },
  reportSub: {
    display: 'none',
  },
  energyTitle: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '800',
  },
  addMenu: {
    position: 'absolute',
    top: 74,
    right: 0,
    zIndex: 50,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    minWidth: 180,
    elevation: 10,
  },
  addMenuBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
  },
  addMenuItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  addMenuText: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalTopBar: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeaderText: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalCloseText: {
    fontSize: 15,
    fontWeight: '700',
  },
  modalFormContent: {
    padding: 16,
    gap: 10,
    paddingBottom: 140,
  },
  formInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 10,
  },
  presetList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  presetPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  presetPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  presetMetaText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '500',
  },
  inlineFormRow: {
    flexDirection: 'row',
    gap: 10,
  },
  inlineInput: {
    flex: 1,
  },
  macroHeader: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalActionButton: {
    marginTop: 8,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalActionText: {
    color: '#101525',
    fontSize: 16,
    fontWeight: '900',
  },
  searchStatusText: {
    marginTop: 8,
    marginBottom: 2,
    fontSize: 12,
    fontWeight: '600',
  },
  mealRow: {
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealSectionWrap: {
    marginBottom: 12,
  },
  mealPlusTap: {
    paddingRight: 6,
  },
  mealPlus: {
    fontSize: 30,
    fontWeight: '700',
    marginRight: 10,
  },
  mealInlineMenu: {
    display: 'none',
  },
  mealInlineMenuItem: {
    display: 'none',
  },
  mealInlineMenuText: {
    display: 'none',
  },
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 14,
  },
  calorieValue: {
    fontSize: 52,
    lineHeight: 56,
    fontWeight: '800',
  },
  calorieTarget: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    marginLeft: 4,
  },
  calorieTrack: {
    marginTop: 14,
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: '#2B3148',
  },
  calorieTrackFill: {
    height: '100%',
    borderRadius: 999,
  },
  metricCard: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  metricsGrid: {
    gap: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  metricValue: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: '800',
    flexShrink: 1,
  },
  metricUnit: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 4,
    marginBottom: 2,
  },
  metricTarget: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 4,
    marginBottom: 2,
    flexShrink: 1,
  },
  diaryFoodRow: {
    marginTop: 0,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  diaryFoodSwipeWrap: {
    marginTop: 8,
    position: 'relative',
  },
  diaryFoodDeleteAction: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 88,
    borderRadius: 12,
    backgroundColor: '#C7423A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  diaryFoodDeleteText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  diaryFoodInfo: {
    flex: 1,
  },
  diaryFoodName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 3,
  },
  diaryFoodMeta: {
    fontSize: 12,
    fontWeight: '500',
  },
  diaryFoodCalories: {
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 10,
  },
  mealName: {
    flex: 1,
    fontSize: 36,
    fontWeight: '700',
  },
  chevron: {
    fontSize: 36,
    fontWeight: '700',
  },
  foodHead: {
    flexDirection: 'row',
    flex: 1,
  },
  foodIcon: {
    fontSize: 32,
    width: 46,
    marginTop: 2,
  },
  foodTextWrap: {
    flex: 1,
  },
  foodTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  foodSub: {
    fontSize: 16,
    marginTop: 4,
    lineHeight: 22,
  },
  foodButtons: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  outlineBtn: {
    borderWidth: 2,
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 22,
  },
  outlineBtnText: {
    color: '#F4F7FF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 1,
  },
  secondaryCta: {
    fontSize: 18,
    fontWeight: '800',
  },
  quickTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  quickItem: {
    width: '30%',
    alignItems: 'center',
  },
  quickBubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickLabel: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },
  logExerciseBtn: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  logExerciseBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  searchBar: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  searchText: {
    fontSize: 22,
    fontWeight: '500',
  },
  goldBanner: {
    borderRadius: 20,
    alignItems: 'center',
    paddingVertical: 12,
  },
  goldBannerText: {
    color: '#101525',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
  },
  settingsRow: {
    paddingVertical: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  settingsName: {
    fontSize: 22,
    fontWeight: '600',
  },
  bottomBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 14,
    backgroundColor: '#121417',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 9,
  },
  navCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1D212B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navCircleActive: {
    backgroundColor: '#F7F9FF',
  },
  navCircleIcon: {
    fontSize: 20,
    fontWeight: '700',
  },
  bottomBarLabel: {
    color: '#EEF2FF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  plusText: {
    color: '#EEF2FF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: -1,
  },
  actionSheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 92,
  },
  actionSheet: {
    backgroundColor: '#151A26',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2D3347',
    overflow: 'hidden',
  },
  actionSheetButton: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A3147',
  },
  actionSheetButtonText: {
    color: '#F1F4FF',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

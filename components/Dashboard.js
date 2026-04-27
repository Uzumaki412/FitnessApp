import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const APP_TABS = ['diary', 'foods', 'more'];
const MEAL_SECTIONS = ['Uncategorized', 'Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const MOCK_FOODS = [
  { name: 'Chicken Breast', servingSize: '100g', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
  { name: 'Brown Rice', servingSize: '100g', calories: 111, protein: 2.6, carbs: 23, fats: 0.9 },
  { name: 'Greek Yogurt', servingSize: '170g', calories: 100, protein: 17, carbs: 7, fats: 0.5 },
  { name: 'Banana', servingSize: '1 medium', calories: 89, protein: 1.1, carbs: 23, fats: 0.3 },
  { name: 'Whole Wheat Bread', servingSize: '1 slice', calories: 80, protein: 4, carbs: 14, fats: 1 },
];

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

export default function Dashboard({ userGoals }) {
  const { isDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('diary');
  const [diaryFoods, setDiaryFoods] = useState([]);
  const [diaryAddMenuOpen, setDiaryAddMenuOpen] = useState(false);
  const [activeMealSectionMenu, setActiveMealSectionMenu] = useState(null);
  const [addFoodModalVisible, setAddFoodModalVisible] = useState(false);
  const [editFoodModalVisible, setEditFoodModalVisible] = useState(false);
  const [selectedSectionForAdd, setSelectedSectionForAdd] = useState('Uncategorized');
  const [foodQuery, setFoodQuery] = useState('');
  const [foodDraft, setFoodDraft] = useState(getInitialFoodDraft());
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState({});

  const caloriesTarget = userGoals?.calories || 2200;
  const expenditure = Math.round(caloriesTarget * 1.14);
  const consumed = diaryFoods.reduce((sum, item) => sum + item.calories, 0);
  const remaining = Math.max(expenditure - consumed, 0);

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

  const filteredFoods = useMemo(() => {
    const query = foodQuery.trim().toLowerCase();
    if (!query) return MOCK_FOODS;
    return MOCK_FOODS.filter((food) => food.name.toLowerCase().includes(query));
  }, [foodQuery]);

  const openAddFoodModal = (sectionName) => {
    setSelectedSectionForAdd(sectionName);
    setFoodQuery('');
    setFoodDraft(getInitialFoodDraft());
    setAddFoodModalVisible(true);
  };

  const handlePresetSelect = (food) => {
    setFoodDraft({
      name: food.name,
      servingAmount: '1',
      servingSize: food.servingSize,
      calories: String(food.calories),
      protein: String(food.protein),
      carbs: String(food.carbs),
      fats: String(food.fats),
    });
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

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: ui.page }]}> 
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {activeTab === 'diary' && (
          <DiaryScreen
            ui={ui}
            consumed={consumed}
            expenditure={expenditure}
            remaining={remaining}
            diaryFoods={diaryFoods}
            onToggleAddMenu={() => setDiaryAddMenuOpen((value) => !value)}
            onSelectAddAction={(action) => {
              setDiaryAddMenuOpen(false);
              if (action === 'food') {
                openAddFoodModal('Uncategorized');
                return;
              }
              Alert.alert('Exercise', 'Exercise logging is not added yet.');
            }}
            addMenuOpen={diaryAddMenuOpen}
            activeMealSectionMenu={activeMealSectionMenu}
            onToggleMealSectionMenu={(sectionName) => {
              setActiveMealSectionMenu((current) => (current === sectionName ? null : sectionName));
            }}
            onSelectMealSectionAction={(action, sectionName) => {
              setActiveMealSectionMenu(null);
              if (action === 'food') {
                openAddFoodModal(sectionName);
                return;
              }
              Alert.alert('Exercise', `Add Exercise to ${sectionName} will be added soon.`);
            }}
            onFoodPress={openEditFoodModal}
            collapsedSections={collapsedSections}
            onToggleSectionCollapse={(sectionName) => {
              setCollapsedSections((prev) => ({
                ...prev,
                [sectionName]: !prev[sectionName],
              }));
            }}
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
            <Text style={[styles.modalHeaderText, { color: ui.text }]}>Add Food to {selectedSectionForAdd}</Text>
            <TouchableOpacity onPress={() => setAddFoodModalVisible(false)}>
              <Text style={[styles.modalCloseText, { color: ui.textSoft }]}>Close</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalFormContent}>
            <TextInput
              style={[styles.formInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
              placeholder="Search preset foods"
              placeholderTextColor={ui.textSoft}
              value={foodQuery}
              onChangeText={setFoodQuery}
            />
            <View style={styles.presetList}>
              {filteredFoods.map((food) => (
                <TouchableOpacity
                  key={food.name}
                  style={[styles.presetPill, { backgroundColor: ui.cardAlt }]}
                  onPress={() => handlePresetSelect(food)}
                >
                  <Text style={[styles.presetPillText, { color: ui.text }]}>{food.name}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.formInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
              placeholder="Food name"
              placeholderTextColor={ui.textSoft}
              value={foodDraft.name}
              onChangeText={(name) => setFoodDraft((prev) => ({ ...prev, name }))}
            />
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
                onChangeText={(servingSize) => setFoodDraft((prev) => ({ ...prev, servingSize }))}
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

            <TouchableOpacity style={[styles.modalActionButton, { backgroundColor: ui.accent }]} onPress={saveFoodToDiary}>
              <Text style={styles.modalActionText}>Save Food</Text>
            </TouchableOpacity>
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
            <TextInput
              style={[styles.formInput, { color: ui.text, borderColor: ui.line, backgroundColor: ui.card }]}
              placeholder="Food name"
              placeholderTextColor={ui.textSoft}
              value={foodDraft.name}
              onChangeText={(name) => setFoodDraft((prev) => ({ ...prev, name }))}
            />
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
                onChangeText={(servingSize) => setFoodDraft((prev) => ({ ...prev, servingSize }))}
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

      <BottomBar ui={ui} activeTab={activeTab} onChangeTab={setActiveTab} />
    </SafeAreaView>
  );
}



function DiaryScreen({
  ui,
  consumed,
  expenditure,
  remaining,
  diaryFoods,
  onToggleAddMenu,
  onSelectAddAction,
  addMenuOpen,
  activeMealSectionMenu,
  onToggleMealSectionMenu,
  onSelectMealSectionAction,
  onFoodPress,
  collapsedSections,
  onToggleSectionCollapse,
}) {
  return (
    <>
      <View style={styles.diaryHeaderWrap}>
        <View style={styles.headerRow}>
          <Text style={[styles.dayTitle, { color: ui.text }]}>Today</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity onPress={onToggleAddMenu} style={styles.diaryPlusButton} activeOpacity={0.75}>
              <Text style={[styles.headerIcon, { color: ui.text }]}>＋</Text>
            </TouchableOpacity>
            <Text style={[styles.headerIcon, { color: ui.text }]}>⋯</Text>
          </View>
        </View>

        {addMenuOpen && (
          <>
            <TouchableOpacity style={styles.addMenuBackdrop} activeOpacity={1} onPress={onToggleAddMenu} />
            <View style={[styles.addMenu, { backgroundColor: ui.card, borderColor: ui.line }]}> 
              <TouchableOpacity
                style={[styles.addMenuItem, { borderBottomColor: ui.line }]}
                onPress={() => onSelectAddAction('food')}
              >
                <Text style={[styles.addMenuText, { color: ui.text }]}>Add Food</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addMenuItem}
                onPress={() => onSelectAddAction('exercise')}
              >
                <Text style={[styles.addMenuText, { color: ui.text }]}>Add Exercise</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: ui.card }]}> 
        <View style={styles.rowBetween}>
          <Text style={[styles.energyTitle, { color: ui.text }]}>ENERGY SUMMARY</Text>
          <Text style={[styles.energyTitle, { color: ui.text }]}>TARGET</Text>
        </View>

        <View style={styles.ringsRow}>
          <RingMetric label="Consumed" value={consumed} ui={ui} />
          <RingMetric label="Expenditure" value={expenditure} ui={ui} highlight />
          <RingMetric label="Remaining" value={remaining} ui={ui} />
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: ui.card }]}> 
        <Text style={[styles.waterTitle, { color: ui.text }]}>Total Water - No Data</Text>
        <View style={[styles.waterBar, { backgroundColor: ui.ringMuted }]}> 
          <View style={[styles.waterBarFill, { backgroundColor: ui.cyan, width: '18%' }]} />
        </View>
        <View style={styles.rowBetween}>
          <TouchableOpacity>
            <Text style={[styles.linkText, { color: ui.cyan }]}>＋ ADD CUSTOM</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={[styles.linkText, { color: ui.cyan }]}>⚙ WATER SETTINGS</Text>
          </TouchableOpacity>
        </View>
      </View>

      {MEAL_SECTIONS.map((name) => {
        const sectionFoods = diaryFoods.filter((food) => food.section === name);
        const isCollapsed = collapsedSections[name];
        return (
          <View key={name} style={styles.mealSectionWrap}>
            <View style={[styles.mealRow, { backgroundColor: ui.card }]}> 
              <TouchableOpacity
                onPress={() => onToggleMealSectionMenu(name)}
                style={styles.mealPlusTap}
                activeOpacity={0.75}
              >
                <Text style={[styles.mealPlus, { color: ui.cyan }]}>＋</Text>
              </TouchableOpacity>
              <Text style={[styles.mealName, { color: ui.text }]}>{name}</Text>
              <TouchableOpacity onPress={() => onToggleSectionCollapse(name)}>
                <Text style={[styles.chevron, { color: ui.textSoft }]}>{isCollapsed ? '›' : '⌄'}</Text>
              </TouchableOpacity>
            </View>

            {activeMealSectionMenu === name && (
              <View style={[styles.mealInlineMenu, { backgroundColor: ui.cardAlt, borderColor: ui.line }]}>
                <TouchableOpacity
                  style={[styles.mealInlineMenuItem, { borderBottomColor: ui.line }]}
                  onPress={() => onSelectMealSectionAction('food', name)}
                >
                  <Text style={[styles.mealInlineMenuText, { color: ui.text }]}>Add Food to {name}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.mealInlineMenuItem}
                  onPress={() => onSelectMealSectionAction('exercise', name)}
                >
                  <Text style={[styles.mealInlineMenuText, { color: ui.text }]}>Add Exercise</Text>
                </TouchableOpacity>
              </View>
            )}

            {!isCollapsed && sectionFoods.map((food) => (
              <TouchableOpacity
                key={food.id}
                style={[styles.diaryFoodRow, { backgroundColor: ui.cardAlt, borderColor: ui.line }]}
                onPress={() => onFoodPress(food)}
              >
                <View style={styles.diaryFoodInfo}>
                  <Text style={[styles.diaryFoodName, { color: ui.text }]}>{food.name}</Text>
                  <Text style={[styles.diaryFoodMeta, { color: ui.textSoft }]}>
                    {food.servingAmount} x {food.servingSize} • P {food.protein}g • C {food.carbs}g • F {food.fats}g
                  </Text>
                </View>
                <Text style={[styles.diaryFoodCalories, { color: ui.text }]}>{food.calories} cal</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      })}
    </>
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
            'Suggest Food',
            'Add Food',
            'Scan Food',
            'Add Biometric',
            'Add Note',
            'New Fast',
            'Add Exercise',
            'Photo Log',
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

function BottomBar({ ui, activeTab, onChangeTab }) {
  return (
    <View style={[styles.bottomBar, { backgroundColor: '#252B45', borderTopColor: '#313956' }]}> 
      <TouchableOpacity style={styles.tabMini} onPress={() => onChangeTab('diary')}>
        <Text style={[styles.tabMiniText, { color: activeTab === 'diary' ? ui.accent : '#8D95B4' }]}>Diary</Text>
      </TouchableOpacity>

      <View style={styles.plusWrap}>
        <View style={[styles.plusBtn, { backgroundColor: ui.accent }]}>
          <Text style={styles.plusText}>＋</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.tabMini} onPress={() => onChangeTab('foods')}>
        <Text style={[styles.tabMiniText, { color: activeTab === 'foods' ? ui.accent : '#8D95B4' }]}>Foods</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.tabMini} onPress={() => onChangeTab('more')}>
        <Text style={[styles.tabMiniText, { color: activeTab === 'more' ? ui.accent : '#8D95B4' }]}>More</Text>
      </TouchableOpacity>
    </View>
  );
}

function RingMetric({ label, value, ui, highlight }) {
  return (
    <View style={styles.ringCol}>
      <View
        style={[
          styles.ring,
          { borderColor: highlight ? '#A85BD2' : ui.ringMuted },
        ]}
      >
        <Text style={[styles.ringValue, { color: ui.text }]}>{value}</Text>
        <Text style={[styles.ringUnit, { color: ui.textSoft }]}>kcal</Text>
      </View>
      <Text style={[styles.ringLabel, { color: ui.text }]}>{label}</Text>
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
  ringsRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ringCol: {
    alignItems: 'center',
    flex: 1,
  },
  ring: {
    width: 102,
    height: 102,
    borderRadius: 60,
    borderWidth: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  ringUnit: {
    fontSize: 15,
    fontWeight: '600',
  },
  ringLabel: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: '700',
  },
  waterTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  waterBar: {
    borderRadius: 12,
    height: 16,
    marginVertical: 14,
    overflow: 'hidden',
  },
  waterBarFill: {
    height: '100%',
  },
  linkText: {
    fontSize: 16,
    fontWeight: '800',
  },
  chartWrap: {
    display: 'none',
  },
  chartLegendWrap: {
    display: 'none',
  },
  legendItem: {
    display: 'none',
  },
  legendSwatch: {
    display: 'none',
  },
  legendText: {
    display: 'none',
  },
  chartDateRange: {
    display: 'none',
  },
  lineChartWrap: {
    display: 'none',
  },
  yAxisWrap: {
    display: 'none',
  },
  yAxisLabel: {
    display: 'none',
  },
  lineChartStage: {
    display: 'none',
  },
  gridLine: {
    display: 'none',
  },
  lineChartPlot: {
    display: 'none',
  },
  linePointsRow: {
    display: 'none',
  },
  lineSegments: {
    display: 'none',
  },
  lineSegment: {
    display: 'none',
  },
  linePoint: {
    display: 'none',
  },
  xAxisRow: {
    display: 'none',
  },
  xAxisLabel: {
    display: 'none',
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
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  mealInlineMenuItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  mealInlineMenuText: {
    fontSize: 15,
    fontWeight: '700',
  },
  diaryFoodRow: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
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
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabMini: {
    flex: 1,
    alignItems: 'center',
  },
  tabMiniText: {
    fontSize: 15,
    fontWeight: '700',
  },
  plusWrap: {
    width: 72,
    alignItems: 'center',
  },
  plusBtn: {
    width: 62,
    height: 62,
    borderRadius: 31,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusText: {
    color: '#11172A',
    fontSize: 32,
    fontWeight: '800',
  },
});

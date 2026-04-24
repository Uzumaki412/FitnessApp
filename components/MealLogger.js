import React, { useState, useRef, useEffect } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Modal,
  Dimensions,
  ActivityIndicator,
  FlatList,
  Alert,
} from 'react-native';
import RecipeBuilder from './RecipeBuilder';
import { commonStyles, mealLoggerStyles } from '../utils/styles';
import { useTheme } from '../contexts/ThemeContext';

export default function MealLogger({ onMealAdded, dailyMeals = [] }) {
  const { colors, isDarkMode } = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMealType, setSelectedMealType] = useState('breakfast');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [barcodeScannerVisible, setBarcodeScannerVisible] = useState(false);
  const [recentMeals, setRecentMeals] = useState([
    { id: '1', name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
    { id: '2', name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fats: 0.9 },
    { id: '3', name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fats: 0.3 },
  ]);
  const [favoriteMeals, setFavoriteMeals] = useState([
    { id: 'fav1', name: 'Grilled Salmon', calories: 280, protein: 25, carbs: 0, fats: 17, isFavorite: true },
    { id: 'fav2', name: 'Oatmeal with Berries', calories: 220, protein: 8, carbs: 42, fats: 4, isFavorite: true },
    { id: 'fav3', name: 'Greek Yogurt', calories: 100, protein: 17, carbs: 7, fats: 0.5, isFavorite: true },
  ]);
  const [meals, setMeals] = useState(dailyMeals);
  const [editingId, setEditingId] = useState(null);
  const [editingServings, setEditingServings] = useState('1');
  const [activeTab, setActiveTab] = useState('search');
  const [barcodeInput, setBarcodeInput] = useState('');

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snacks'];

  // Mock barcode database
  const getMockBarcodeResults = (barcode) => {
    const barcodeDatabase = {
      '012000005264': { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6, id: 'bc1' },
      '884912345678': { name: 'Whole Wheat Bread', calories: 80, protein: 4, carbs: 14, fats: 1, id: 'bc2' },
      '728371958374': { name: 'Greek Yogurt', calories: 100, protein: 17, carbs: 7, fats: 0.5, id: 'bc3' },
      '123456789012': { name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fats: 0.9, id: 'bc4' },
    };
    return barcodeDatabase[barcode];
  };

  // Handle mock barcode scanning
  const handleMockBarcodeScan = () => {
    if (!barcodeInput.trim()) {
      Alert.alert('Empty Barcode', 'Please enter a barcode number');
      return;
    }

    const results = getMockBarcodeResults(barcodeInput);
    if (results) {
      setSearchResults([results]);
      setActiveTab('search');
      Alert.alert('Barcode Found', `Found: ${results.name}`);
      setBarcodeInput('');
      setBarcodeScannerVisible(false);
    } else {
      Alert.alert('Barcode Not Found', `No product found for barcode: ${barcodeInput}`);
    }
  };

  const openBarcodeScanner = () => {
    setBarcodeInput('');
    setBarcodeScannerVisible(true);
  };

  // Fetch nutrition data from API
  const searchFoods = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      // Using Nutritionix API (free tier)
      const response = await fetch('https://www.nutritionix.com/search?q=' + encodeURIComponent(query), {
        method: 'GET',
        headers: {
          'x-app-id': 'a8f8c8f8',
          'x-app-key': 'db8f5f8f8f8f8f8f8f8f8f8f8f8f8f8f',
        },
      });

      // For demo purposes, using mock data since the actual API requires proper credentials
      const mockResults = getMockFoodResults(query);
      setSearchResults(mockResults);
    } catch (error) {
      console.error('Error searching foods:', error);
      // Fallback to mock data
      const mockResults = getMockFoodResults(query);
      setSearchResults(mockResults);
    }
    setLoading(false);
  };

  const getMockFoodResults = (query) => {
    const foodDatabase = {
      chicken: [
        { id: 'c1', name: 'Chicken Breast (100g)', calories: 165, protein: 31, carbs: 0, fats: 3.6 },
        { id: 'c2', name: 'Chicken Thigh (100g)', calories: 209, protein: 26, carbs: 0, fats: 11 },
      ],
      rice: [
        { id: 'r1', name: 'Brown Rice (100g)', calories: 111, protein: 2.6, carbs: 23, fats: 0.9 },
        { id: 'r2', name: 'White Rice (100g)', calories: 130, protein: 2.7, carbs: 28, fats: 0.3 },
      ],
      banana: [
        { id: 'b1', name: 'Banana (medium)', calories: 89, protein: 1.1, carbs: 23, fats: 0.3 },
      ],
      egg: [
        { id: 'e1', name: 'Egg (large)', calories: 78, protein: 6.3, carbs: 0.6, fats: 5.3 },
        { id: 'e2', name: 'Egg White', calories: 17, protein: 3.6, carbs: 0.2, fats: 0.1 },
      ],
      salmon: [
        { id: 's1', name: 'Grilled Salmon (100g)', calories: 280, protein: 25, carbs: 0, fats: 17 },
      ],
      oat: [
        { id: 'o1', name: 'Oatmeal (100g)', calories: 389, protein: 17, carbs: 66, fats: 7 },
      ],
      yogurt: [
        { id: 'y1', name: 'Greek Yogurt (100g)', calories: 100, protein: 17, carbs: 7, fats: 0.5 },
      ],
      bread: [
        { id: 'br1', name: 'Whole Wheat Bread (1 slice)', calories: 80, protein: 4, carbs: 14, fats: 1 },
      ],
      apple: [
        { id: 'a1', name: 'Apple (medium)', calories: 95, protein: 0.5, carbs: 25, fats: 0.3 },
      ],
      broccoli: [
        { id: 'br2', name: 'Broccoli (100g)', calories: 34, protein: 2.8, carbs: 7, fats: 0.4 },
      ],
    };

    const lowerQuery = query.toLowerCase();
    for (let key in foodDatabase) {
      if (lowerQuery.includes(key) || key.includes(lowerQuery)) {
        return foodDatabase[key];
      }
    }

    return [];
  };

  const addMeal = (food, servings = 1) => {
    const newMeal = {
      id: Date.now().toString(),
      name: food.name,
      mealType: selectedMealType,
      servings: parseInt(servings),
      calories: Math.round(food.calories * servings),
      protein: Math.round(food.protein * servings * 10) / 10,
      carbs: Math.round(food.carbs * servings * 10) / 10,
      fats: Math.round(food.fats * servings * 10) / 10,
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedMeals = [...meals, newMeal];
    setMeals(updatedMeals);

    // Add to recent meals
    const isFavorite = favoriteMeals.some(m => m.name === food.name);
    if (!recentMeals.find(m => m.name === food.name)) {
      setRecentMeals([food, ...recentMeals.slice(0, 4)]);
    }

    // Notify parent
    if (onMealAdded) {
      onMealAdded(updatedMeals);
    }

    setModalVisible(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const addRecipeAsMeal = (recipe, servings = 1) => {
    const newMeal = {
      id: Date.now().toString(),
      name: recipe.name,
      mealType: selectedMealType,
      servings: parseInt(servings),
      calories: Math.round(recipe.totals.calories * servings),
      protein: Math.round(recipe.totals.protein * servings * 10) / 10,
      carbs: Math.round(recipe.totals.carbs * servings * 10) / 10,
      fats: Math.round(recipe.totals.fats * servings * 10) / 10,
      isRecipe: true,
      recipeId: recipe.id,
      timestamp: new Date().toLocaleTimeString(),
    };

    const updatedMeals = [...meals, newMeal];
    setMeals(updatedMeals);

    if (onMealAdded) {
      onMealAdded(updatedMeals);
    }

    setModalVisible(false);
  };

  const handleRecipeSelected = (recipe) => {
    addRecipeAsMeal(recipe);
  };

  const handleRecipeSaved = (newRecipe) => {
    setSavedRecipes([...savedRecipes, newRecipe]);
  };

  const editMeal = (id, servings) => {
    const meal = meals.find(m => m.id === id);
    if (meal) {
      const foodData = {
        calories: meal.calories / meal.servings,
        protein: meal.protein / meal.servings,
        carbs: meal.carbs / meal.servings,
        fats: meal.fats / meal.servings,
      };

      const updatedMeal = {
        ...meal,
        servings: parseInt(servings),
        calories: Math.round(foodData.calories * servings),
        protein: Math.round(foodData.protein * servings * 10) / 10,
        carbs: Math.round(foodData.carbs * servings * 10) / 10,
        fats: Math.round(foodData.fats * servings * 10) / 10,
      };

      const updatedMeals = meals.map(m => (m.id === id ? updatedMeal : m));
      setMeals(updatedMeals);
      if (onMealAdded) onMealAdded(updatedMeals);
      setEditingId(null);
    }
  };

  const deleteMeal = (id) => {
    const updatedMeals = meals.filter(m => m.id !== id);
    setMeals(updatedMeals);
    if (onMealAdded) onMealAdded(updatedMeals);
  };

  const calculateTotals = () => {
    return meals.reduce(
      (totals, meal) => ({
        calories: totals.calories + meal.calories,
        protein: totals.protein + meal.protein,
        carbs: totals.carbs + meal.carbs,
        fats: totals.fats + meal.fats,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  };

  const totals = calculateTotals();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>🍽️ Meal Logger</Text>

        {/* Macro Summary */}
        <View style={[styles.macroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.macroBox}>
            <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>Calories</Text>
            <Text style={[styles.macroValue, { color: colors.primary }]}>{Math.round(totals.calories)}</Text>
            <Text style={[styles.macroUnit, { color: colors.textSecondary }]}>kcal</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>Protein</Text>
            <Text style={[styles.macroValue, { color: colors.success }]}>{totals.protein.toFixed(1)}</Text>
            <Text style={[styles.macroUnit, { color: colors.textSecondary }]}>g</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>Carbs</Text>
            <Text style={[styles.macroValue, { color: colors.primary }]}>{totals.carbs.toFixed(1)}</Text>
            <Text style={[styles.macroUnit, { color: colors.textSecondary }]}>g</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Fats</Text>
            <Text style={styles.macroValue}>{totals.fats.toFixed(1)}</Text>
            <Text style={styles.macroUnit}>g</Text>
          </View>
        </View>

        {/* Recipe Builder */}
        <RecipeBuilder
          savedRecipes={savedRecipes}
          onRecipeSaved={handleRecipeSaved}
          onRecipeSelected={handleRecipeSelected}
        />

        {/* Add Meal Button */}
        <TouchableOpacity
          style={styles.addMealButton}
          onPress={() => {
            setModalVisible(true);
            setActiveTab('search');
          }}
        >
          <Text style={styles.addMealButtonText}>+ Add Meal</Text>
        </TouchableOpacity>

        {/* Meals by Type */}
        {mealTypes.map((mealType) => {
          const typeMeals = meals.filter(m => m.mealType === mealType);
          if (typeMeals.length === 0) return null;

          return (
            <View key={mealType} style={styles.mealSection}>
              <Text style={styles.mealTypeTitle}>
                {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
              </Text>
              {typeMeals.map((meal) => (
                <MealItem
                  key={meal.id}
                  meal={meal}
                  onEdit={() => {
                    setEditingId(meal.id);
                    setEditingServings(meal.servings.toString());
                  }}
                  onDelete={() => deleteMeal(meal.id)}
                  onSave={(servings) => {
                    editMeal(meal.id, servings);
                  }}
                  isEditing={editingId === meal.id}
                  editingServings={editingServings}
                  setEditingServings={setEditingServings}
                />
              ))}
            </View>
          );
        })}

        {meals.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No meals logged yet</Text>
            <Text style={styles.emptyStateSubtext}>Tap "Add Meal" to start logging</Text>
          </View>
        )}
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={[styles.modalCloseButton, { color: colors.text }]}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Meal</Text>
            <View style={{ width: 30 }} />
          </View>

          {/* Meal Type Selector */}
          <View style={styles.mealTypeSelector}>
            {mealTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.mealTypeTab,
                  selectedMealType === type && [styles.mealTypeTabActive, { backgroundColor: colors.primary }],
                  selectedMealType !== type && { borderColor: colors.border }
                ]}
                onPress={() => setSelectedMealType(type)}
              >
                <Text
                  style={[
                    styles.mealTypeTabText,
                    { color: selectedMealType === type ? colors.surface : colors.textSecondary },
                    selectedMealType === type && styles.mealTypeTabTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Navigation */}
          <View style={[styles.tabNav, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'search' && [styles.tabButtonActive, { borderBottomColor: colors.primary }]]}
              onPress={() => setActiveTab('search')}
            >
              <Text style={[styles.tabButtonText, { color: colors.textSecondary }, activeTab === 'search' && [styles.tabButtonTextActive, { color: colors.primary }]]}>
                🔍 Search
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'recent' && [styles.tabButtonActive, { borderBottomColor: colors.primary }]]}
              onPress={() => setActiveTab('recent')}
            >
              <Text style={[styles.tabButtonText, { color: colors.textSecondary }, activeTab === 'recent' && [styles.tabButtonTextActive, { color: colors.primary }]]}>
                ⏱️ Recent
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'favorites' && [styles.tabButtonActive, { borderBottomColor: colors.primary }]]}
              onPress={() => setActiveTab('favorites')}
            >
              <Text style={[styles.tabButtonText, { color: colors.textSecondary }, activeTab === 'favorites' && [styles.tabButtonTextActive, { color: colors.primary }]]}>
                ⭐ Favorites
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'recipes' && [styles.tabButtonActive, { borderBottomColor: colors.primary }]]}
              onPress={() => setActiveTab('recipes')}
            >
              <Text style={[styles.tabButtonText, { color: colors.textSecondary }, activeTab === 'recipes' && [styles.tabButtonTextActive, { color: colors.primary }]]}>
                📝 Recipes ({savedRecipes.length})
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'barcode' && [styles.tabButtonActive, { borderBottomColor: colors.primary }]]}
              onPress={() => setActiveTab('barcode')}
            >
              <Text style={[styles.tabButtonText, { color: colors.textSecondary }, activeTab === 'barcode' && [styles.tabButtonTextActive, { color: colors.primary }]]}>
                📷 Scan
              </Text>
            </TouchableOpacity>
          </View>

          {/* Search Tab */}
          {activeTab === 'search' && (
            <View style={styles.tabContent}>
              <TextInput
                style={[styles.searchInput, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border, placeholderTextColor: colors.textSecondary }]}
                placeholder="Search foods (e.g., chicken, rice, banana)..."
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  searchFoods(text);
                }}
                placeholderTextColor={colors.textSecondary}
              />

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : (
                <FlatList
                  scrollEnabled={false}
                  data={searchResults}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <FoodItem food={item} onSelect={() => addMeal(item)} colors={colors} />
                  )}
                  ListEmptyComponent={
                    searchQuery && !loading ? (
                      <Text style={styles.emptyText}>No foods found. Try different keywords.</Text>
                    ) : null
                  }
                />
              )}
            </View>
          )}

          {/* Recent Tab */}
          {activeTab === 'recent' && (
            <View style={styles.tabContent}>
              <FlatList
                scrollEnabled={false}
                data={recentMeals}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <FoodItem food={item} onSelect={() => addMeal(item)} colors={colors} />
                )}
                ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.textSecondary }]}>No recent meals</Text>}
              />
            </View>
          )}

          {/* Favorites Tab */}
          {activeTab === 'favorites' && (
            <View style={styles.tabContent}>
              <FlatList
                scrollEnabled={false}
                data={favoriteMeals}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <FoodItem food={item} onSelect={() => addMeal(item)} isFavorite colors={colors} />
                )}
                ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.textSecondary }]}>No favorite meals</Text>}
              />
            </View>
          )}

          {/* Recipes Tab */}
          {activeTab === 'recipes' && (
            <View style={styles.tabContent}>
              {savedRecipes.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No saved recipes. Create one using the Recipe Builder!</Text>
              ) : (
                <FlatList
                  scrollEnabled={false}
                  data={savedRecipes}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <RecipeItem recipe={item} onSelect={() => addRecipeAsMeal(item)} colors={colors} />
                  )}
                />
              )}
            </View>
          )}

          {/* Barcode Scanner Tab */}
          {activeTab === 'barcode' && (
            <View style={styles.tabContent}>
              <TouchableOpacity
                style={[styles.addMealButton, { marginTop: 20, backgroundColor: colors.primary }]}
                onPress={openBarcodeScanner}
              >
                <Text style={[styles.addMealButtonText, { color: colors.surface }]}>📷 Open Camera & Scan Barcode</Text>
              </TouchableOpacity>
              <Text style={[styles.emptyStateSubtext, { marginTop: 20, textAlign: 'center', color: colors.textSecondary }]}>
                Point camera at product barcode to automatically add it to your meal
              </Text>
            </View>
          )}

          {/* Barcode Scanner Modal */}
          <Modal
            visible={barcodeScannerVisible}
            animationType="slide"
            onRequestClose={() => setBarcodeScannerVisible(false)}
          >
            <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
              <View style={[styles.modalHeader, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => setBarcodeScannerVisible(false)}>
                  <Text style={[styles.modalCloseButton, { color: colors.text }]}>✕</Text>
                </TouchableOpacity>
                <Text style={[styles.modalTitle, { color: colors.text }]}>Enter Barcode</Text>
                <View style={{ width: 30 }} />
              </View>

              <View style={[styles.tabContent, { paddingVertical: 20 }]}>
                <Text style={[styles.label, { color: colors.text, marginBottom: 12, paddingHorizontal: 16 }]}>
                  📷 Barcode Number
                </Text>
                <TextInput
                  style={[styles.searchInput, { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border }]}
                  placeholder="Enter product barcode (e.g., 012000005264)"
                  value={barcodeInput}
                  onChangeText={setBarcodeInput}
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                  autoFocus={true}
                />

                <TouchableOpacity
                  style={[styles.addMealButton, { marginTop: 20, marginHorizontal: 16, backgroundColor: colors.primary }]}
                  onPress={handleMockBarcodeScan}
                >
                  <Text style={[styles.addMealButtonText, { color: colors.surface }]}>Search Barcode</Text>
                </TouchableOpacity>

                <View style={{ marginTop: 30, paddingHorizontal: 16 }}>
                  <Text style={[styles.emptyStateSubtext, { color: colors.textSecondary, marginBottom: 12 }]}>
                    Sample Barcodes to Try:
                  </Text>
                  <Text style={[styles.emptyStateSubtext, { color: colors.textSecondary, fontSize: 12 }]}>
                    • 012000005264 - Chicken Breast{'\n'}
                    • 884912345678 - Whole Wheat Bread{'\n'}
                    • 728371958374 - Greek Yogurt{'\n'}
                    • 123456789012 - Brown Rice
                  </Text>
                </View>
              </View>
            </SafeAreaView>
          </Modal>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function FoodItem({ food, onSelect, isFavorite, colors }) {
  return (
    <TouchableOpacity style={[styles.foodItem, { backgroundColor: colors?.surface, borderColor: colors?.border }]} onPress={onSelect}>
      <View style={styles.foodInfo}>
        <Text style={[styles.foodName, { color: colors?.text }]}>{food.name}</Text>
        <View style={styles.foodMacros}>
          <Text style={[styles.foodMacroText, { color: colors?.textSecondary }]}>
            {Math.round(food.calories)} cal
          </Text>
          <Text style={[styles.foodMacroText, { color: colors?.textSecondary }]}>P: {food.protein.toFixed(1)}g</Text>
          <Text style={[styles.foodMacroText, { color: colors?.textSecondary }]}>C: {food.carbs.toFixed(1)}g</Text>
          <Text style={[styles.foodMacroText, { color: colors?.textSecondary }]}>F: {food.fats.toFixed(1)}g</Text>
        </View>
      </View>
      {isFavorite && <Text style={styles.favoriteIcon}>⭐</Text>}
    </TouchableOpacity>
  );
}

function MealItem({
  meal,
  onEdit,
  onDelete,
  onSave,
  isEditing,
  editingServings,
  setEditingServings,
}) {
  return (
    <View style={styles.mealItem}>
      <View style={styles.mealItemHeader}>
        <View style={styles.mealItemInfo}>
          <Text style={styles.mealItemName}>{meal.name}</Text>
          <Text style={styles.mealItemTime}>{meal.timestamp}</Text>
        </View>
        <Text style={styles.mealItemCalories}>{meal.calories} cal</Text>
      </View>

      <View style={styles.mealItemMacros}>
        <Text style={styles.mealMacro}>P: {meal.protein}g</Text>
        <Text style={styles.mealMacro}>C: {meal.carbs}g</Text>
        <Text style={styles.mealMacro}>F: {meal.fats}g</Text>
      </View>

      {isEditing ? (
        <View style={styles.editContainer}>
          <TextInput
            style={styles.servingsInput}
            placeholder="Servings"
            keyboardType="decimal-pad"
            value={editingServings}
            onChangeText={setEditingServings}
          />
          <TouchableOpacity
            style={styles.saveButton}
            onPress={() => onSave(editingServings)}
          >
            <Text style={styles.saveButtonText}>Save</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setEditingServings('')}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.mealItemActions}>
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Text style={styles.actionButtonText}>✏️ Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
            <Text style={styles.actionButtonText}>🗑️ Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function RecipeItem({ recipe, onSelect, colors }) {
  return (
    <TouchableOpacity style={[styles.recipeItemContainer, { backgroundColor: colors?.surface, borderColor: colors?.border }]} onPress={onSelect}>
      <View style={styles.recipeItemContent}>
        <Text style={[styles.recipeItemName, { color: colors?.text }]}>{recipe.name}</Text>
        <Text style={[styles.recipeItemDetails, { color: colors?.textSecondary }]}>
          {recipe.ingredients.length} ingredients
        </Text>
        <View style={styles.recipeItemMacros}>
          <View style={[styles.recipeMacroTag, { backgroundColor: colors?.primary }]}>
            <Text style={[styles.recipeMacroLabel, { color: colors?.surface }]}>Cal</Text>
            <Text style={[styles.recipeMacroValue, { color: colors?.surface }]}>{Math.round(recipe.totals.calories)}</Text>
          </View>
          <View style={[styles.recipeMacroTag, { backgroundColor: colors?.success }]}>
            <Text style={[styles.recipeMacroLabel, { color: colors?.surface }]}>P</Text>
            <Text style={[styles.recipeMacroValue, { color: colors?.surface }]}>{recipe.totals.protein.toFixed(0)}g</Text>
          </View>
          <View style={[styles.recipeMacroTag, { backgroundColor: colors?.primary }]}>
            <Text style={[styles.recipeMacroLabel, { color: colors?.surface }]}>C</Text>
            <Text style={[styles.recipeMacroValue, { color: colors?.surface }]}>{recipe.totals.carbs.toFixed(0)}g</Text>
          </View>
          <View style={[styles.recipeMacroTag, { backgroundColor: colors?.border }]}>
            <Text style={[styles.recipeMacroLabel, { color: colors?.text }]}>F</Text>
            <Text style={[styles.recipeMacroValue, { color: colors?.text }]}>{recipe.totals.fats.toFixed(0)}g</Text>
          </View>
        </View>
      </View>
      <Text style={[styles.recipeSelectArrow, { color: colors?.textSecondary }]}>→</Text>
    </TouchableOpacity>
  );
}

const styles = { ...commonStyles, ...mealLoggerStyles };

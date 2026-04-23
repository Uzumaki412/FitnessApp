import React, { useState } from 'react';
import {
  StyleSheet,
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
} from 'react-native';
import RecipeBuilder from './RecipeBuilder';

export default function MealLogger({ onMealAdded, dailyMeals = [] }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMealType, setSelectedMealType] = useState('breakfast');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState([]);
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

  const mealTypes = ['breakfast', 'lunch', 'dinner', 'snacks'];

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
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={styles.sectionTitle}>🍽️ Meal Logger</Text>

        {/* Macro Summary */}
        <View style={styles.macroCard}>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Calories</Text>
            <Text style={styles.macroValue}>{Math.round(totals.calories)}</Text>
            <Text style={styles.macroUnit}>kcal</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Protein</Text>
            <Text style={styles.macroValue}>{totals.protein.toFixed(1)}</Text>
            <Text style={styles.macroUnit}>g</Text>
          </View>
          <View style={styles.macroBox}>
            <Text style={styles.macroLabel}>Carbs</Text>
            <Text style={styles.macroValue}>{totals.carbs.toFixed(1)}</Text>
            <Text style={styles.macroUnit}>g</Text>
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
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Meal</Text>
            <View style={{ width: 30 }} />
          </View>

          {/* Meal Type Selector */}
          <View style={styles.mealTypeSelector}>
            {mealTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.mealTypeTab,
                  selectedMealType === type && styles.mealTypeTabActive,
                ]}
                onPress={() => setSelectedMealType(type)}
              >
                <Text
                  style={[
                    styles.mealTypeTabText,
                    selectedMealType === type && styles.mealTypeTabTextActive,
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Navigation */}
          <View style={styles.tabNav}>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'search' && styles.tabButtonActive]}
              onPress={() => setActiveTab('search')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'search' && styles.tabButtonTextActive]}>
                🔍 Search
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'recent' && styles.tabButtonActive]}
              onPress={() => setActiveTab('recent')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'recent' && styles.tabButtonTextActive]}>
                ⏱️ Recent
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'favorites' && styles.tabButtonActive]}
              onPress={() => setActiveTab('favorites')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'favorites' && styles.tabButtonTextActive]}>
                ⭐ Favorites
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tabButton, activeTab === 'recipes' && styles.tabButtonActive]}
              onPress={() => setActiveTab('recipes')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'recipes' && styles.tabButtonTextActive]}>
                📝 Recipes ({savedRecipes.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Search Tab */}
          {activeTab === 'search' && (
            <View style={styles.tabContent}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search foods (e.g., chicken, rice, banana)..."
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  searchFoods(text);
                }}
                placeholderTextColor="#999"
              />

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#4CAF50" />
                </View>
              ) : (
                <FlatList
                  scrollEnabled={false}
                  data={searchResults}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <FoodItem food={item} onSelect={() => addMeal(item)} />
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
                  <FoodItem food={item} onSelect={() => addMeal(item)} />
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No recent meals</Text>}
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
                  <FoodItem food={item} onSelect={() => addMeal(item)} isFavorite />
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No favorite meals</Text>}
              />
            </View>
          )}

          {/* Recipes Tab */}
          {activeTab === 'recipes' && (
            <View style={styles.tabContent}>
              {savedRecipes.length === 0 ? (
                <Text style={styles.emptyText}>No saved recipes. Create one using the Recipe Builder!</Text>
              ) : (
                <FlatList
                  scrollEnabled={false}
                  data={savedRecipes}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <RecipeItem recipe={item} onSelect={() => addRecipeAsMeal(item)} />
                  )}
                />
              )}
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function FoodItem({ food, onSelect, isFavorite }) {
  return (
    <TouchableOpacity style={styles.foodItem} onPress={onSelect}>
      <View style={styles.foodInfo}>
        <Text style={styles.foodName}>{food.name}</Text>
        <View style={styles.foodMacros}>
          <Text style={styles.foodMacroText}>
            {Math.round(food.calories)} cal
          </Text>
          <Text style={styles.foodMacroText}>P: {food.protein.toFixed(1)}g</Text>
          <Text style={styles.foodMacroText}>C: {food.carbs.toFixed(1)}g</Text>
          <Text style={styles.foodMacroText}>F: {food.fats.toFixed(1)}g</Text>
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

function RecipeItem({ recipe, onSelect }) {
  return (
    <TouchableOpacity style={styles.recipeItemContainer} onPress={onSelect}>
      <View style={styles.recipeItemContent}>
        <Text style={styles.recipeItemName}>{recipe.name}</Text>
        <Text style={styles.recipeItemDetails}>
          {recipe.ingredients.length} ingredients
        </Text>
        <View style={styles.recipeItemMacros}>
          <View style={styles.recipeMacroTag}>
            <Text style={styles.recipeMacroLabel}>Cal</Text>
            <Text style={styles.recipeMacroValue}>{Math.round(recipe.totals.calories)}</Text>
          </View>
          <View style={styles.recipeMacroTag}>
            <Text style={styles.recipeMacroLabel}>P</Text>
            <Text style={styles.recipeMacroValue}>{recipe.totals.protein.toFixed(0)}g</Text>
          </View>
          <View style={styles.recipeMacroTag}>
            <Text style={styles.recipeMacroLabel}>C</Text>
            <Text style={styles.recipeMacroValue}>{recipe.totals.carbs.toFixed(0)}g</Text>
          </View>
          <View style={styles.recipeMacroTag}>
            <Text style={styles.recipeMacroLabel}>F</Text>
            <Text style={styles.recipeMacroValue}>{recipe.totals.fats.toFixed(0)}g</Text>
          </View>
        </View>
      </View>
      <Text style={styles.recipeSelectArrow}>→</Text>
    </TouchableOpacity>
  );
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  macroCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  macroBox: {
    alignItems: 'center',
    flex: 1,
  },
  macroLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    fontWeight: '500',
  },
  macroValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  macroUnit: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  addMealButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addMealButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  mealSection: {
    marginBottom: 16,
  },
  mealTypeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  mealItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  mealItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealItemInfo: {
    flex: 1,
  },
  mealItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  mealItemTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  mealItemCalories: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  mealItemMacros: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  mealMacro: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  mealItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FF6B6B',
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  editContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  servingsInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 12,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 12,
  },
  cancelButton: {
    backgroundColor: '#ccc',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#999',
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: '#bbb',
    marginTop: 4,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#999',
    fontWeight: '300',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  mealTypeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  mealTypeTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  mealTypeTabActive: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  mealTypeTabText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  mealTypeTabTextActive: {
    color: '#4CAF50',
  },
  tabNav: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#4CAF50',
  },
  tabButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#999',
  },
  tabButtonTextActive: {
    color: '#4CAF50',
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
    color: '#333',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
  },
  foodItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  foodMacros: {
    flexDirection: 'row',
    gap: 12,
  },
  foodMacroText: {
    fontSize: 11,
    color: '#999',
    fontWeight: '500',
  },
  favoriteIcon: {
    fontSize: 16,
    marginLeft: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginVertical: 20,
  },
  recipeItemContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recipeItemContent: {
    flex: 1,
  },
  recipeItemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  recipeItemDetails: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  recipeItemMacros: {
    flexDirection: 'row',
    gap: 6,
  },
  recipeMacroTag: {
    backgroundColor: '#FFF3E0',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignItems: 'center',
  },
  recipeMacroLabel: {
    fontSize: 9,
    color: '#FF6F00',
    fontWeight: '600',
  },
  recipeMacroValue: {
    fontSize: 10,
    color: '#FF9800',
    fontWeight: '700',
  },
  recipeSelectArrow: {
    fontSize: 16,
    color: '#999',
    marginLeft: 12,
  },
});

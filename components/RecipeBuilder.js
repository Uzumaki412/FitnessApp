import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  SafeAreaView,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';

export default function RecipeBuilder({
  savedRecipes = [],
  onRecipeSaved,
  onRecipeSelected,
  availableFoods = [],
}) {
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [recipeName, setRecipeName] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [selectedFood, setSelectedFood] = useState(null);
  const [servings, setServings] = useState('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFoodSearch, setShowFoodSearch] = useState(false);
  const [showSavedRecipes, setShowSavedRecipes] = useState(false);

  // Default food database for ingredient selection
  const foodDatabase = [
    { id: 'c1', name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fats: 3.6, servingSize: '100g' },
    { id: 'c2', name: 'Chicken Thigh', calories: 209, protein: 26, carbs: 0, fats: 11, servingSize: '100g' },
    { id: 'r1', name: 'Brown Rice', calories: 111, protein: 2.6, carbs: 23, fats: 0.9, servingSize: '100g' },
    { id: 'r2', name: 'White Rice', calories: 130, protein: 2.7, carbs: 28, fats: 0.3, servingSize: '100g' },
    { id: 'b1', name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fats: 0.3, servingSize: 'medium' },
    { id: 'e1', name: 'Egg', calories: 78, protein: 6.3, carbs: 0.6, fats: 5.3, servingSize: 'large' },
    { id: 's1', name: 'Salmon', calories: 280, protein: 25, carbs: 0, fats: 17, servingSize: '100g' },
    { id: 'o1', name: 'Oatmeal', calories: 389, protein: 17, carbs: 66, fats: 7, servingSize: '100g' },
    { id: 'y1', name: 'Greek Yogurt', calories: 100, protein: 17, carbs: 7, fats: 0.5, servingSize: '100g' },
    { id: 'br1', name: 'Whole Wheat Bread', calories: 80, protein: 4, carbs: 14, fats: 1, servingSize: '1 slice' },
    { id: 'a1', name: 'Apple', calories: 95, protein: 0.5, carbs: 25, fats: 0.3, servingSize: 'medium' },
    { id: 'br2', name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fats: 0.4, servingSize: '100g' },
    { id: 'be1', name: 'Blueberries', calories: 57, protein: 0.7, carbs: 14, fats: 0.3, servingSize: '100g' },
    { id: 'al1', name: 'Almond Butter', calories: 588, protein: 21, carbs: 21, fats: 50, servingSize: '100g' },
    { id: 'mi1', name: 'Milk', calories: 61, protein: 3.2, carbs: 4.8, fats: 3.3, servingSize: '100ml' },
  ];

  const filteredFoods = foodDatabase.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addIngredient = (food) => {
    if (!food) {
      Alert.alert('Error', 'Please select a food');
      return;
    }

    const servingAmount = parseFloat(servings) || 1;
    const ingredient = {
      id: `${food.id}-${Date.now()}`,
      foodId: food.id,
      name: food.name,
      servings: servingAmount,
      servingSize: food.servingSize,
      calories: Math.round(food.calories * servingAmount * 100) / 100,
      protein: Math.round(food.protein * servingAmount * 100) / 100,
      carbs: Math.round(food.carbs * servingAmount * 100) / 100,
      fats: Math.round(food.fats * servingAmount * 100) / 100,
    };

    setIngredients([...ingredients, ingredient]);
    setSelectedFood(null);
    setServings('1');
    setSearchQuery('');
    setShowFoodSearch(false);
  };

  const removeIngredient = (id) => {
    setIngredients(ingredients.filter(ing => ing.id !== id));
  };

  const calculateTotals = () => {
    return ingredients.reduce(
      (totals, ingredient) => ({
        calories: totals.calories + ingredient.calories,
        protein: totals.protein + ingredient.protein,
        carbs: totals.carbs + ingredient.carbs,
        fats: totals.fats + ingredient.fats,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  };

  const saveRecipe = () => {
    if (!recipeName.trim()) {
      Alert.alert('Error', 'Please enter a recipe name');
      return;
    }

    if (ingredients.length === 0) {
      Alert.alert('Error', 'Please add at least one ingredient');
      return;
    }

    const totals = calculateTotals();
    const newRecipe = {
      id: `recipe-${Date.now()}`,
      name: recipeName,
      ingredients,
      totals,
      createdAt: new Date(),
    };

    onRecipeSaved?.(newRecipe);
    resetForm();
    setShowRecipeModal(false);
    Alert.alert('Success', 'Recipe saved successfully!');
  };

  const resetForm = () => {
    setRecipeName('');
    setIngredients([]);
    setSelectedFood(null);
    setServings('1');
    setSearchQuery('');
  };

  const totals = calculateTotals();

  return (
    <View style={styles.container}>
      {/* Recipe Builder & Saved Recipes Buttons */}
      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.headerButton, styles.primaryButton]}
          onPress={() => {
            resetForm();
            setShowRecipeModal(true);
          }}
        >
          <Text style={styles.buttonText}>📝 Create Recipe</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.headerButton, styles.secondaryButton]}
          onPress={() => setShowSavedRecipes(true)}
        >
          <Text style={styles.buttonText}>⭐ My Recipes ({savedRecipes.length})</Text>
        </TouchableOpacity>
      </View>

      {/* Recipe Creator Modal */}
      <Modal
        visible={showRecipeModal}
        animationType="slide"
        onRequestClose={() => {
          setShowRecipeModal(false);
          resetForm();
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => {
              setShowRecipeModal(false);
              resetForm();
            }}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Recipe</Text>
            <TouchableOpacity onPress={saveRecipe}>
              <Text style={styles.saveButton}>✓</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Recipe Name Input */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Recipe Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Grilled Chicken with Rice"
                placeholderTextColor="#999"
                value={recipeName}
                onChangeText={setRecipeName}
              />
            </View>

            {/* Ingredients Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>Ingredients</Text>
                <TouchableOpacity
                  style={styles.addIngredientButton}
                  onPress={() => setShowFoodSearch(true)}
                >
                  <Text style={styles.addIngredientButtonText}>+ Add Ingredient</Text>
                </TouchableOpacity>
              </View>

              {ingredients.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateText}>No ingredients added yet</Text>
                </View>
              ) : (
                <View style={styles.ingredientsList}>
                  {ingredients.map((ingredient) => (
                    <IngredientItem
                      key={ingredient.id}
                      ingredient={ingredient}
                      onRemove={() => removeIngredient(ingredient.id)}
                    />
                  ))}
                </View>
              )}
            </View>

            {/* Nutrition Summary */}
            {ingredients.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Nutrition Total</Text>
                <View style={styles.nutritionGrid}>
                  <NutritionBox
                    label="Calories"
                    value={Math.round(totals.calories)}
                    unit="kcal"
                  />
                  <NutritionBox
                    label="Protein"
                    value={totals.protein.toFixed(1)}
                    unit="g"
                  />
                  <NutritionBox
                    label="Carbs"
                    value={totals.carbs.toFixed(1)}
                    unit="g"
                  />
                  <NutritionBox
                    label="Fats"
                    value={totals.fats.toFixed(1)}
                    unit="g"
                  />
                </View>
              </View>
            )}
          </ScrollView>

          {/* Food Search Modal */}
          <Modal
            visible={showFoodSearch}
            animationType="slide"
            onRequestClose={() => setShowFoodSearch(false)}
          >
            <SafeAreaView style={styles.searchContainer}>
              <View style={styles.searchHeader}>
                <TouchableOpacity onPress={() => setShowFoodSearch(false)}>
                  <Text style={styles.closeButton}>✕</Text>
                </TouchableOpacity>
                <Text style={styles.searchTitle}>Add Ingredient</Text>
                <View style={{ width: 30 }} />
              </View>

              <TextInput
                style={styles.searchInput}
                placeholder="Search foods..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />

              <FlatList
                data={filteredFoods}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.foodItem}
                    onPress={() => setSelectedFood(item)}
                  >
                    <View style={styles.foodItemContent}>
                      <Text style={styles.foodName}>{item.name}</Text>
                      <Text style={styles.foodDetails}>
                        {item.calories} cal • {item.protein}g protein
                      </Text>
                    </View>
                    {selectedFood?.id === item.id && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                )}
                scrollEnabled={true}
                style={styles.foodList}
              />

              {selectedFood && (
                <View style={styles.servingSelector}>
                  <Text style={styles.servingLabel}>Servings:</Text>
                  <TextInput
                    style={styles.servingInput}
                    placeholder="1"
                    placeholderTextColor="#999"
                    value={servings}
                    onChangeText={setServings}
                    keyboardType="decimal-pad"
                  />
                  <Text style={styles.servingUnit}>{selectedFood.servingSize}</Text>
                  <TouchableOpacity
                    style={styles.confirmButton}
                    onPress={() => addIngredient(selectedFood)}
                  >
                    <Text style={styles.confirmButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
              )}
            </SafeAreaView>
          </Modal>
        </SafeAreaView>
      </Modal>

      {/* Saved Recipes Modal */}
      <Modal
        visible={showSavedRecipes}
        animationType="slide"
        onRequestClose={() => setShowSavedRecipes(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowSavedRecipes(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>My Recipes</Text>
            <View style={{ width: 30 }} />
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {savedRecipes.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No recipes saved yet</Text>
                <Text style={styles.emptyStateSubtext}>Create your first recipe!</Text>
              </View>
            ) : (
              <View style={styles.recipesList}>
                {savedRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    onSelect={() => {
                      onRecipeSelected?.(recipe);
                      setShowSavedRecipes(false);
                    }}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

function IngredientItem({ ingredient, onRemove }) {
  return (
    <View style={styles.ingredientItem}>
      <View style={styles.ingredientContent}>
        <View>
          <Text style={styles.ingredientName}>
            {ingredient.name} × {ingredient.servings} {ingredient.servingSize}
          </Text>
          <Text style={styles.ingredientNutrition}>
            {Math.round(ingredient.calories)} cal • {ingredient.protein}g P • {ingredient.carbs}g C • {ingredient.fats}g F
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={onRemove}
      >
        <Text style={styles.removeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

function NutritionBox({ label, value, unit }) {
  return (
    <View style={styles.nutritionBox}>
      <Text style={styles.nutritionLabel}>{label}</Text>
      <Text style={styles.nutritionValue}>{value}</Text>
      <Text style={styles.nutritionUnit}>{unit}</Text>
    </View>
  );
}

function RecipeCard({ recipe, onSelect }) {
  return (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={onSelect}
    >
      <View style={styles.recipeCardContent}>
        <Text style={styles.recipeName}>{recipe.name}</Text>
        <Text style={styles.recipeIngredients}>
          {recipe.ingredients.length} ingredient{recipe.ingredients.length !== 1 ? 's' : ''}
        </Text>
        <View style={styles.recipeMacros}>
          <MacroTag label="Cal" value={Math.round(recipe.totals.calories)} />
          <MacroTag label="P" value={recipe.totals.protein.toFixed(0)} />
          <MacroTag label="C" value={recipe.totals.carbs.toFixed(0)} />
          <MacroTag label="F" value={recipe.totals.fats.toFixed(0)} />
        </View>
      </View>
      <Text style={styles.selectArrow}>→</Text>
    </TouchableOpacity>
  );
}

function MacroTag({ label, value }) {
  return (
    <View style={styles.macroTag}>
      <Text style={styles.macroTagLabel}>{label}</Text>
      <Text style={styles.macroTagValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 10,
  },
  headerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  secondaryButton: {
    backgroundColor: '#FF9800',
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  closeButton: {
    fontSize: 24,
    color: '#666',
    padding: 8,
  },
  saveButton: {
    fontSize: 24,
    color: '#4CAF50',
    padding: 8,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
  },
  addIngredientButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addIngredientButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  ingredientsList: {
    gap: 10,
  },
  ingredientItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  ingredientContent: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  ingredientNutrition: {
    fontSize: 12,
    color: '#666',
  },
  removeButton: {
    marginLeft: 12,
    padding: 8,
    backgroundColor: '#FFE6E6',
    borderRadius: 6,
  },
  removeButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  nutritionBox: {
    flex: 1,
    backgroundColor: '#f0f7ff',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  nutritionLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2196F3',
    marginBottom: 4,
  },
  nutritionUnit: {
    fontSize: 10,
    color: '#999',
  },
  searchContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  searchTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  searchInput: {
    margin: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 14,
    color: '#333',
  },
  foodList: {
    flex: 1,
  },
  foodItem: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodItemContent: {
    flex: 1,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  foodDetails: {
    fontSize: 12,
    color: '#999',
  },
  checkmark: {
    fontSize: 18,
    color: '#4CAF50',
    marginLeft: 12,
  },
  servingSelector: {
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  servingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  servingInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 13,
    color: '#333',
  },
  servingUnit: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  recipesList: {
    gap: 12,
  },
  recipeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  recipeCardContent: {
    flex: 1,
  },
  recipeName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  recipeIngredients: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  recipeMacros: {
    flexDirection: 'row',
    gap: 8,
  },
  macroTag: {
    backgroundColor: '#FFF3E0',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
  },
  macroTagLabel: {
    fontSize: 10,
    color: '#FF6F00',
    fontWeight: '600',
  },
  macroTagValue: {
    fontSize: 11,
    color: '#FF9800',
    fontWeight: '700',
  },
  selectArrow: {
    fontSize: 18,
    color: '#999',
    marginLeft: 12,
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
    marginBottom: 4,
  },
  emptyStateSubtext: {
    fontSize: 13,
    color: '#bbb',
  },
});

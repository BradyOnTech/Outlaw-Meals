import axios from 'axios';

// Use environment variable or default to localhost
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
}

export interface FoodItem {
  id: number;
  name: string;
  weight: number;
  weightUnit: string;
  foodType: string;
  useAutoCalculation: boolean;
}

export interface NutritionCalculationRequest {
  foodItems: {
    id: number;
    weight: number;
    weightUnit: string;
    foodType: string;
  }[];
}

/**
 * Calculate nutrition based on food items and their weights
 */
export const calculateNutrition = async (request: NutritionCalculationRequest): Promise<NutritionInfo> => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/calculate-nutrition/`, request);
    return response.data;
  } catch (error) {
    console.error('Error calculating nutrition:', error);
    // Return default values if API call fails
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
    };
  }
};

/**
 * Get nutrition for a single food item based on weight and food type
 */
export const getFoodItemNutrition = async (
  foodType: string,
  weight: number,
  weightUnit: string = 'oz'
): Promise<NutritionInfo> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/api/food-nutrition/?food_type=${encodeURIComponent(foodType)}&weight=${weight}&weight_unit=${weightUnit}`
    );
    return response.data;
  } catch (error) {
    console.error('Error getting food item nutrition:', error);
    // Return default values if API call fails
    return {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };
  }
};

/**
 * Update a customization option with new weight and nutrition information
 */
export const updateCustomizationOptionWeight = async (
  optionId: number,
  weight: number,
  weightUnit: string = 'oz'
): Promise<void> => {
  try {
    await axios.patch(`${API_BASE_URL}/api/customization-options/${optionId}/`, {
      weight,
      weight_unit: weightUnit,
    });
  } catch (error) {
    console.error('Error updating customization option weight:', error);
    throw error;
  }
};

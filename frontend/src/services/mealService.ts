import api from './api';

// Type definitions for our meal-related data
export interface MealCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  display_order: number;
}

export interface DietaryTag {
  name: string;
  slug: string;
}

export interface Meal {
  id: number;
  name: string;
  slug: string;
  description: string;
  ingredients: string;
  nutritional_info: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  price: number;
  image_url: string | null;
  categories: MealCategory[];
  dietary_tags: string[];
  is_featured: boolean;
  is_active: boolean;
  available_from: string | null;
  available_until: string | null;
  preparation_time: number;
  serving_size: string;
}

export interface MealDetail extends Meal {
  related_meals: Meal[];
}

export interface CustomizationOption {
  id: number;
  name: string;
  description: string;
  price_adjustment: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  is_default: boolean;
  is_active: boolean;
  image: string | null;
}

export interface CustomizationCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  options: CustomizationOption[];
}

export interface MealBase {
  id: number;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  is_active: boolean;
  // Note: The API currently doesn't include an image field
  // This will be added when images are uploaded through Wagtail
  image?: string | null;
}

export interface MealPlanItem {
  id: number;
  meal: Meal;
  day_of_week: number;
  display_order: number;
}

export interface MealPlan {
  id: number;
  name: string;
  slug: string;
  description: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  meal_items: MealPlanItem[];
}

export interface CustomMealRequest {
  meal_base: number;
  protein?: number;
  base?: number;
  toppings?: number[];
  sauce?: number;
  sides?: number[];
  quantity: number;
  special_instructions?: string;
}

export interface CustomMealResponse extends CustomMealRequest {
  meal_base_obj: MealBase;
  protein_obj?: CustomizationOption;
  base_obj?: CustomizationOption;
  toppings_obj?: CustomizationOption[];
  sauce_obj?: CustomizationOption;
  sides_obj?: CustomizationOption[];
  total_price: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// Service functions for interacting with the meal-related API endpoints
const mealService = {
  // Meal Categories
  getMealCategories: async (): Promise<MealCategory[]> => {
    const response = await api.get<PaginatedResponse<MealCategory>>('/meal-categories/');
    return response.data.results;
  },

  // Meals
  getMeals: async (params?: Record<string, any>): Promise<PaginatedResponse<Meal>> => {
    const response = await api.get<PaginatedResponse<Meal>>('/meals/', { params });
    return response.data;
  },

  getMealsByCategory: async (categorySlug: string): Promise<Meal[]> => {
    const response = await api.get<PaginatedResponse<Meal>>('/meals/', { 
      params: { categories__slug: categorySlug } 
    });
    return response.data.results;
  },

  getMealsByDietaryTag: async (tagName: string): Promise<Meal[]> => {
    const response = await api.get<PaginatedResponse<Meal>>('/meals/', { 
      params: { dietary_tags__name: tagName } 
    });
    return response.data.results;
  },

  getFeaturedMeals: async (): Promise<Meal[]> => {
    const response = await api.get<Meal[]>('/meals/featured/');
    return response.data;
  },

  getMealBySlug: async (slug: string): Promise<MealDetail> => {
    console.log(`Looking for meal with slug: ${slug}`);
    try {
      // Get all meals
      const response = await api.get<PaginatedResponse<Meal>>('/meals/');
      const allMeals = response.data.results;
      
      // Find the exact meal with matching slug
      const matchingMeal = allMeals.find(meal => meal.slug === slug);
      
      if (!matchingMeal) {
        console.error(`No meal found with slug: ${slug}`);
        throw new Error(`Meal with slug "${slug}" not found`);
      }
      
      console.log('Found matching meal with ID:', matchingMeal.id, 'and slug:', matchingMeal.slug);
      
      // Now get the detailed version using the ID
      const detailResponse = await api.get<MealDetail>(`/meals/${matchingMeal.id}/`);
      console.log('Got meal details:', detailResponse.data);
      return detailResponse.data;
    } catch (error) {
      console.error('Error fetching meal by slug:', error);
      throw error;
    }
  },

  // Customization Categories and Options
  getCustomizationCategories: async (): Promise<CustomizationCategory[]> => {
    const response = await api.get<PaginatedResponse<CustomizationCategory>>('/customization-categories/');
    return response.data.results;
  },

  getCustomizationOptions: async (categorySlug?: string): Promise<CustomizationOption[]> => {
    const params = categorySlug ? { category__slug: categorySlug } : {};
    const response = await api.get<PaginatedResponse<CustomizationOption>>('/customization-options/', { params });
    return response.data.results;
  },

  // Meal Bases
  getMealBases: async (): Promise<MealBase[]> => {
    const response = await api.get<PaginatedResponse<MealBase>>('/meal-bases/');
    return response.data.results;
  },

  // Meal Plans
  getCurrentMealPlan: async (): Promise<MealPlan | null> => {
    try {
      const response = await api.get<MealPlan>('/meal-plans/current/');
      return response.data;
    } catch (error: any) {
      // Return null if no current meal plan is found
      if (error.response && error.response.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Custom Meals
  getCustomMealOptions: async (): Promise<{
    meal_bases: MealBase[];
    customization_categories: CustomizationCategory[];
  }> => {
    const response = await api.get('/custom-meals/options/');
    return response.data;
  },

  createCustomMeal: async (customMeal: CustomMealRequest): Promise<CustomMealResponse> => {
    const response = await api.post<CustomMealResponse>('/custom-meals/', customMeal);
    return response.data;
  },

  // Search meals
  searchMeals: async (query: string): Promise<Meal[]> => {
    const response = await api.get<PaginatedResponse<Meal>>('/meals/', { 
      params: { search: query } 
    });
    return response.data.results;
  },
};

export default mealService;

/**
 * Application configuration
 */

// Base URL for API requests
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

// Default image placeholder
export const DEFAULT_IMAGE_PLACEHOLDER = '/images/placeholder.jpg';

// Nutrition calculation settings
export const NUTRITION_SETTINGS = {
  defaultWeightUnit: 'oz',
  availableUnits: ['oz', 'g', 'lb', 'kg'],
  unitLabels: {
    oz: 'Ounces (oz)',
    g: 'Grams (g)',
    lb: 'Pounds (lb)',
    kg: 'Kilograms (kg)',
  },
};

// USDA API settings (for reference only, actual API calls are made from the backend)
export const USDA_API_SETTINGS = {
  apiUrl: 'https://api.nal.usda.gov/fdc/v1',
};

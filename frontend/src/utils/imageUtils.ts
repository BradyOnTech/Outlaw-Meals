// Utility functions for handling image URLs

// Get the base URL for the backend server from environment variables
const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';


/**
 * Converts a relative image URL from the API to a full URL
 * @param imageUrl - The relative image URL from the API
 * @returns The full image URL
 */
export const getFullImageUrl = (imageUrl: string | null): string => {
  if (!imageUrl) {
    return '/placeholder-meal.jpg';
  }

  // If the URL already starts with http:// or https://, it's already a full URL
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }

  // If the URL starts with a slash, it's a relative URL from the API
  if (imageUrl.startsWith('/')) {
    // Direct URL to the backend server
    return `${BACKEND_BASE_URL}${imageUrl}`;
  }

  // Otherwise, it's a relative URL from the frontend
  return `/${imageUrl}`;
};

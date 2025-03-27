// Utility functions for handling image URLs

// Get the base URL for the backend server from environment variables
const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';


/**
 * Converts a relative image URL from the API to a full URL
 * @param imageUrl - The relative image URL from the API
 * @returns The full image URL
 */
export const getFullImageUrl = (imageUrl: string | null): string => {
  console.log('getFullImageUrl input:', imageUrl);
  
  if (!imageUrl) {
    console.log('No image URL provided, using placeholder');
    return '/placeholder-meal.jpg';
  }

  // If the URL already starts with http:// or https://, it's already a full URL
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    console.log('URL already has http/https, returning as is');
    return imageUrl;
  }

  // If the URL starts with a slash, it's a relative URL from the API
  if (imageUrl.startsWith('/')) {
    // Direct URL to the backend server
    const fullUrl = `${BACKEND_BASE_URL}${imageUrl}`;
    console.log('Adding backend base URL to path with slash:', fullUrl);
    return fullUrl;
  }
  
  // If the URL starts with 'media/', prepend with backend URL and a slash
  if (imageUrl.startsWith('media/')) {
    const fullUrl = `${BACKEND_BASE_URL}/${imageUrl}`;
    console.log('Adding backend base URL to media path:', fullUrl);
    return fullUrl;
  }
  
  // Check for other common image paths that might be from the backend
  if (imageUrl.includes('images/') || imageUrl.includes('uploads/')) {
    const fullUrl = `${BACKEND_BASE_URL}/${imageUrl}`;
    console.log('Detected backend image path, adding backend URL:', fullUrl);
    return fullUrl;
  }

  // Otherwise, it's a relative URL from the frontend
  const relativeUrl = `/${imageUrl}`;
  console.log('Treating as relative frontend URL:', relativeUrl);
  return relativeUrl;
};

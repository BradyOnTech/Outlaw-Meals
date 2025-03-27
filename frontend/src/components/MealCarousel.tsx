import React, { useState } from 'react';
import { 
  Box, 
  IconButton, 
  useTheme, 
  useMediaQuery,
  Paper
} from '@mui/material';
import { 
  ArrowBackIos as ArrowBackIcon, 
  ArrowForwardIos as ArrowForwardIcon 
} from '@mui/icons-material';
import { Meal } from '../services/mealService';
// Import the MealCard component directly from the file
import MealCard from '../components/MealCard';

interface MealCarouselProps {
  meals: Meal[];
  onViewMeal: (slug: string) => void;
  onAddToCart: (id: number) => void;
}

const MealCarousel: React.FC<MealCarouselProps> = ({ meals, onViewMeal, onAddToCart }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  
  // Determine how many items to show per slide based on screen size
  const itemsPerSlide = isMobile ? 1 : isTablet ? 2 : 3;
  
  // Track the starting index of visible meals instead of slide number
  const [startIndex, setStartIndex] = useState(0);
  
  // Calculate the maximum start index (ensures we don't scroll past the end)
  const maxStartIndex = Math.max(0, meals.length - itemsPerSlide);
  
  const handlePrevious = () => {
    // Move back one meal at a time (not one full slide)
    setStartIndex((prev) => Math.max(0, prev - 1));
  };
  
  const handleNext = () => {
    // Move forward one meal at a time (not one full slide)
    setStartIndex((prev) => Math.min(maxStartIndex, prev + 1));
  };
  
  return (
    <Box sx={{ position: 'relative', width: '100%', mt: 2, mb: 4, overflow: 'hidden' }}>
      {/* Carousel content */}
      <Box
        sx={{
          display: 'flex',
          transition: 'transform 0.3s ease',
          transform: `translateX(calc(-${(100 / itemsPerSlide) * startIndex}% - ${startIndex * 8}px))`,
          gap: 2,
          px: 2,
          pb: 1, // Add padding at bottom to ensure dots are visible
        }}
      >
        {meals.map((meal) => (
          <Box 
            key={meal.id} 
            sx={{ 
              flexShrink: 0,
              width: `calc(${100 / itemsPerSlide}% - ${16/itemsPerSlide}px)`,
              maxWidth: '345px',
            }}
          >
            <MealCard 
              meal={meal} 
              onViewMeal={onViewMeal} 
              onAddToCart={onAddToCart} 
            />
          </Box>
        ))}
      </Box>
      
      {/* Navigation arrows - only show if there are more meals than can fit in view */}
      {meals.length > itemsPerSlide && (
        <>
          <IconButton
            onClick={handlePrevious}
            disabled={startIndex === 0}
            sx={{
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 1)',
              },
              zIndex: 2,
              ml: 1,
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <IconButton
            onClick={handleNext}
            disabled={startIndex >= maxStartIndex}
            sx={{
              position: 'absolute',
              right: 0,
              top: '50%',
              transform: 'translateY(-50%)',
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              '&:hover': {
                bgcolor: 'rgba(255, 255, 255, 1)',
              },
              zIndex: 2,
              mr: 1,
            }}
          >
            <ArrowForwardIcon />
          </IconButton>
        </>
      )}
      
      {/* Slide indicators - one per meal */}
      {meals.length > itemsPerSlide && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mt: 2,
            gap: 1,
          }}
        >
          {meals.map((_, index) => {
            // Calculate if this meal is currently visible
            const isVisible = index >= startIndex && index < startIndex + itemsPerSlide;
            return (
              <Box
                key={index}
                onClick={() => setStartIndex(index)}
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: isVisible ? 'primary.main' : 'grey.300',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s',
                }}
              />
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default MealCarousel;

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  LinearProgress,
  Tooltip,
  Divider,
  TextField,
  MenuItem,
  Button,
  CircularProgress,
  InputAdornment,
} from '@mui/material';

interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

interface FoodItem {
  id: number;
  name: string;
  weight: number;
  weightUnit: string;
  foodType: string;
  useAutoCalculation: boolean;
}

interface NutritionCalculatorProps {
  nutrition?: NutritionInfo;
  foodItems?: FoodItem[];
  onWeightChange?: (itemId: number, weight: number, unit: string) => void;
  onCalculate?: () => void;
  isLoading?: boolean;
}

const NutritionCalculator: React.FC<NutritionCalculatorProps> = ({ 
  nutrition = { calories: 0, protein: 0, carbs: 0, fat: 0 },
  foodItems = [],
  onWeightChange,
  onCalculate,
  isLoading = false
}) => {
  // Daily recommended values (approximate)
  const dailyValues = {
    calories: 2000,
    protein: 50,
    carbs: 275,
    fat: 78,
    fiber: 28,
    sugar: 50,
    sodium: 2300,
  };

  // Calculate percentages of daily values
  const getPercentage = (value: number, daily: number) => {
    return Math.min(Math.round((value / daily) * 100), 100);
  };

  // Get color based on percentage
  const getColorForPercentage = (percentage: number) => {
    if (percentage < 25) return 'success.main';
    if (percentage < 50) return 'info.main';
    if (percentage < 75) return 'warning.main';
    return 'error.main';
  };

  // Available weight units
  const weightUnits = [
    { value: 'oz', label: 'Ounces (oz)' },
    { value: 'g', label: 'Grams (g)' },
    { value: 'lb', label: 'Pounds (lb)' },
    { value: 'kg', label: 'Kilograms (kg)' },
  ];

  // Handle weight change for a food item
  const handleWeightChange = (itemId: number, value: string, unit?: string) => {
    if (onWeightChange) {
      const weight = parseFloat(value) || 0;
      onWeightChange(itemId, weight, unit || 'oz');
    }
  };

  // Handle unit change for a food item
  const handleUnitChange = (itemId: number, weight: number, unit: string) => {
    if (onWeightChange) {
      onWeightChange(itemId, weight, unit);
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Nutrition Calculator
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        Enter the weight of each ingredient to calculate nutritional values
      </Typography>

      {/* Weight Input Section */}
      {foodItems.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Ingredient Weights
          </Typography>
          <Grid container spacing={2}>
            {foodItems.map((item) => (
              <Grid item xs={12} sm={6} key={item.id}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TextField
                    label={item.name}
                    type="number"
                    value={item.weight || ''}
                    onChange={(e) => handleWeightChange(item.id, e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <TextField
                            select
                            value={item.weightUnit || 'oz'}
                            onChange={(e) => handleUnitChange(item.id, item.weight, e.target.value)}
                            variant="standard"
                            sx={{ width: '70px' }}
                          >
                            {weightUnits.map((unit) => (
                              <MenuItem key={unit.value} value={unit.value}>
                                {unit.value}
                              </MenuItem>
                            ))}
                          </TextField>
                        </InputAdornment>
                      ),
                    }}
                    size="small"
                    fullWidth
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              variant="contained" 
              color="primary" 
              onClick={onCalculate}
              disabled={isLoading}
              startIcon={isLoading ? <CircularProgress size={20} /> : null}
            >
              {isLoading ? 'Calculating...' : 'Calculate Nutrition'}
            </Button>
          </Box>
          <Divider sx={{ my: 3 }} />
        </Box>
      )}

      <Typography variant="subtitle2" gutterBottom>
        Nutrition Information
      </Typography>

      <Grid container spacing={2}>
        {/* Calories */}
        <Grid item xs={12}>
          <Box sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2">Calories</Typography>
              <Typography variant="body2" fontWeight="bold">
                {nutrition.calories} kcal
              </Typography>
            </Box>
            <Tooltip title={`${getPercentage(nutrition.calories, dailyValues.calories)}% of daily value`}>
              <LinearProgress
                variant="determinate"
                value={getPercentage(nutrition.calories, dailyValues.calories)}
                color="primary"
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Tooltip>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Divider />
        </Grid>

        {/* Macronutrients */}
        <Grid item xs={4}>
          <Box>
            <Typography variant="body2" align="center">Protein</Typography>
            <Typography variant="h6" align="center" color={getColorForPercentage(getPercentage(nutrition.protein, dailyValues.protein))}>
              {nutrition.protein}g
            </Typography>
            <Tooltip title={`${getPercentage(nutrition.protein, dailyValues.protein)}% of daily value`}>
              <LinearProgress
                variant="determinate"
                value={getPercentage(nutrition.protein, dailyValues.protein)}
                sx={{ 
                  height: 4, 
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: getColorForPercentage(getPercentage(nutrition.protein, dailyValues.protein)),
                  }
                }}
              />
            </Tooltip>
          </Box>
        </Grid>

        <Grid item xs={4}>
          <Box>
            <Typography variant="body2" align="center">Carbs</Typography>
            <Typography variant="h6" align="center" color={getColorForPercentage(getPercentage(nutrition.carbs, dailyValues.carbs))}>
              {nutrition.carbs}g
            </Typography>
            <Tooltip title={`${getPercentage(nutrition.carbs, dailyValues.carbs)}% of daily value`}>
              <LinearProgress
                variant="determinate"
                value={getPercentage(nutrition.carbs, dailyValues.carbs)}
                sx={{ 
                  height: 4, 
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: getColorForPercentage(getPercentage(nutrition.carbs, dailyValues.carbs)),
                  }
                }}
              />
            </Tooltip>
          </Box>
        </Grid>

        <Grid item xs={4}>
          <Box>
            <Typography variant="body2" align="center">Fat</Typography>
            <Typography variant="h6" align="center" color={getColorForPercentage(getPercentage(nutrition.fat, dailyValues.fat))}>
              {nutrition.fat}g
            </Typography>
            <Tooltip title={`${getPercentage(nutrition.fat, dailyValues.fat)}% of daily value`}>
              <LinearProgress
                variant="determinate"
                value={getPercentage(nutrition.fat, dailyValues.fat)}
                sx={{ 
                  height: 4, 
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: getColorForPercentage(getPercentage(nutrition.fat, dailyValues.fat)),
                  }
                }}
              />
            </Tooltip>
          </Box>
        </Grid>

        <Grid item xs={12}>
          <Divider />
        </Grid>

        {/* Additional nutrients */}
        <Grid item xs={12}>
          <Grid container spacing={2}>
            {nutrition.fiber !== undefined && (
              <Grid item xs={4}>
                <Typography variant="body2">Fiber</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {nutrition.fiber}g
                </Typography>
              </Grid>
            )}
            
            {nutrition.sugar !== undefined && (
              <Grid item xs={4}>
                <Typography variant="body2">Sugar</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {nutrition.sugar}g
                </Typography>
              </Grid>
            )}
            
            {nutrition.sodium !== undefined && (
              <Grid item xs={4}>
                <Typography variant="body2">Sodium</Typography>
                <Typography variant="body2" fontWeight="medium">
                  {nutrition.sodium}mg
                </Typography>
              </Grid>
            )}
          </Grid>
        </Grid>
      </Grid>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
        * Percent Daily Values are based on a 2,000 calorie diet.
      </Typography>
    </Paper>
  );
};

export default NutritionCalculator;

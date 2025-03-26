import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Button,
  Divider,
  Paper,
  Chip,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Skeleton,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import mealService, {
  MealBase,
  CustomizationCategory,
  CustomizationOption,
  CustomMealRequest,
  CustomMealResponse,
} from '../../services/mealService';

const CustomMealBuilder: React.FC = () => {
  // State for meal bases and customization options
  const [mealBases, setMealBases] = useState<MealBase[]>([]);
  const [customizationCategories, setCustomizationCategories] = useState<CustomizationCategory[]>([]);
  
  // State for the selected options
  const [selectedBase, setSelectedBase] = useState<number | ''>('');
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number | number[]>>({});
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  
  // State for the custom meal preview
  const [customMeal, setCustomMeal] = useState<CustomMealResponse | null>(null);
  
  // Loading and error states
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);

  // Fetch meal bases and customization options on component mount
  useEffect(() => {
    const fetchCustomMealOptions = async () => {
      try {
        setLoading(true);
        const data = await mealService.getCustomMealOptions();
        setMealBases(data.meal_bases);
        setCustomizationCategories(data.customization_categories);
        setError(null);
      } catch (err) {
        console.error('Error fetching custom meal options:', err);
        setError('Failed to load custom meal options. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomMealOptions();
  }, []);

  // Handle meal base selection
  const handleBaseChange = (event: SelectChangeEvent<number>) => {
    setSelectedBase(event.target.value as number);
    
    // Reset selected options when base changes
    setSelectedOptions({});
    setCustomMeal(null);
  };

  // Handle customization option selection for single-select options
  const handleOptionChange = (categorySlug: string, optionId: number) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [categorySlug]: optionId,
    }));
    setCustomMeal(null);
  };

  // Handle customization option selection for multi-select options
  const handleMultiOptionChange = (categorySlug: string, optionId: number, checked: boolean) => {
    setSelectedOptions((prev) => {
      const currentOptions = (prev[categorySlug] as number[]) || [];
      
      if (checked) {
        return {
          ...prev,
          [categorySlug]: [...currentOptions, optionId],
        };
      } else {
        return {
          ...prev,
          [categorySlug]: currentOptions.filter((id) => id !== optionId),
        };
      }
    });
    setCustomMeal(null);
  };

  // Handle special instructions change
  const handleSpecialInstructionsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSpecialInstructions(event.target.value);
  };

  // Handle quantity change
  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  // Generate preview of the custom meal
  const handlePreviewMeal = async () => {
    if (!selectedBase) {
      setError('Please select a meal base');
      return;
    }

    try {
      setPreviewLoading(true);
      
      // Prepare the request data
      const customMealRequest: CustomMealRequest = {
        meal_base: selectedBase as number,
        quantity,
        special_instructions: specialInstructions,
      };
      
      // Add selected options to the request
      Object.entries(selectedOptions).forEach(([categorySlug, optionId]) => {
        const category = customizationCategories.find((cat) => cat.slug === categorySlug);
        
        if (category) {
          if (Array.isArray(optionId)) {
            // Handle multi-select options (e.g., toppings, sides)
            if (categorySlug === 'toppings') {
              customMealRequest.toppings = optionId;
            } else if (categorySlug === 'sides') {
              customMealRequest.sides = optionId;
            }
          } else {
            // Handle single-select options
            if (categorySlug === 'protein') {
              customMealRequest.protein = optionId;
            } else if (categorySlug === 'base') {
              customMealRequest.base = optionId;
            } else if (categorySlug === 'sauce') {
              customMealRequest.sauce = optionId;
            }
          }
        }
      });
      
      const response = await mealService.createCustomMeal(customMealRequest);
      setCustomMeal(response);
      setError(null);
    } catch (err) {
      console.error('Error creating custom meal preview:', err);
      setError('Failed to create custom meal preview. Please try again.');
    } finally {
      setPreviewLoading(false);
    }
  };

  // Handle adding the custom meal to cart
  const handleAddToCart = () => {
    // This will be implemented when we add cart functionality
    console.log('Adding custom meal to cart:', customMeal);
    // TODO: Implement cart functionality
  };

  // Loading state
  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Build Your Custom Meal
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Skeleton variant="rectangular" height={60} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={100} />
          </Grid>
          <Grid item xs={12} md={4}>
            <Skeleton variant="rectangular" height={400} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  // Error state
  if (error && !customMeal) {
    return (
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Build Your Custom Meal
        </Typography>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="contained" color="primary" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Build Your Custom Meal
      </Typography>
      
      <Grid container spacing={3}>
        {/* Custom Meal Builder Form */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            {/* Meal Base Selection */}
            <Typography variant="h6" gutterBottom>
              1. Choose Your Meal Base
            </Typography>
            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel id="meal-base-label">Meal Base</InputLabel>
              <Select
                labelId="meal-base-label"
                id="meal-base"
                value={selectedBase}
                label="Meal Base"
                onChange={handleBaseChange}
              >
                {mealBases.map((base) => (
                  <MenuItem key={base.id} value={base.id}>
                    {base.name} - ${base.base_price.toFixed(2)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Only show customization options if a base is selected */}
            {selectedBase && (
              <>
                <Divider sx={{ my: 2 }} />
                
                {/* Customization Options */}
                <Typography variant="h6" gutterBottom>
                  2. Customize Your Meal
                </Typography>
                
                {customizationCategories.map((category) => (
                  <Box key={category.id} sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      {category.name}
                    </Typography>
                    
                    {category.slug === 'toppings' || category.slug === 'sides' ? (
                      // Multi-select options (checkboxes)
                      <FormGroup>
                        <Grid container spacing={2}>
                          {category.options.map((option) => (
                            <Grid item xs={12} sm={6} key={option.id}>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={
                                      Array.isArray(selectedOptions[category.slug]) &&
                                      (selectedOptions[category.slug] as number[]).includes(option.id)
                                    }
                                    onChange={(e) =>
                                      handleMultiOptionChange(category.slug, option.id, e.target.checked)
                                    }
                                  />
                                }
                                label={
                                  <Box>
                                    {option.name}
                                    {option.price_adjustment > 0 && (
                                      <Chip
                                        label={`+$${option.price_adjustment.toFixed(2)}`}
                                        size="small"
                                        color="primary"
                                        sx={{ ml: 1 }}
                                      />
                                    )}
                                  </Box>
                                }
                              />
                            </Grid>
                          ))}
                        </Grid>
                      </FormGroup>
                    ) : (
                      // Single-select options (radio-like behavior with Select)
                      <FormControl fullWidth>
                        <InputLabel id={`${category.slug}-label`}>{category.name}</InputLabel>
                        <Select
                          labelId={`${category.slug}-label`}
                          id={category.slug}
                          value={selectedOptions[category.slug] || ''}
                          label={category.name}
                          onChange={(e) => handleOptionChange(category.slug, e.target.value as number)}
                        >
                          <MenuItem value="">
                            <em>None</em>
                          </MenuItem>
                          {category.options.map((option) => (
                            <MenuItem key={option.id} value={option.id}>
                              {option.name}
                              {option.price_adjustment > 0 && ` (+$${option.price_adjustment.toFixed(2)})`}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    )}
                  </Box>
                ))}

                <Divider sx={{ my: 2 }} />
                
                {/* Special Instructions */}
                <Typography variant="h6" gutterBottom>
                  3. Special Instructions (Optional)
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Special Instructions"
                  placeholder="Any special requests or dietary concerns?"
                  value={specialInstructions}
                  onChange={handleSpecialInstructionsChange}
                  sx={{ mb: 3 }}
                />
                
                {/* Quantity */}
                <Typography variant="h6" gutterBottom>
                  4. Quantity
                </Typography>
                <TextField
                  type="number"
                  label="Quantity"
                  value={quantity}
                  onChange={handleQuantityChange}
                  InputProps={{ inputProps: { min: 1 } }}
                  sx={{ width: '100px', mb: 3 }}
                />
                
                {/* Preview Button */}
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handlePreviewMeal}
                    disabled={previewLoading}
                    fullWidth
                  >
                    {previewLoading ? 'Calculating...' : 'Preview Your Custom Meal'}
                  </Button>
                </Box>
              </>
            )}
          </Paper>
        </Grid>
        
        {/* Custom Meal Preview */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Your Custom Meal
            </Typography>
            
            {!selectedBase ? (
              <Typography variant="body2" color="text.secondary">
                Please select a meal base to start building your custom meal.
              </Typography>
            ) : !customMeal ? (
              <Typography variant="body2" color="text.secondary">
                Customize your meal and click "Preview" to see your creation here.
              </Typography>
            ) : (
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  {customMeal.meal_base_obj.name}
                </Typography>
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ my: 2 }}>
                  {customMeal.protein_obj && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Protein:</strong> {customMeal.protein_obj.name}
                      {customMeal.protein_obj.price_adjustment > 0 && 
                        ` (+$${customMeal.protein_obj.price_adjustment.toFixed(2)})`}
                    </Typography>
                  )}
                  
                  {customMeal.base_obj && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Base:</strong> {customMeal.base_obj.name}
                      {customMeal.base_obj.price_adjustment > 0 && 
                        ` (+$${customMeal.base_obj.price_adjustment.toFixed(2)})`}
                    </Typography>
                  )}
                  
                  {customMeal.toppings_obj && customMeal.toppings_obj.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        Toppings:
                      </Typography>
                      <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                        {customMeal.toppings_obj.map((topping) => (
                          <li key={topping.id}>
                            <Typography variant="body2">
                              {topping.name}
                              {topping.price_adjustment > 0 && 
                                ` (+$${topping.price_adjustment.toFixed(2)})`}
                            </Typography>
                          </li>
                        ))}
                      </ul>
                    </Box>
                  )}
                  
                  {customMeal.sauce_obj && (
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      <strong>Sauce:</strong> {customMeal.sauce_obj.name}
                      {customMeal.sauce_obj.price_adjustment > 0 && 
                        ` (+$${customMeal.sauce_obj.price_adjustment.toFixed(2)})`}
                    </Typography>
                  )}
                  
                  {customMeal.sides_obj && customMeal.sides_obj.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        Sides:
                      </Typography>
                      <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                        {customMeal.sides_obj.map((side) => (
                          <li key={side.id}>
                            <Typography variant="body2">
                              {side.name}
                              {side.price_adjustment > 0 && 
                                ` (+$${side.price_adjustment.toFixed(2)})`}
                            </Typography>
                          </li>
                        ))}
                      </ul>
                    </Box>
                  )}
                  
                  {specialInstructions && (
                    <Box sx={{ mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        Special Instructions:
                      </Typography>
                      <Typography variant="body2">{specialInstructions}</Typography>
                    </Box>
                  )}
                </Box>
                
                <Divider sx={{ my: 1 }} />
                
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" sx={{ mb: 1 }}>
                    Price per item: ${customMeal.total_price.toFixed(2)}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                    Total: ${(customMeal.total_price * quantity).toFixed(2)}
                  </Typography>
                  
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleAddToCart}
                    fullWidth
                  >
                    Add to Cart
                  </Button>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CustomMealBuilder;

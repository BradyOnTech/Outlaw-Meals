import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Divider,
  Breadcrumbs,
  Link,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  ArrowForward as NextIcon,
  Check as CheckIcon,
} from '@mui/icons-material';

// Custom components
import MealBaseSelector, { MealBase } from '../components/customize/MealBaseSelector';
import ProteinSelector, { ProteinOption } from '../components/customize/ProteinSelector';
import SidesSelector, { SideOption } from '../components/customize/SidesSelector';
import ToppingsSelector, { ToppingOption } from '../components/customize/ToppingsSelector';
import NutritionCalculator from '../components/customize/NutritionCalculator';
import PriceSummary from '../components/customize/PriceSummary';
import { useCart } from '../contexts/CartContext';
import { MealOption, NutritionInfo } from '../types';

// Import the mealService for API calls
import mealService, { 
  MealBase as ApiMealBase, 
  CustomizationOption as ApiCustomizationOption,
  CustomizationCategory
} from '../services/mealService';
import { getFullImageUrl } from '../utils/imageUtils';

// Step labels for the stepper
const steps = ['Choose Base', 'Select Protein', 'Add Sides', 'Add Toppings', 'Review'];

// Mapping function to convert API CustomizationOption to component-specific types
const mapToProteinOption = (option: ApiCustomizationOption): ProteinOption => ({
  id: option.id,
  name: option.name,
  description: option.description,
  image: option.image ? getFullImageUrl(option.image) : '/placeholder-protein.jpg',
  price: Number(option.price_adjustment),
  calories: option.calories,
  protein: option.protein,
});

const mapToSideOption = (option: ApiCustomizationOption): SideOption => ({
  id: option.id,
  name: option.name,
  description: option.description,
  image: option.image ? getFullImageUrl(option.image) : '/placeholder-side.jpg',
  price: Number(option.price_adjustment),
  calories: option.calories,
  carbs: option.carbs,
});

const mapToToppingOption = (option: ApiCustomizationOption): ToppingOption => ({
  id: option.id,
  name: option.name,
  description: option.description,
  image: option.image ? getFullImageUrl(option.image) : '/placeholder-topping.jpg',
  price: Number(option.price_adjustment),
  calories: option.calories,
  category: option.name.toLowerCase().includes('sauce') ? 'sauces' : 'vegetables',
});

// Map API MealBase to component MealBase
const mapToMealBase = (base: ApiMealBase): MealBase => ({
  id: base.id,
  name: base.name,
  description: base.description,
  image: base.image ? getFullImageUrl(base.image) : '/placeholder-meal.jpg',
  basePrice: Number(base.base_price),
});
const CustomizeMealPage = () => {
  const { baseId } = useParams<{ baseId: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  
  // State for the customization process
  const [activeStep, setActiveStep] = useState(0);
  const [selectedBase, setSelectedBase] = useState<MealBase | null>(null);
  const [selectedProteinIds, setSelectedProteinIds] = useState<number[]>([]);
  const [selectedSideIds, setSelectedSideIds] = useState<number[]>([]);
  const [selectedToppingIds, setSelectedToppingIds] = useState<number[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);

  // State for API data
  const [mealBases, setMealBases] = useState<MealBase[]>([]);
  const [proteinOptions, setProteinOptions] = useState<ProteinOption[]>([]);
  const [sideOptions, setSideOptions] = useState<SideOption[]>([]);
  const [toppingOptions, setToppingOptions] = useState<ToppingOption[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Fetch meal bases and customization options from the API
  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingData(true);
      setDataError(null);
      
      try {
        // Fetch meal bases
        const basesResponse = await mealService.getMealBases();
        const mappedBases = basesResponse
          .filter(base => base.is_active) // Only include active meal bases
          .map(mapToMealBase);
        setMealBases(mappedBases);
        
        // Fetch protein options
        const proteinResponse = await mealService.getCustomizationOptions('protein');
        const mappedProteins = proteinResponse
          .filter(option => option.is_active) // Only include active protein options
          .map(mapToProteinOption);
        setProteinOptions(mappedProteins);
        
        // Fetch side options (base and sides categories)
        const baseOptionsResponse = await mealService.getCustomizationOptions('base');
        const sidesOptionsResponse = await mealService.getCustomizationOptions('sides');
        const mappedSides = [
          ...baseOptionsResponse.filter(option => option.is_active).map(mapToSideOption),
          ...sidesOptionsResponse.filter(option => option.is_active).map(mapToSideOption)
        ];
        setSideOptions(mappedSides);
        
        // Fetch topping options (toppings and sauce categories)
        const toppingsResponse = await mealService.getCustomizationOptions('toppings');
        const sauceResponse = await mealService.getCustomizationOptions('sauce');
        const mappedToppings = [
          ...toppingsResponse.filter(option => option.is_active).map(mapToToppingOption),
          ...sauceResponse.filter(option => option.is_active).map(mapToToppingOption)
        ];
        setToppingOptions(mappedToppings);
      } catch (err) {
        console.error('Error fetching customization data:', err);
        setDataError('Failed to load customization options. Please try again later.');
      } finally {
        setIsLoadingData(false);
      }
    };
    
    fetchData();
  }, []);

  // Initialize with the base ID from URL if provided
  useEffect(() => {
    if (baseId && mealBases.length > 0) {
      const base = mealBases.find(b => b.id === parseInt(baseId));
      if (base) {
        setSelectedBase(base);
        setActiveStep(1); // Move to protein selection
      }
    }
  }, [baseId, mealBases]);

  // Selected items for calculations
  const selectedProteins = useMemo(() => {
    return proteinOptions.filter(p => selectedProteinIds.includes(p.id));
  }, [selectedProteinIds, proteinOptions]);

  const selectedSides = useMemo(() => {
    return sideOptions.filter(s => selectedSideIds.includes(s.id));
  }, [selectedSideIds, sideOptions]);

  const selectedToppings = useMemo(() => {
    return toppingOptions.filter(t => selectedToppingIds.includes(t.id));
  }, [selectedToppingIds, toppingOptions]);

  // Calculate nutrition information
  const nutritionInfo = useMemo(() => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;

    // Base nutrition (estimated)
    calories += 200;
    protein += 5;
    carbs += 30;
    fat += 5;

    // Add protein nutrition
    selectedProteins.forEach(p => {
      calories += p.calories;
      protein += p.protein;
      // Estimated values
      fat += p.calories * 0.3 / 9; // Assuming 30% of calories from fat
    });

    // Add sides nutrition
    selectedSides.forEach(s => {
      calories += s.calories;
      carbs += s.carbs;
      // Estimated values
      protein += s.calories * 0.1 / 4; // Assuming 10% of calories from protein
      fat += s.calories * 0.15 / 9; // Assuming 15% of calories from fat
    });

    // Add toppings nutrition
    selectedToppings.forEach(t => {
      calories += t.calories;
      // Estimated values based on category
      if (t.category === 'vegetables') {
        carbs += t.calories * 0.8 / 4; // Mostly carbs
        protein += t.calories * 0.1 / 4;
        fat += t.calories * 0.1 / 9;
      } else if (t.category === 'sauces') {
        carbs += t.calories * 0.4 / 4;
        fat += t.calories * 0.6 / 9; // Higher fat
      } else if (t.category === 'extras') {
        if (t.name.toLowerCase().includes('cheese') || t.name.toLowerCase().includes('bacon')) {
          fat += t.calories * 0.7 / 9; // High fat
          protein += t.calories * 0.3 / 4;
        } else if (t.name.toLowerCase().includes('avocado')) {
          fat += t.calories * 0.8 / 9; // Mostly healthy fats
        }
      }
    });

    return {
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(carbs),
      fat: Math.round(fat),
    };
  }, [selectedProteins, selectedSides, selectedToppings]);

  // Calculate price
  const priceInfo = useMemo(() => {
    const baseItem = {
      name: selectedBase?.name || 'Custom Meal',
      price: selectedBase?.basePrice || 0,
    };

    const additionalItems = [
      ...selectedProteins.map(p => ({
        name: p.name,
        price: p.price,
      })),
      ...selectedSides.map(s => ({
        name: s.name,
        price: s.price,
      })),
      ...selectedToppings.map(t => ({
        name: t.name,
        price: t.price,
      })),
    ];

    return {
      baseItem,
      additionalItems,
    };
  }, [selectedBase, selectedProteins, selectedSides, selectedToppings]);

  // Handle base selection
  const handleSelectBase = (base: MealBase) => {
    setSelectedBase(base);
    handleNext();
  };

  // Handle protein selection
  const handleSelectProtein = (protein: ProteinOption, isSelected: boolean) => {
    if (isSelected) {
      setSelectedProteinIds([protein.id]);
    } else {
      setSelectedProteinIds([]);
    }
  };

  // Handle side selection
  const handleSelectSide = (side: SideOption, isSelected: boolean) => {
    if (isSelected) {
      setSelectedSideIds(prev => [...prev, side.id]);
    } else {
      setSelectedSideIds(prev => prev.filter(id => id !== side.id));
    }
  };

  // Handle topping selection
  const handleSelectTopping = (topping: ToppingOption, isSelected: boolean) => {
    if (isSelected) {
      setSelectedToppingIds(prev => [...prev, topping.id]);
    } else {
      setSelectedToppingIds(prev => prev.filter(id => id !== topping.id));
    }
  };

  // Navigation handlers
  const handleNext = () => {
    const nextStep = activeStep + 1;
    setActiveStep(nextStep);
    
    // Scroll to top when reaching the Review step
    if (nextStep === 4) { // Review step
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  // Check if can proceed to next step
  const canProceed = () => {
    switch (activeStep) {
      case 0:
        return !!selectedBase;
      case 1:
        return selectedProteinIds.length > 0;
      case 2:
        return selectedSideIds.length > 0;
      case 3:
        return true; // Toppings are optional
      default:
        return true;
    }
  };

  // Add to cart handler
  const handleAddToCart = () => {
    if (!selectedBase) return;
    
    setLoading(true);
    
    try {
      // Build the custom meal name
      const proteinNames = selectedProteins.map(p => p.name).join(' & ');
      const mealName = `Custom ${selectedBase.name} with ${proteinNames}`;
      
      // Calculate total price
      const totalPrice = 
        (selectedBase.basePrice || 0) + 
        selectedProteins.reduce((sum, p) => sum + p.price, 0) +
        selectedSides.reduce((sum, s) => sum + s.price, 0) +
        selectedToppings.reduce((sum, t) => sum + t.price, 0);
      
      // Convert to the expected MealOption format
      const baseOption: MealOption = {
        id: selectedBase.id,
        name: selectedBase.name,
        description: selectedBase.description,
        price: selectedBase.basePrice,
        image: selectedBase.image
      };
      
      // Get the primary protein
      const proteinOption: MealOption | undefined = selectedProteins.length > 0 ? {
        id: selectedProteins[0].id,
        name: selectedProteins[0].name,
        description: selectedProteins[0].description,
        price: selectedProteins[0].price,
        image: selectedProteins[0].image,
        nutrition: {
          calories: selectedProteins[0].calories,
          protein: selectedProteins[0].protein,
          carbs: 0, // Estimated
          fat: 0    // Estimated
        }
      } : undefined;
      
      // Convert sides to MealOption format
      const sidesOptions: MealOption[] = selectedSides.map(side => ({
        id: side.id,
        name: side.name,
        description: side.description,
        price: side.price,
        image: side.image,
        nutrition: {
          calories: side.calories,
          protein: 0, // Estimated
          carbs: side.carbs,
          fat: 0      // Estimated
        }
      }));
      
      // Convert toppings to MealOption format
      const toppingsOptions: MealOption[] = selectedToppings.map(topping => ({
        id: topping.id,
        name: topping.name,
        price: topping.price,
        image: topping.image,
        nutrition: {
          calories: topping.calories,
          protein: 0, // Estimated
          carbs: 0,   // Estimated
          fat: 0      // Estimated
        }
      }));
      
      // Create customizations object that matches the CartItem type
      const customizations = {
        base: baseOption,
        protein: proteinOption,
        sides: sidesOptions,
        toppings: toppingsOptions
      };
      
      // Add to cart
      addItem({
        name: mealName,
        price: totalPrice,
        quantity: quantity,
        image: selectedBase.image,
        customizations,
      });
      
      setAddedToCart(true);
      
      // Navigate to cart after a delay
      setTimeout(() => {
        navigate('/cart');
      }, 1500);
    } catch (err) {
      setError('Failed to add item to cart. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Render the current step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <MealBaseSelector
            bases={mealBases}
            selectedBaseId={selectedBase?.id || null}
            onSelectBase={handleSelectBase}
          />
        );
      case 1:
        return (
          <ProteinSelector
            proteins={proteinOptions}
            selectedProteinIds={selectedProteinIds}
            onSelectProtein={handleSelectProtein}
            maxSelections={1}
          />
        );
      case 2:
        return (
          <SidesSelector
            sides={sideOptions}
            selectedSideIds={selectedSideIds}
            onSelectSide={handleSelectSide}
            maxSelections={2}
          />
        );
      case 3:
        return (
          <ToppingsSelector
            toppings={toppingOptions}
            selectedToppingIds={selectedToppingIds}
            onSelectTopping={handleSelectTopping}
          />
        );
      case 4:
        return (
          <Grid container spacing={4}>
            <Grid item xs={12} md={7}>
              <Typography variant="h5" component="h2" gutterBottom>
                Review Your Custom Meal
              </Typography>
              
              <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                <Typography variant="h6" gutterBottom>
                  {selectedBase?.name}
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="subtitle1" gutterBottom>
                  Protein:
                </Typography>
                <Typography variant="body1" paragraph>
                  {selectedProteins.map(p => p.name).join(', ') || 'None selected'}
                </Typography>
                
                <Typography variant="subtitle1" gutterBottom>
                  Sides:
                </Typography>
                <Typography variant="body1" paragraph>
                  {selectedSides.map(s => s.name).join(', ') || 'None selected'}
                </Typography>
                
                <Typography variant="subtitle1" gutterBottom>
                  Toppings:
                </Typography>
                <Typography variant="body1">
                  {selectedToppings.map(t => t.name).join(', ') || 'None selected'}
                </Typography>
              </Paper>
              
              <NutritionCalculator nutrition={nutritionInfo} />
            </Grid>
            
            <Grid item xs={12} md={5}>
              <PriceSummary
                baseItem={priceInfo.baseItem}
                additionalItems={priceInfo.additionalItems}
                quantity={quantity}
                onQuantityChange={setQuantity}
                onAddToCart={handleAddToCart}
                isLoading={loading}
              />
            </Grid>
          </Grid>
        );
      default:
        return 'Unknown step';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Link component={RouterLink} to="/meals" color="inherit">
          Meals
        </Link>
        <Typography color="text.primary">Customize Meal</Typography>
      </Breadcrumbs>

      {/* Page title */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
          Build Your Custom Meal
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Create your perfect meal by selecting your favorite ingredients
        </Typography>
      </Box>

      {/* Loading indicator */}
      {isLoadingData && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 8 }}>
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>
            Loading customization options...
          </Typography>
        </Box>
      )}

      {/* Data error message */}
      {dataError && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {dataError}
        </Alert>
      )}

      {/* Error message */}
      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {/* Added to cart message */}
      {addedToCart && (
        <Alert severity="success" sx={{ mb: 4 }}>
          Your custom meal has been added to the cart! Redirecting to cart...
        </Alert>
      )}

      {!isLoadingData && !dataError && (
        <>
          {/* Stepper */}
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step content */}
          <Box sx={{ mt: 4, mb: 6 }}>
            {getStepContent(activeStep)}
          </Box>

          {/* Navigation buttons */}
          {activeStep !== 4 && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                color="inherit"
                disabled={activeStep === 0}
                onClick={handleBack}
                startIcon={<BackIcon />}
              >
                Back
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleNext}
                endIcon={<NextIcon />}
                disabled={!canProceed()}
              >
                {activeStep === 3 ? 'Review' : 'Next'}
              </Button>
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default CustomizeMealPage;

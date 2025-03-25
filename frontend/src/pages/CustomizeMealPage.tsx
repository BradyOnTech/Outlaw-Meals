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

// Sample data - would come from API in real app
const mealBases: MealBase[] = [
  {
    id: 1,
    name: 'Burrito Bowl',
    description: 'A hearty bowl with your choice of protein, rice, and toppings',
    image: 'https://source.unsplash.com/random/600x400/?burrito,bowl',
    basePrice: 9.99,
  },
  {
    id: 2,
    name: 'Protein Plate',
    description: 'Your choice of protein with two sides',
    image: 'https://source.unsplash.com/random/600x400/?protein,plate',
    basePrice: 10.99,
  },
  {
    id: 3,
    name: 'Pasta Bowl',
    description: 'Choose your pasta, sauce, protein, and vegetables',
    image: 'https://source.unsplash.com/random/600x400/?pasta',
    basePrice: 11.99,
  },
  {
    id: 4,
    name: 'Tacos (3)',
    description: 'Three tacos with your choice of protein and toppings',
    image: 'https://source.unsplash.com/random/600x400/?tacos',
    basePrice: 10.99,
  },
];

const proteinOptions: ProteinOption[] = [
  {
    id: 1,
    name: 'Grilled Chicken',
    description: 'Seasoned and grilled chicken breast',
    image: 'https://source.unsplash.com/random/600x400/?grilled,chicken',
    price: 0,
    calories: 180,
    protein: 28,
  },
  {
    id: 2,
    name: 'Grass-Fed Steak',
    description: 'Premium grass-fed steak',
    image: 'https://source.unsplash.com/random/600x400/?steak',
    price: 2.99,
    calories: 210,
    protein: 26,
  },
  {
    id: 3,
    name: 'Grilled Shrimp',
    description: 'Seasoned and grilled jumbo shrimp',
    image: 'https://source.unsplash.com/random/600x400/?shrimp',
    price: 1.99,
    calories: 120,
    protein: 24,
    allergens: ['Shellfish'],
  },
  {
    id: 4,
    name: 'Organic Tofu',
    description: 'Seasoned and grilled organic tofu',
    image: 'https://source.unsplash.com/random/600x400/?tofu',
    price: 0,
    calories: 140,
    protein: 14,
  },
];

const sideOptions: SideOption[] = [
  {
    id: 1,
    name: 'Brown Rice',
    description: 'Whole grain brown rice',
    image: 'https://source.unsplash.com/random/600x400/?brown,rice',
    price: 0,
    calories: 150,
    carbs: 32,
    tags: ['Whole Grain'],
  },
  {
    id: 2,
    name: 'Cilantro Lime Rice',
    description: 'White rice with cilantro and lime',
    image: 'https://source.unsplash.com/random/600x400/?white,rice',
    price: 0,
    calories: 170,
    carbs: 36,
  },
  {
    id: 3,
    name: 'Quinoa',
    description: 'Protein-rich ancient grain',
    image: 'https://source.unsplash.com/random/600x400/?quinoa',
    price: 0.99,
    calories: 120,
    carbs: 21,
    tags: ['High Protein'],
  },
  {
    id: 4,
    name: 'Black Beans',
    description: 'Seasoned black beans',
    image: 'https://source.unsplash.com/random/600x400/?black,beans',
    price: 0,
    calories: 120,
    carbs: 22,
    tags: ['High Fiber'],
  },
  {
    id: 5,
    name: 'Roasted Vegetables',
    description: 'Seasonal roasted vegetables',
    image: 'https://source.unsplash.com/random/600x400/?roasted,vegetables',
    price: 0,
    calories: 80,
    carbs: 12,
    tags: ['Low Carb'],
  },
  {
    id: 6,
    name: 'Sweet Potato',
    description: 'Roasted sweet potato',
    image: 'https://source.unsplash.com/random/600x400/?sweet,potato',
    price: 0,
    calories: 160,
    carbs: 37,
  },
];

const toppingOptions: ToppingOption[] = [
  // Vegetables
  {
    id: 1,
    name: 'Bell Peppers',
    image: 'https://source.unsplash.com/random/600x400/?bell,peppers',
    price: 0,
    calories: 15,
    category: 'vegetables',
  },
  {
    id: 2,
    name: 'Onions',
    image: 'https://source.unsplash.com/random/600x400/?onions',
    price: 0,
    calories: 10,
    category: 'vegetables',
  },
  {
    id: 3,
    name: 'Tomatoes',
    image: 'https://source.unsplash.com/random/600x400/?tomatoes',
    price: 0,
    calories: 8,
    category: 'vegetables',
  },
  {
    id: 4,
    name: 'Spinach',
    image: 'https://source.unsplash.com/random/600x400/?spinach',
    price: 0,
    calories: 5,
    category: 'vegetables',
  },
  
  // Sauces
  {
    id: 5,
    name: 'Salsa',
    image: 'https://source.unsplash.com/random/600x400/?salsa',
    price: 0,
    calories: 15,
    category: 'sauces',
  },
  {
    id: 6,
    name: 'Guacamole',
    image: 'https://source.unsplash.com/random/600x400/?guacamole',
    price: 1.49,
    calories: 45,
    category: 'sauces',
  },
  {
    id: 7,
    name: 'Chipotle Mayo',
    image: 'https://source.unsplash.com/random/600x400/?mayo',
    price: 0,
    calories: 60,
    category: 'sauces',
  },
  {
    id: 8,
    name: 'Teriyaki Sauce',
    image: 'https://source.unsplash.com/random/600x400/?teriyaki',
    price: 0,
    calories: 40,
    category: 'sauces',
  },
  
  // Extras
  {
    id: 9,
    name: 'Cheese',
    image: 'https://source.unsplash.com/random/600x400/?cheese',
    price: 0.99,
    calories: 110,
    category: 'extras',
  },
  {
    id: 10,
    name: 'Avocado',
    image: 'https://source.unsplash.com/random/600x400/?avocado',
    price: 1.99,
    calories: 80,
    category: 'extras',
  },
  {
    id: 11,
    name: 'Bacon',
    image: 'https://source.unsplash.com/random/600x400/?bacon',
    price: 1.49,
    calories: 90,
    category: 'extras',
  },
];

// Step labels for the stepper
const steps = ['Choose Base', 'Select Protein', 'Add Sides', 'Add Toppings', 'Review'];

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

  // Initialize with the base ID from URL if provided
  useEffect(() => {
    if (baseId) {
      const base = mealBases.find(b => b.id === parseInt(baseId));
      if (base) {
        setSelectedBase(base);
        setActiveStep(1); // Move to protein selection
      }
    }
  }, [baseId]);

  // Selected items for calculations
  const selectedProteins = useMemo(() => {
    return proteinOptions.filter(p => selectedProteinIds.includes(p.id));
  }, [selectedProteinIds]);

  const selectedSides = useMemo(() => {
    return sideOptions.filter(s => selectedSideIds.includes(s.id));
  }, [selectedSideIds]);

  const selectedToppings = useMemo(() => {
    return toppingOptions.filter(t => selectedToppingIds.includes(t.id));
  }, [selectedToppingIds]);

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
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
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
    </Container>
  );
};

export default CustomizeMealPage;

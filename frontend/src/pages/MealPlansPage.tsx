import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFullImageUrl } from '../utils/imageUtils';
import ImageDebugger from '../components/ImageDebugger';
import MealCarousel from '../components/MealCarousel';
import MealCard from '../components/MealCard';
import BaseCarousel from '../components/BaseCarousel';
import BaseMealCard from '../components/BaseMealCard';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Divider,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  Paper,
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import {
  LocalDining as MealIcon,
  Restaurant as CustomizeIcon,
  Info as InfoIcon,
  Add as AddIcon,
} from '@mui/icons-material';

// Import our components
import mealService, { MealBase, Meal, MealCategory } from '../services/mealService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`meal-tabpanel-${index}`}
      aria-labelledby={`meal-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const MealPlansPage = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [categories, setCategories] = useState<MealCategory[]>([]);
  const [customMealBases, setCustomMealBases] = useState<MealBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Fetch meals, categories, and custom meal bases from the API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch all data in parallel for better performance
        const [categoriesData, basesData] = await Promise.all([
          mealService.getMealCategories(),
          mealService.getMealBases()
        ]);
        
        // Fetch all meals instead of just featured meals to ensure we get all meals including those not marked as featured
        const mealsResponse = await mealService.getMeals();
        const mealsData = mealsResponse.results;
        
        console.log('Categories from API:', categoriesData);
        console.log('Meals from API:', mealsData);
        
        setMeals(mealsData);
        setCategories(categoriesData);
        setCustomMealBases(basesData);
      } catch (err) {
        console.error('Error fetching meal data:', err);
        setError('Failed to load meal options. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleViewMeal = (mealSlug: string) => {
    navigate(`/meals/${mealSlug}`);
  };

  const handleAddToCart = (mealId: number) => {
    // This would add the meal to the cart in a real app
    console.log(`Added meal ${mealId} to cart`);
    // Show a success message or update cart indicator
  };

  const handleCustomizeMeal = (baseId: number) => {
    navigate(`/customize/${baseId}`);
  };

  // Filter meals based on selected category
  const filteredMeals = useMemo(() => {
    // Special case for "All Meals" tab (index 0)
    if (selectedTab === 0) {
      return meals;
    }
    
    // Special case for "Build Your Own" tab (last tab)
    if (selectedTab === categories.length + 1) {
      return [];
    }
    
    // For category tabs (1 to categories.length)
    const selectedCategory = categories[selectedTab - 1];
    if (selectedCategory) {
      console.log(`Filtering by category: ${selectedCategory.name} (${selectedCategory.id})`);
      
      // Debug the meals and their categories
      meals.forEach(meal => {
        console.log(`Meal: ${meal.name}, Categories:`, meal.categories.map(c => c.name));
      });
      
      // Filter meals that have this category in their categories array
      const filtered = meals.filter(meal => 
        meal.categories && meal.categories.some(category => category.id === selectedCategory.id)
      );
      
      console.log(`Found ${filtered.length} meals for category ${selectedCategory.name}`);
      return filtered;
    }
    
    return meals;
  }, [selectedTab, meals, categories]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
          Our Meal Plans
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto' }}>
          Delicious, chef-prepared meals made with fresh ingredients. Choose from our weekly menu or build your own custom meal.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          variant={isMobile ? "scrollable" : "fullWidth"}
          scrollButtons={isMobile ? "auto" : undefined}
          allowScrollButtonsMobile
          aria-label="meal categories"
        >
          {/* Always show "All Meals" tab first */}
          <Tab 
            icon={<MealIcon />} 
            iconPosition="start" 
            label="ALL MEALS" 
          />
          
          {/* Dynamic tabs based on categories from Wagtail */}
          {categories.map((category, index) => (
            <Tab 
              key={category.id}
              icon={<MealIcon />} 
              iconPosition="start" 
              label={category.name.toUpperCase()} 
            />
          ))}
          
          {/* Always show "Build Your Own" tab last */}
          <Tab 
            icon={<CustomizeIcon />} 
            iconPosition="start" 
            label="BUILD YOUR OWN" 
          />
        </Tabs>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Standard Meal Plans */}
          <TabPanel value={selectedTab} index={0}>
            {filteredMeals.length > 3 ? (
              <MealCarousel 
                meals={filteredMeals} 
                onViewMeal={handleViewMeal} 
                onAddToCart={handleAddToCart} 
              />
            ) : (
              <Grid container spacing={4}>
                {filteredMeals.map((meal) => (
                  <Grid item key={meal.id} xs={12} sm={6} md={4}>
                    <MealCard 
                      meal={meal} 
                      onViewMeal={handleViewMeal} 
                      onAddToCart={handleAddToCart} 
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          {/* Category-specific meal tabs - dynamically generated based on fetched categories */}
          {categories.map((category, index) => (
            <TabPanel key={category.id} value={selectedTab} index={index + 1}>
              {filteredMeals.length > 0 ? (
                filteredMeals.length > 3 ? (
                  <MealCarousel 
                    meals={filteredMeals} 
                    onViewMeal={handleViewMeal} 
                    onAddToCart={handleAddToCart} 
                  />
                ) : (
                  <Grid container spacing={4}>
                    {filteredMeals.map((meal) => (
                      <Grid item key={meal.id} xs={12} sm={6} md={4}>
                        <MealCard 
                          meal={meal} 
                          onViewMeal={handleViewMeal} 
                          onAddToCart={handleAddToCart} 
                        />
                      </Grid>
                    ))}
                  </Grid>
                )
              ) : (
                <Grid item xs={12}>
                  <Typography variant="h6" align="center" sx={{ py: 4 }}>
                    No meals available in this category.
                  </Typography>
                </Grid>
              )}
            </TabPanel>
          ))}

          {/* Build Your Own Custom Meal Section - always the last tab */}
          <TabPanel value={selectedTab} index={categories.length + 1}>
            {customMealBases.length > 3 ? (
              <BaseCarousel 
                bases={customMealBases} 
                onCustomize={handleCustomizeMeal} 
              />
            ) : (
              <Grid container spacing={4}>
                {customMealBases.map((base) => (
                  <Grid item key={base.id} xs={12} sm={6} md={4}>
                    <BaseMealCard 
                      base={base} 
                      onCustomize={handleCustomizeMeal} 
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>
        </>
      )}

      {/* Image Debugger removed for production */}
      
      {/* Quality commitment section */}
      <Paper elevation={1} sx={{ mt: 8, p: 4, borderRadius: 2 }}>
        <Typography variant="h5" component="h3" gutterBottom>
          Our Commitment to Quality
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Fresh, Local Ingredients
            </Typography>
            <Typography variant="body1" paragraph>
              We source our ingredients from local farms and suppliers whenever possible. All of our meats are hormone-free and our produce is fresh and seasonal.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Nutritionally Balanced
            </Typography>
            <Typography variant="body1" paragraph>
              Our meals are designed by nutrition experts to provide balanced macronutrients and essential vitamins and minerals. Perfect for maintaining a healthy lifestyle.
            </Typography>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default MealPlansPage;

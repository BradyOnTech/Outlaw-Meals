import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Tabs,
  Tab,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  Paper,
} from '@mui/material';
import {
  LocalDining as MealIcon,
  Restaurant as CustomizeIcon,
  Info as InfoIcon,
  Add as AddIcon,
} from '@mui/icons-material';

// This would come from an API in a real implementation
const mealCategories = [
  { id: 1, name: 'All Meals', icon: <MealIcon /> },
  { id: 2, name: 'Protein Packed', icon: <MealIcon /> },
  { id: 3, name: 'Low Carb', icon: <MealIcon /> },
  { id: 4, name: 'Vegetarian', icon: <MealIcon /> },
  { id: 5, name: 'Build Your Own', icon: <CustomizeIcon /> },
];

// Sample meal data - would come from API
const meals = [
  {
    id: 1,
    name: 'Grilled Chicken Bowl',
    description: 'Grilled chicken with quinoa, roasted vegetables, and avocado.',
    price: 12.99,
    image: 'https://source.unsplash.com/random/600x400/?chicken,bowl',
    category_id: 2,
    nutrition: {
      calories: 450,
      protein: 35,
      carbs: 40,
      fat: 15,
    },
    ingredients: ['Grilled Chicken', 'Quinoa', 'Bell Peppers', 'Zucchini', 'Avocado', 'Olive Oil', 'Lemon Juice', 'Herbs'],
    tags: ['High Protein', 'Gluten Free'],
  },
  {
    id: 2,
    name: 'Salmon & Vegetable Plate',
    description: 'Wild-caught salmon with seasonal vegetables and brown rice.',
    price: 14.99,
    image: 'https://source.unsplash.com/random/600x400/?salmon',
    category_id: 3,
    nutrition: {
      calories: 520,
      protein: 32,
      carbs: 45,
      fat: 22,
    },
    ingredients: ['Wild Salmon', 'Brown Rice', 'Broccoli', 'Carrots', 'Asparagus', 'Olive Oil', 'Lemon', 'Dill'],
    tags: ['Omega-3', 'Gluten Free'],
  },
  {
    id: 3,
    name: 'Vegetarian Power Bowl',
    description: 'Plant-based protein with sweet potatoes, kale, and tahini dressing.',
    price: 11.99,
    image: 'https://source.unsplash.com/random/600x400/?vegetarian,bowl',
    category_id: 4,
    nutrition: {
      calories: 380,
      protein: 15,
      carbs: 55,
      fat: 12,
    },
    ingredients: ['Chickpeas', 'Sweet Potatoes', 'Kale', 'Quinoa', 'Red Onion', 'Tahini', 'Lemon Juice', 'Spices'],
    tags: ['Vegetarian', 'Plant Protein'],
  },
  {
    id: 4,
    name: 'Steak & Potato Meal',
    description: 'Grass-fed steak with roasted potatoes and garlic green beans.',
    price: 15.99,
    image: 'https://source.unsplash.com/random/600x400/?steak',
    category_id: 2,
    nutrition: {
      calories: 580,
      protein: 40,
      carbs: 35,
      fat: 28,
    },
    ingredients: ['Grass-fed Steak', 'Red Potatoes', 'Green Beans', 'Garlic', 'Butter', 'Herbs', 'Salt', 'Pepper'],
    tags: ['High Protein', 'Gluten Free'],
  },
  {
    id: 5,
    name: 'Mediterranean Chicken',
    description: 'Herb-marinated chicken with Greek salad and tzatziki.',
    price: 13.99,
    image: 'https://source.unsplash.com/random/600x400/?mediterranean,chicken',
    category_id: 3,
    nutrition: {
      calories: 420,
      protein: 38,
      carbs: 25,
      fat: 18,
    },
    ingredients: ['Chicken Breast', 'Cucumber', 'Tomatoes', 'Red Onion', 'Feta Cheese', 'Olives', 'Yogurt', 'Olive Oil'],
    tags: ['Low Carb', 'Mediterranean'],
  },
  {
    id: 6,
    name: 'Vegan Buddha Bowl',
    description: 'Colorful bowl with roasted vegetables, tofu, and tahini dressing.',
    price: 12.99,
    image: 'https://source.unsplash.com/random/600x400/?vegan,bowl',
    category_id: 4,
    nutrition: {
      calories: 350,
      protein: 18,
      carbs: 42,
      fat: 14,
    },
    ingredients: ['Tofu', 'Brown Rice', 'Carrots', 'Beets', 'Avocado', 'Kale', 'Tahini', 'Lemon'],
    tags: ['Vegan', 'Plant Based'],
  },
];

// Custom meal bases
const customMealBases = [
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // In a real app, this would fetch meal data from the API
  useEffect(() => {
    // Simulate API loading
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 500);
  }, []);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleViewMeal = (mealId: number) => {
    navigate(`/meals/${mealId}`);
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
  const filteredMeals = selectedTab === 0 
    ? meals 
    : selectedTab === mealCategories.length - 1
    ? [] // No meals for "Build Your Own" tab
    : meals.filter(meal => meal.category_id === selectedTab + 1);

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

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          variant={isMobile ? "scrollable" : "fullWidth"}
          scrollButtons={isMobile ? "auto" : undefined}
          allowScrollButtonsMobile
          aria-label="meal categories"
        >
          {mealCategories.map((category) => (
            <Tab 
              key={category.id} 
              label={category.name} 
              icon={category.icon} 
              iconPosition="start"
            />
          ))}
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
            <Grid container spacing={4}>
              {filteredMeals.map((meal) => (
                <Grid item key={meal.id} xs={12} sm={6} md={4}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={meal.image}
                      alt={meal.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h5" component="h2">
                        {meal.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {meal.description}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                        {meal.tags.map((tag, index) => (
                          <Chip key={index} label={tag} size="small" color="primary" variant="outlined" />
                        ))}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" color="primary">
                          ${meal.price.toFixed(2)}
                        </Typography>
                        <Button
                          size="small"
                          variant="text"
                          color="primary"
                          startIcon={<InfoIcon />}
                          onClick={() => handleViewMeal(meal.id)}
                        >
                          Details
                        </Button>
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button 
                        fullWidth 
                        variant="contained" 
                        color="secondary"
                        onClick={() => handleAddToCart(meal.id)}
                      >
                        Add to Cart
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Category-specific meal tabs */}
          {mealCategories.slice(1, -1).map((category, index) => (
            <TabPanel key={category.id} value={selectedTab} index={index + 1}>
              <Grid container spacing={4}>
                {filteredMeals.map((meal) => (
                  <Grid item key={meal.id} xs={12} sm={6} md={4}>
                    <Card 
                      sx={{ 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column',
                        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                        '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: 6,
                        },
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="200"
                        image={meal.image}
                        alt={meal.name}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography gutterBottom variant="h5" component="h2">
                          {meal.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {meal.description}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                          {meal.tags.map((tag, index) => (
                            <Chip key={index} label={tag} size="small" color="primary" variant="outlined" />
                          ))}
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="h6" color="primary">
                            ${meal.price.toFixed(2)}
                          </Typography>
                          <Button
                            size="small"
                            variant="text"
                            color="primary"
                            startIcon={<InfoIcon />}
                            onClick={() => handleViewMeal(meal.id)}
                          >
                            Details
                          </Button>
                        </Box>
                      </CardContent>
                      <CardActions>
                        <Button 
                          fullWidth 
                          variant="contained" 
                          color="secondary"
                          onClick={() => handleAddToCart(meal.id)}
                        >
                          Add to Cart
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </TabPanel>
          ))}

          {/* Build Your Own Meal Tab */}
          <TabPanel value={selectedTab} index={mealCategories.length - 1}>
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" component="h2" gutterBottom>
                Build Your Own Meal
              </Typography>
              <Typography variant="body1" paragraph>
                Create your perfect meal by selecting a base and customizing with your favorite ingredients.
              </Typography>
            </Box>
            
            <Grid container spacing={4}>
              {customMealBases.map((base) => (
                <Grid item key={base.id} xs={12} sm={6} md={3}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="180"
                      image={base.image}
                      alt={base.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h5" component="h2">
                        {base.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {base.description}
                      </Typography>
                      <Typography variant="h6" color="primary">
                        Starting at ${base.basePrice.toFixed(2)}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button 
                        fullWidth 
                        variant="contained" 
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => handleCustomizeMeal(base.id)}
                      >
                        Customize
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>
        </>
      )}

      {/* Nutrition and Ingredients Info */}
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

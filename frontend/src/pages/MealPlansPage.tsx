import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getFullImageUrl } from '../utils/imageUtils';
import ImageDebugger from '../components/ImageDebugger';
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
import mealService, { MealBase, Meal } from '../services/mealService';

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
  const [customMealBases, setCustomMealBases] = useState<MealBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Fetch meals and custom meal bases from the API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const mealsData = await mealService.getFeaturedMeals();
        const basesData = await mealService.getMealBases();
        setMeals(mealsData);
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
  // This is a simplified filter - in a real app, you'd filter based on meal categories/tags
  const filteredMeals = selectedTab === 0 
    ? meals 
    : selectedTab === 4 // "Build Your Own" tab
    ? [] 
    : selectedTab === 1 // "Protein Packed"
    ? meals.filter(meal => meal.dietary_tags.some(tag => tag.toLowerCase().includes('protein')))
    : selectedTab === 2 // "Low Carb"
    ? meals.filter(meal => meal.dietary_tags.some(tag => tag.toLowerCase().includes('carb')))
    : selectedTab === 3 // "Vegetarian"
    ? meals.filter(meal => meal.dietary_tags.some(tag => tag.toLowerCase().includes('vegetarian')))
    : meals;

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
          <Tab 
            icon={<MealIcon />} 
            iconPosition="start" 
            label="ALL MEALS" 
          />
          <Tab 
            icon={<MealIcon />} 
            iconPosition="start" 
            label="PROTEIN PACKED" 
          />
          <Tab 
            icon={<MealIcon />} 
            iconPosition="start" 
            label="LOW CARB" 
          />
          <Tab 
            icon={<MealIcon />} 
            iconPosition="start" 
            label="VEGETARIAN" 
          />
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
            <Grid container spacing={4}>
              {filteredMeals.map((meal) => (
                <Grid item key={meal.id} xs={12} sm={6} md={4}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      borderRadius: 2,
                      overflow: 'hidden',
                      maxWidth: 345,
                      margin: '0 auto',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <Box 
                      sx={{ 
                        position: 'relative', 
                        paddingTop: '75%', /* 4:3 aspect ratio */
                        width: '100%',
                        backgroundColor: '#f5f5f5', /* Light gray background for empty spaces */
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={getFullImageUrl(meal.image_url)}
                        alt={meal.name}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 30%', /* Slightly higher focus point for food images */
                        }}
                      />
                    </Box>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h5" component="h2">
                        {meal.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {meal.description.length > 100
                          ? `${meal.description.substring(0, 100)}...`
                          : meal.description}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                        {meal.dietary_tags.map((tag, index) => (
                          <Chip 
                            key={index} 
                            label={tag} 
                            size="small" 
                            color="primary" 
                            variant="outlined" 
                          />
                        ))}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" color="primary">
                          ${Number(meal.price).toFixed(2)}
                        </Typography>
                        <Button
                          size="small"
                          variant="text"
                          color="primary"
                          startIcon={<InfoIcon />}
                          onClick={() => handleViewMeal(meal.slug)}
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
          {[1, 2, 3].map((tabIndex) => (
            <TabPanel key={tabIndex} value={selectedTab} index={tabIndex}>
              <Grid container spacing={4}>
                {filteredMeals.length > 0 ? (
                  filteredMeals.map((meal) => (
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
                          image={meal.image_url || `/placeholder-meal.jpg`}
                          alt={meal.name}
                        />
                        <CardContent sx={{ flexGrow: 1 }}>
                          <Typography gutterBottom variant="h5" component="h2">
                            {meal.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {meal.description.length > 100
                              ? `${meal.description.substring(0, 100)}...`
                              : meal.description}
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                            {meal.dietary_tags.map((tag, index) => (
                              <Chip key={index} label={tag} size="small" color="primary" variant="outlined" />
                            ))}
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="h6" color="primary">
                              ${Number(meal.price).toFixed(2)}
                            </Typography>
                            <Button
                              size="small"
                              variant="text"
                              color="primary"
                              startIcon={<InfoIcon />}
                              onClick={() => handleViewMeal(meal.slug)}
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
                  ))
                ) : (
                  <Grid item xs={12}>
                    <Typography variant="h6" align="center" sx={{ py: 4 }}>
                      No meals available in this category.
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </TabPanel>
          ))}

          {/* Build Your Own Custom Meal Section */}
          <TabPanel value={selectedTab} index={4}>
            <Grid container spacing={4}>
              {customMealBases.map((base) => (
                <Grid item key={base.id} xs={12} sm={6} md={4}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                      borderRadius: 2,
                      overflow: 'hidden',
                      maxWidth: 345,
                      margin: '0 auto',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6,
                      },
                    }}
                  >
                    <Box 
                      sx={{ 
                        position: 'relative', 
                        paddingTop: '75%', /* 4:3 aspect ratio */
                        width: '100%',
                        backgroundColor: '#f5f5f5', /* Light gray background for empty spaces */
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={getFullImageUrl(base.image || null)}
                        alt={base.name}
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 30%', /* Slightly higher focus point for food images */
                        }}
                      />
                    </Box>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h5" component="h2">
                        {base.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {base.description}
                      </Typography>
                      <Typography variant="h6" color="primary">
                        Starting at ${Number(base.base_price).toFixed(2)}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        fullWidth
                        variant="contained"
                        color="secondary"
                        startIcon={<CustomizeIcon />}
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

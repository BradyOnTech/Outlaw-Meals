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
import { Restaurant as RestaurantIcon } from '@mui/icons-material';

// Import our components
import mealService, { MealBase, Meal } from '../services/mealService';

const MealPlansPage = () => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [customMealBases, setCustomMealBases] = useState<MealBase[]>([]);
  const [loading, setLoading] = useState(false);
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

  const handleCustomizeMeal = (baseId: number) => {
    navigate(`/customize/${baseId}`);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
          Our Meal Plans
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto' }}>
          Delicious, chef-prepared meals made with fresh ingredients. Choose from our weekly menu or build your own custom meal.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}

      {/* Category tabs */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
        <Tabs
          value={selectedTab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTabs-flexContainer': {
              justifyContent: 'center',
            },
          }}
        >
          <Tab icon={<Box component="span" sx={{ mr: 1 }}>🍽️</Box>} iconPosition="start" label="ALL MEALS" />
          <Tab icon={<Box component="span" sx={{ mr: 1 }}>💪</Box>} iconPosition="start" label="PROTEIN PACKED" />
          <Tab icon={<Box component="span" sx={{ mr: 1 }}>🥦</Box>} iconPosition="start" label="LOW CARB" />
          <Tab icon={<Box component="span" sx={{ mr: 1 }}>🥗</Box>} iconPosition="start" label="VEGETARIAN" />
          <Tab icon={<Box component="span" sx={{ mr: 1 }}>🔧</Box>} iconPosition="start" label="BUILD YOUR OWN" />
        </Tabs>
      </Box>

      {/* Loading state */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Meals grid */}
          {selectedTab !== 4 && (
            <Grid container spacing={3}>
              {meals.slice(0, 6).map((meal) => (
                <Grid item xs={12} sm={6} md={4} key={meal.id}>
                  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardMedia
                      component="img"
                      height="180"
                      image={meal.image_url || `/placeholder-meal.jpg`}
                      alt={meal.name}
                    />
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography gutterBottom variant="h6" component="h3">
                        {meal.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {meal.description.length > 100
                          ? `${meal.description.substring(0, 100)}...`
                          : meal.description}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                        {meal.dietary_tags.slice(0, 2).map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        ${Number(meal.price).toFixed(2)}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                        <Typography variant="body2">
                          <strong>Calories:</strong> {meal.calories}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Protein:</strong> {meal.protein}g
                        </Typography>
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button size="small" color="primary" onClick={() => navigate(`/meals/${meal.slug}`)}>
                        Details
                      </Button>
                      <Button size="small" color="primary" variant="contained">
                        Add to Cart
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Build Your Own Custom Meal Section */}
          {selectedTab === 4 && (
            <Box>
              <Grid container spacing={3}>
                {customMealBases.map((base) => (
                  <Grid item key={base.id} xs={12} sm={6} md={4}>
                    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                      <CardMedia
                        component="img"
                        height="180"
                        image={base.image || `/placeholder-base.jpg`}
                        alt={base.name}
                      />
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Typography gutterBottom variant="h6" component="h3">
                          {base.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {base.description}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                          Starting at ${Number(base.base_price).toFixed(2)}
                        </Typography>
                      </CardContent>
                      <CardActions>
                        <Button
                          fullWidth
                          variant="contained"
                          color="primary"
                          startIcon={<RestaurantIcon />}
                          onClick={() => handleCustomizeMeal(base.id)}
                        >
                          Customize
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default MealPlansPage;

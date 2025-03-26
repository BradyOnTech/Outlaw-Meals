import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Divider,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Alert,
  TextField,
  IconButton,
  Breadcrumbs,
  Link,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as CartIcon,
  ArrowBack as BackIcon,
  Check as CheckIcon,
  LocalDining as MealIcon,
} from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';

// Sample meal data - would come from API
const mealData = {
  id: 1,
  name: 'Grilled Chicken Bowl',
  description: 'Grilled chicken with quinoa, roasted vegetables, and avocado. A perfect balance of protein, complex carbs, and healthy fats to fuel your day.',
  price: 12.99,
  image: 'https://source.unsplash.com/random/1200x800/?chicken,bowl',
  category_id: 2,
  nutrition: {
    calories: 450,
    protein: 35,
    carbs: 40,
    fat: 15,
    fiber: 8,
    sugar: 4,
    sodium: 380,
  },
  ingredients: [
    'Organic Grilled Chicken Breast',
    'Tri-Color Quinoa',
    'Bell Peppers',
    'Zucchini',
    'Yellow Squash',
    'Avocado',
    'Extra Virgin Olive Oil',
    'Fresh Lemon Juice',
    'Herbs (Basil, Parsley)',
    'Sea Salt',
    'Black Pepper',
  ],
  allergens: ['None'],
  tags: ['High Protein', 'Gluten Free'],
  benefits: [
    'Excellent source of lean protein',
    'Rich in fiber and complex carbohydrates',
    'Contains heart-healthy fats',
    'Good source of vitamins A, C, and E',
  ],
  preparation: 'Heat in microwave for 2-3 minutes or remove from container and heat in oven at 350°F for 10 minutes.',
  shelf_life: '3-4 days refrigerated',
  related_meals: [2, 5, 7],
};

const MealDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [meal, setMeal] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();

  // In a real app, this would fetch meal data from the API
  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      // In a real app, you would fetch the meal with the given ID
      setMeal(mealData);
      setLoading(false);
    }, 500);
  }, [id]);

  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  const incrementQuantity = () => {
    setQuantity(quantity + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = () => {
    // This would add the meal to the cart in a real app
    console.log(`Added ${quantity} of meal ${id} to cart`);
    setAddedToCart(true);
    
    // Reset after 3 seconds
    setTimeout(() => {
      setAddedToCart(false);
    }, 3000);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<BackIcon />}
          onClick={handleGoBack}
          sx={{ mt: 2 }}
        >
          Back to Meals
        </Button>
      </Container>
    );
  }

  if (!meal) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="warning">Meal not found</Alert>
        <Button
          startIcon={<BackIcon />}
          onClick={handleGoBack}
          sx={{ mt: 2 }}
        >
          Back to Meals
        </Button>
      </Container>
    );
  }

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
        <Typography color="text.primary">{meal.name}</Typography>
      </Breadcrumbs>

      <Grid container spacing={4}>
        {/* Meal Image */}
        <Grid item xs={12} md={6}>
          <Paper
            elevation={2}
            sx={{
              overflow: 'hidden',
              borderRadius: 2,
              height: '100%',
              maxHeight: 500,
              position: 'relative',
            }}
          >
            <Box
              component="img"
              src={meal.image}
              alt={meal.name}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                top: 16,
                left: 16,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              {meal.tags.map((tag: string, index: number) => (
                <Chip
                  key={index}
                  label={tag}
                  color="primary"
                  size="small"
                  sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    color: theme.palette.primary.main,
                    fontWeight: 'bold',
                  }}
                />
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Meal Details */}
        <Grid item xs={12} md={6}>
          <Box>
            <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
              {meal.name}
            </Typography>
            
            <Typography variant="h5" color="primary" gutterBottom>
              ${Number(meal.price).toFixed(2)}
            </Typography>
            
            <Typography variant="body1" paragraph sx={{ mb: 3 }}>
              {meal.description}
            </Typography>
            
            <Divider sx={{ my: 3 }} />
            
            {/* Add to Cart Section */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                <IconButton onClick={decrementQuantity} disabled={quantity <= 1}>
                  <RemoveIcon />
                </IconButton>
                <TextField
                  value={quantity}
                  onChange={handleQuantityChange}
                  inputProps={{ min: 1, style: { textAlign: 'center' } }}
                  sx={{ width: '60px' }}
                />
                <IconButton onClick={incrementQuantity}>
                  <AddIcon />
                </IconButton>
              </Box>
              
              <Button
                variant="contained"
                color="secondary"
                size="large"
                startIcon={addedToCart ? <CheckIcon /> : <CartIcon />}
                onClick={handleAddToCart}
                sx={{ flexGrow: 1 }}
              >
                {addedToCart ? 'Added to Cart!' : 'Add to Cart'}
              </Button>
            </Box>
            
            {/* Quick Info */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={6}>
                <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Calories
                  </Typography>
                  <Typography variant="h6">
                    {meal.nutrition.calories} kcal
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Protein
                  </Typography>
                  <Typography variant="h6">
                    {meal.nutrition.protein}g
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Prep Time
                  </Typography>
                  <Typography variant="h6">
                    2-3 min
                  </Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper elevation={1} sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Shelf Life
                  </Typography>
                  <Typography variant="h6">
                    {meal.shelf_life}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
            
            <Typography variant="body2" sx={{ mb: 2 }}>
              <strong>Preparation:</strong> {meal.preparation}
            </Typography>
            
            <Typography variant="body2">
              <strong>Allergens:</strong> {meal.allergens.join(', ')}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Nutrition and Ingredients Tabs */}
      <Grid container spacing={4} sx={{ mt: 4 }}>
        {/* Nutrition Facts */}
        <Grid item xs={12} md={6}>
          <Typography variant="h5" component="h2" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
            Nutrition Facts
          </Typography>
          <TableContainer component={Paper} elevation={2} sx={{ borderRadius: 2 }}>
            <Table aria-label="nutrition facts table">
              <TableHead>
                <TableRow>
                  <TableCell>Nutrient</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell align="right">% Daily Value*</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell component="th" scope="row">Calories</TableCell>
                  <TableCell align="right">{meal.nutrition.calories}</TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Total Fat</TableCell>
                  <TableCell align="right">{meal.nutrition.fat}g</TableCell>
                  <TableCell align="right">{Math.round((meal.nutrition.fat / 65) * 100)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Total Carbohydrates</TableCell>
                  <TableCell align="right">{meal.nutrition.carbs}g</TableCell>
                  <TableCell align="right">{Math.round((meal.nutrition.carbs / 300) * 100)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Dietary Fiber</TableCell>
                  <TableCell align="right">{meal.nutrition.fiber}g</TableCell>
                  <TableCell align="right">{Math.round((meal.nutrition.fiber / 25) * 100)}%</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Sugars</TableCell>
                  <TableCell align="right">{meal.nutrition.sugar}g</TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Protein</TableCell>
                  <TableCell align="right">{meal.nutrition.protein}g</TableCell>
                  <TableCell align="right">-</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">Sodium</TableCell>
                  <TableCell align="right">{meal.nutrition.sodium}mg</TableCell>
                  <TableCell align="right">{Math.round((meal.nutrition.sodium / 2300) * 100)}%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
            * Percent Daily Values are based on a 2,000 calorie diet.
          </Typography>
        </Grid>

        {/* Ingredients and Benefits */}
        <Grid item xs={12} md={6}>
          <Typography variant="h5" component="h2" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
            Ingredients
          </Typography>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2, mb: 4 }}>
            <List dense>
              {meal.ingredients.map((ingredient: string, index: number) => (
                <ListItem key={index}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <CheckIcon color="primary" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={ingredient} />
                </ListItem>
              ))}
            </List>
          </Paper>

          <Typography variant="h5" component="h2" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
            Health Benefits
          </Typography>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <List dense>
              {meal.benefits.map((benefit: string, index: number) => (
                <ListItem key={index}>
                  <ListItemIcon sx={{ minWidth: 32 }}>
                    <CheckIcon color="secondary" fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={benefit} />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>

      {/* Related Meals */}
      <Box sx={{ mt: 8 }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
          You Might Also Like
        </Typography>
        <Grid container spacing={3}>
          {/* This would be populated with actual related meals in a real app */}
          {[1, 2, 3].map((item) => (
            <Grid item key={item} xs={12} sm={6} md={4}>
              <Card 
                sx={{ 
                  display: 'flex',
                  height: '100%',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: 6,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 120,
                    flexShrink: 0,
                    backgroundImage: `url(https://source.unsplash.com/random/120x120/?meal,${item})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h3">
                    Related Meal {item}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Brief description of related meal
                  </Typography>
                  <Button
                    size="small"
                    color="primary"
                    startIcon={<MealIcon />}
                    component={RouterLink}
                    to={`/meals/${item}`}
                  >
                    View Meal
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Container>
  );
};

export default MealDetailPage;

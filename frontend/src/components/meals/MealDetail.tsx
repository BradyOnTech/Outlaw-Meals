import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  Chip,
  Button,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Skeleton,
  Alert,
  IconButton,
  TextField,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as ShoppingCartIcon,
} from '@mui/icons-material';
import mealService, { MealDetail as IMealDetail } from '../../services/mealService';

const MealDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [meal, setMeal] = useState<IMealDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    const fetchMealDetail = async () => {
      if (!slug) return;

      try {
        setLoading(true);
        const data = await mealService.getMealBySlug(slug);
        setMeal(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching meal details:', err);
        setError('Failed to load meal details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMealDetail();
  }, [slug]);

  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      setQuantity(value);
    }
  };

  const incrementQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const decrementQuantity = () => {
    setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleAddToCart = () => {
    // This will be implemented when we add cart functionality
    console.log(`Adding ${quantity} of ${meal?.name} to cart`);
    // TODO: Implement cart functionality
  };

  // Loading state
  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <Skeleton variant="rectangular" height={400} />
          </Grid>
          <Grid item xs={12} md={6}>
            <Skeleton variant="text" height={60} />
            <Skeleton variant="text" height={30} sx={{ mb: 2 }} />
            <Skeleton variant="text" height={100} sx={{ mb: 2 }} />
            <Skeleton variant="text" width="40%" sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2 }} />
            <Skeleton variant="rectangular" height={56} width={200} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  // No meal found
  if (!meal) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="info">
          Meal not found. <Link to="/meals">Browse all meals</Link>
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Grid container spacing={4}>
        {/* Meal Image */}
        <Grid item xs={12} md={6}>
          {meal.image_url ? (
            <Card>
              <CardMedia
                component="img"
                image={meal.image_url}
                alt={meal.name}
                sx={{ height: 400, objectFit: 'cover' }}
              />
            </Card>
          ) : (
            <Paper
              sx={{
                height: 400,
                bgcolor: 'grey.200',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="body1" color="text.secondary">
                No image available
              </Typography>
            </Paper>
          )}
        </Grid>

        {/* Meal Details */}
        <Grid item xs={12} md={6}>
          <Typography variant="h4" component="h1" gutterBottom>
            {meal.name}
          </Typography>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
            {meal.dietary_tags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                color="primary"
                variant="outlined"
                size="small"
              />
            ))}
          </Box>

          <Typography variant="h6" color="primary" gutterBottom>
            ${meal.price.toFixed(2)}
          </Typography>

          <Typography variant="body1" paragraph>
            {meal.description}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="h6" gutterBottom>
            Ingredients
          </Typography>
          <Typography variant="body2" paragraph>
            {meal.ingredients}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="h6" gutterBottom>
            Nutritional Information
          </Typography>
          <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Calories
                  </TableCell>
                  <TableCell align="right">{meal.calories} kcal</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Protein
                  </TableCell>
                  <TableCell align="right">{meal.protein}g</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Carbs
                  </TableCell>
                  <TableCell align="right">{meal.carbs}g</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Fat
                  </TableCell>
                  <TableCell align="right">{meal.fat}g</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Fiber
                  </TableCell>
                  <TableCell align="right">{meal.fiber}g</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell component="th" scope="row">
                    Sugar
                  </TableCell>
                  <TableCell align="right">{meal.sugar}g</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>

          {/* Quantity Selector and Add to Cart */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Typography variant="body1" sx={{ mr: 2 }}>
              Quantity:
            </Typography>
            <IconButton onClick={decrementQuantity} size="small">
              <RemoveIcon />
            </IconButton>
            <TextField
              value={quantity}
              onChange={handleQuantityChange}
              type="number"
              InputProps={{ inputProps: { min: 1 } }}
              size="small"
              sx={{ width: '60px', mx: 1 }}
            />
            <IconButton onClick={incrementQuantity} size="small">
              <AddIcon />
            </IconButton>
          </Box>

          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<ShoppingCartIcon />}
            onClick={handleAddToCart}
            fullWidth
            sx={{ mt: 2 }}
          >
            Add to Cart - ${(meal.price * quantity).toFixed(2)}
          </Button>
        </Grid>
      </Grid>

      {/* Related Meals */}
      {meal.related_meals && meal.related_meals.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" gutterBottom>
            You Might Also Like
          </Typography>
          <Grid container spacing={3}>
            {meal.related_meals.map((relatedMeal) => (
              <Grid item xs={12} sm={6} md={3} key={relatedMeal.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {relatedMeal.image_url ? (
                    <CardMedia
                      component="img"
                      height="140"
                      image={relatedMeal.image_url}
                      alt={relatedMeal.name}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 140,
                        bgcolor: 'grey.300',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        No image available
                      </Typography>
                    </Box>
                  )}
                  <Box sx={{ p: 2, flexGrow: 1 }}>
                    <Typography gutterBottom variant="h6" component="h3">
                      {relatedMeal.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {relatedMeal.description.length > 80
                        ? `${relatedMeal.description.substring(0, 80)}...`
                        : relatedMeal.description}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                      ${relatedMeal.price.toFixed(2)}
                    </Typography>
                  </Box>
                  <Box sx={{ p: 2, pt: 0 }}>
                    <Button
                      size="small"
                      color="primary"
                      component={Link}
                      to={`/meals/${relatedMeal.slug}`}
                      fullWidth
                    >
                      View Details
                    </Button>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default MealDetail;

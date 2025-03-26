import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CardMedia, 
  CardActions,
  Skeleton,
  Button,
  Chip
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import mealService, { Meal } from '../../services/mealService';

const MealCategories: React.FC = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Fetch meals on component mount
  useEffect(() => {
    const fetchMeals = async () => {
      try {
        setLoading(true);
        const data = await mealService.getFeaturedMeals();
        setMeals(data);
      } catch (err) {
        console.error('Error fetching meals:', err);
        setError('Failed to load meals. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, []);

  // Loading state
  if (loading) {
    return (
      <Box sx={{ my: 4 }}>
        <Grid container spacing={3}>
          {[1, 2, 3].map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item}>
              <Card>
                <Skeleton variant="rectangular" height={180} />
                <CardContent>
                  <Skeleton variant="text" height={30} />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  // Error state
  if (error) {
    return (
      <Box sx={{ my: 4 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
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
              <Typography variant="body2" color="text.secondary" paragraph>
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
  );
};

export default MealCategories;
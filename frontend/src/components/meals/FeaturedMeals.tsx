import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid, Card, CardContent, CardMedia, CardActions, Button, Chip, Skeleton } from '@mui/material';
import { Link } from 'react-router-dom';
import mealService, { Meal } from '../../services/mealService';
import { getFullImageUrl } from '../../utils/imageUtils';

const FeaturedMeals: React.FC = () => {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedMeals = async () => {
      try {
        setLoading(true);
        const data = await mealService.getFeaturedMeals();
        setMeals(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching featured meals:', err);
        setError('Failed to load featured meals. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedMeals();
  }, []);

  // Loading skeletons
  if (loading) {
    return (
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Featured Meals
        </Typography>
        <Grid container spacing={4}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Card>
                <Skeleton variant="rectangular" height={140} />
                <CardContent>
                  <Skeleton variant="text" height={30} />
                  <Skeleton variant="text" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
                <CardActions>
                  <Skeleton variant="rectangular" width={120} height={36} />
                </CardActions>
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
        <Typography variant="h4" component="h2" gutterBottom>
          Featured Meals
        </Typography>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  // No meals found
  if (meals.length === 0) {
    return (
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          Featured Meals
        </Typography>
        <Typography>No featured meals available at the moment.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ my: 4 }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Featured Meals
      </Typography>
      <Grid container spacing={4}>
        {meals.map((meal) => (
          <Grid item xs={12} sm={6} md={3} key={meal.id}>
            <Card sx={{ 
              height: '100%', 
              display: 'flex', 
              flexDirection: 'column',
              borderRadius: 2,
              overflow: 'hidden',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: 6,
              },
            }}>
              <Box 
                sx={{ 
                  position: 'relative', 
                  paddingTop: '75%', /* 4:3 aspect ratio */
                  width: '100%',
                  backgroundColor: '#f5f5f5', /* Light gray background for empty spaces */
                }}
              >
                {meal.image_url ? (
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
                ) : (
                  <Box 
                    sx={{ 
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      bgcolor: 'grey.300', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}
                  >
                    <Typography variant="body2" color="text.secondary">
                      No image available
                    </Typography>
                  </Box>
                )}
              </Box>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography gutterBottom variant="h5" component="h3">
                  {meal.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {meal.description.length > 100 
                    ? `${meal.description.substring(0, 100)}...` 
                    : meal.description}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {meal.dietary_tags.map((tag) => (
                    <Chip 
                      key={tag} 
                      label={tag} 
                      size="small" 
                      color="primary" 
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
                <Button 
                  size="small" 
                  color="primary" 
                  component={Link} 
                  to={`/meals/${meal.slug}`}
                >
                  View Details
                </Button>
                <Button size="small" color="primary">
                  Add to Cart
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default FeaturedMeals;

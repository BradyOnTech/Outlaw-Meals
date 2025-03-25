import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Container,
  Paper,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { ArrowForward as ArrowForwardIcon } from '@mui/icons-material';

// This would come from an API in a real implementation
const featuredMeals = [
  {
    id: 1,
    name: 'Grilled Chicken Bowl',
    description: 'Grilled chicken with quinoa, roasted vegetables, and avocado.',
    price: 12.99,
    image: 'https://source.unsplash.com/random/300x200/?chicken,bowl',
  },
  {
    id: 2,
    name: 'Salmon & Vegetable Plate',
    description: 'Wild-caught salmon with seasonal vegetables and brown rice.',
    price: 14.99,
    image: 'https://source.unsplash.com/random/300x200/?salmon',
  },
  {
    id: 3,
    name: 'Vegetarian Power Bowl',
    description: 'Plant-based protein with sweet potatoes, kale, and tahini dressing.',
    price: 11.99,
    image: 'https://source.unsplash.com/random/300x200/?vegetarian,bowl',
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Box>
      {/* Hero Section */}
      <Paper
        sx={{
          position: 'relative',
          backgroundColor: 'grey.800',
          color: '#fff',
          mb: 4,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundImage: `url(https://source.unsplash.com/random/1600x900/?healthy,food)`,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        {/* Increase the priority of the hero background image */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            right: 0,
            left: 0,
            backgroundColor: 'rgba(0,0,0,.5)',
          }}
        />
        <Grid container>
          <Grid item md={6}>
            <Box
              sx={{
                position: 'relative',
                p: { xs: 3, md: 6 },
                pr: { md: 0 },
                minHeight: 400,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <Typography component="h1" variant="h3" color="inherit" gutterBottom>
                Healthy Meals Delivered to Your Door
              </Typography>
              <Typography variant="h5" color="inherit" paragraph>
                Delicious, chef-prepared meals made with fresh ingredients. Perfect for busy professionals in Scottsdale.
              </Typography>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                onClick={() => navigate('/meal-plans')}
                sx={{ mt: 2, alignSelf: 'flex-start' }}
              >
                View Meal Plans
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* How It Works Section */}
      <Box sx={{ py: 6 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
          How It Works
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 2,
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                }}
              >
                1
              </Box>
              <Typography variant="h6" gutterBottom>
                Choose Your Meals
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Browse our weekly menu and select the meals that fit your preferences and dietary needs.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 2,
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                }}
              >
                2
              </Box>
              <Typography variant="h6" gutterBottom>
                We Cook & Deliver
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Our chefs prepare your meals with fresh, locally-sourced ingredients and deliver them to your door.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center', p: 2 }}>
              <Box
                sx={{
                  bgcolor: 'primary.main',
                  color: 'white',
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto',
                  mb: 2,
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                }}
              >
                3
              </Box>
              <Typography variant="h6" gutterBottom>
                Heat & Enjoy
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Simply heat up your meals whenever you're ready to eat. No prep, no mess, just delicious food.
              </Typography>
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="outlined"
            color="primary"
            size="large"
            onClick={() => navigate('/meal-plans')}
            endIcon={<ArrowForwardIcon />}
          >
            Get Started
          </Button>
        </Box>
      </Box>

      <Divider sx={{ my: 4 }} />

      {/* Featured Meals Section */}
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
          Featured Meals
        </Typography>
        <Grid container spacing={4}>
          {featuredMeals.map((meal) => (
            <Grid item key={meal.id} xs={12} sm={6} md={4}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease',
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
                  <Typography gutterBottom variant="h5" component="h3">
                    {meal.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {meal.description}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mt: 2 }}>
                    ${meal.price.toFixed(2)}
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    color="primary"
                    onClick={() => navigate(`/meals/${meal.id}`)}
                  >
                    View Details
                  </Button>
                  <Button size="small" color="secondary">
                    Add to Cart
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={() => navigate('/meal-plans')}
            endIcon={<ArrowForwardIcon />}
          >
            View All Meals
          </Button>
        </Box>
      </Box>

      <Divider sx={{ my: 4 }} />

      {/* Testimonials Section */}
      <Box sx={{ py: 6, bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100', borderRadius: 2 }}>
        <Container maxWidth="md">
          <Typography variant="h4" component="h2" gutterBottom align="center" sx={{ mb: 4 }}>
            What Our Customers Say
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
                <CardContent>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "Outlaw Meal Prep has been a game-changer for my busy schedule. The meals are delicious and I love knowing I'm eating healthy without the hassle of cooking."
                  </Typography>
                  <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold' }}>
                    - Sarah M.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
                <CardContent>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "As someone who's trying to eat healthier, these meals have been perfect. Great variety, proper portions, and they actually taste good!"
                  </Typography>
                  <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold' }}>
                    - Michael T.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
                <CardContent>
                  <Typography variant="body1" paragraph sx={{ fontStyle: 'italic' }}>
                    "I've tried several meal prep services and Outlaw is by far the best. The quality and freshness of ingredients really stands out."
                  </Typography>
                  <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold' }}>
                    - Jessica K.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          py: 8,
          textAlign: 'center',
          mt: 6,
        }}
      >
        <Typography variant="h4" component="h2" gutterBottom>
          Ready to Simplify Your Meal Planning?
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" paragraph sx={{ maxWidth: 600, mx: 'auto' }}>
          Join hundreds of satisfied customers who have made healthy eating effortless with Outlaw Meal Prep.
        </Typography>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          onClick={() => navigate('/meal-plans')}
          sx={{ mt: 2 }}
        >
          Get Started Today
        </Button>
      </Box>
    </Box>
  );
};

export default HomePage;

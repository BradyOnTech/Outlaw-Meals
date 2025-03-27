import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Chip,
} from '@mui/material';
import { Info as InfoIcon } from '@mui/icons-material';
import { Meal } from '../services/mealService';
import { getFullImageUrl } from '../utils/imageUtils';

interface MealCardProps {
  meal: Meal;
  onViewMeal: (slug: string) => void;
  onAddToCart: (id: number) => void;
}

const MealCard: React.FC<MealCardProps> = ({ meal, onViewMeal, onAddToCart }) => {
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        borderRadius: 2,
        overflow: 'hidden',
        maxWidth: '100%',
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
            onClick={() => onViewMeal(meal.slug)}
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
          onClick={() => onAddToCart(meal.id)}
        >
          Add to Cart
        </Button>
      </CardActions>
    </Card>
  );
};

export default MealCard;

import React from 'react';
import {
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
} from '@mui/material';
import { Restaurant as CustomizeIcon } from '@mui/icons-material';
import { MealBase } from '../services/mealService';
import { getFullImageUrl } from '../utils/imageUtils';

interface BaseMealCardProps {
  base: MealBase;
  onCustomize: (id: number) => void;
}

const BaseMealCard: React.FC<BaseMealCardProps> = ({ base, onCustomize }) => {
  // Use a default placeholder if no image is provided
  // This will be replaced when images are uploaded through Wagtail
  const fullImageUrl = base.image 
    ? getFullImageUrl(base.image) 
    : '/placeholder-meal.jpg';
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
          image={fullImageUrl}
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
          onClick={() => onCustomize(base.id)}
        >
          Customize
        </Button>
      </CardActions>
    </Card>
  );
};

export default BaseMealCard;

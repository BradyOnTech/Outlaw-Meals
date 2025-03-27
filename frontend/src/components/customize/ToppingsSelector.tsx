import React from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActionArea,
  Chip,
  Checkbox,
  FormControlLabel,
  FormGroup,
  Divider,
} from '@mui/material';

export interface ToppingOption {
  id: number;
  name: string;
  description?: string;
  image?: string;
  price: number;
  calories: number;
  category: 'vegetables' | 'sauces' | 'extras';
  tags?: string[];
}

interface ToppingsSelectorProps {
  toppings: ToppingOption[];
  selectedToppingIds: number[];
  onSelectTopping: (topping: ToppingOption, isSelected: boolean) => void;
}

const ToppingsSelector: React.FC<ToppingsSelectorProps> = ({
  toppings,
  selectedToppingIds,
  onSelectTopping,
}) => {
  const vegetables = toppings.filter(t => t.category === 'vegetables');
  const sauces = toppings.filter(t => t.category === 'sauces');
  const extras = toppings.filter(t => t.category === 'extras');

  const handleToggleTopping = (topping: ToppingOption) => {
    const isCurrentlySelected = selectedToppingIds.includes(topping.id);
    onSelectTopping(topping, !isCurrentlySelected);
  };

  const renderToppingSection = (options: ToppingOption[], title: string, description: string) => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" component="h3" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" paragraph>
        {description}
      </Typography>

      <Grid container spacing={2}>
        {options.map((option) => {
          const isSelected = selectedToppingIds.includes(option.id);
          
          return (
            <Grid item key={option.id} xs={6} sm={4} md={3}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                  boxShadow: isSelected ? 6 : 1,
                  border: isSelected ? 2 : 0,
                  borderColor: 'primary.main',
                  overflow: 'hidden',
                }}
              >
                <CardActionArea 
                  onClick={() => handleToggleTopping(option)}
                  sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                >
                  {option.image && (
                    <Box sx={{ position: 'relative', width: '100%', paddingTop: '75%' /* 4:3 aspect ratio */ }}>
                      <CardMedia
                        component="img"
                        sx={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                        image={option.image}
                        alt={option.name}
                      />
                    </Box>
                  )}
                  <CardContent sx={{ flexGrow: 1, py: option.image ? 2 : 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Checkbox
                          checked={isSelected}
                          size="small"
                          sx={{ ml: -1, mr: 0.5 }}
                        />
                        <Typography variant="body1">
                          {option.name}
                        </Typography>
                      </Box>
                      {option.price > 0 && (
                        <Chip
                          label={`+$${option.price.toFixed(2)}`}
                          color={isSelected ? "primary" : "default"}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                    {option.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {option.description}
                      </Typography>
                    )}
                    {option.calories > 0 && (
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                        {option.calories} calories
                      </Typography>
                    )}
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Step 4: Add Toppings & Extras
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Customize your meal with vegetables, sauces, and extras
      </Typography>

      {vegetables.length > 0 && renderToppingSection(
        vegetables, 
        "Vegetables", 
        "Add fresh vegetables to your meal"
      )}
      
      {sauces.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          {renderToppingSection(
            sauces, 
            "Sauces & Dressings", 
            "Add flavor with our house-made sauces"
          )}
        </>
      )}
      
      {extras.length > 0 && (
        <>
          <Divider sx={{ my: 3 }} />
          {renderToppingSection(
            extras, 
            "Premium Add-ons", 
            "Enhance your meal with premium extras"
          )}
        </>
      )}
    </Box>
  );
};

export default ToppingsSelector;

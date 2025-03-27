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
} from '@mui/material';

export interface SideOption {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
  calories: number;
  carbs: number;
  tags?: string[];
}

interface SidesSelectorProps {
  sides: SideOption[];
  selectedSideIds: number[];
  onSelectSide: (side: SideOption, isSelected: boolean) => void;
  maxSelections?: number;
}

const SidesSelector: React.FC<SidesSelectorProps> = ({
  sides,
  selectedSideIds,
  onSelectSide,
  maxSelections = 2,
}) => {
  const handleToggleSide = (side: SideOption) => {
    const isCurrentlySelected = selectedSideIds.includes(side.id);
    
    // If deselecting, always allow
    if (isCurrentlySelected) {
      onSelectSide(side, false);
      return;
    }
    
    // If selecting and haven't reached max, allow
    if (selectedSideIds.length < maxSelections) {
      onSelectSide(side, true);
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Step 3: Choose Your Sides
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Select up to {maxSelections} sides
      </Typography>

      <Grid container spacing={3}>
        {sides.map((side) => {
          const isSelected = selectedSideIds.includes(side.id);
          
          return (
            <Grid item key={side.id} xs={12} sm={6} md={3}>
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
                  onClick={() => handleToggleSide(side)}
                  disabled={!isSelected && selectedSideIds.length >= maxSelections}
                  sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                >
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
                      image={side.image}
                      alt={side.name}
                    />
                  </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Checkbox
                          checked={isSelected}
                          size="small"
                          sx={{ ml: -1, mr: 0.5 }}
                        />
                        <Typography variant="h6" component="h3">
                          {side.name}
                        </Typography>
                      </Box>
                      {side.price > 0 && (
                        <Chip
                          label={`+$${side.price.toFixed(2)}`}
                          color={isSelected ? "primary" : "default"}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {side.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip 
                        label={`${side.calories} cal`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        label={`${side.carbs}g carbs`} 
                        size="small" 
                        variant="outlined"
                      />
                      {side.tags && side.tags.map((tag, index) => (
                        <Chip 
                          key={index}
                          label={tag} 
                          size="small" 
                          variant="outlined"
                        />
                      ))}
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default SidesSelector;

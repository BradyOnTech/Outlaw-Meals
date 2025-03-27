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
  FormControlLabel,
  Checkbox,
  FormGroup,
} from '@mui/material';

export interface ProteinOption {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
  calories: number;
  protein: number;
  allergens?: string[];
}

interface ProteinSelectorProps {
  proteins: ProteinOption[];
  selectedProteinIds: number[];
  onSelectProtein: (protein: ProteinOption, isSelected: boolean) => void;
  maxSelections?: number;
}

const ProteinSelector: React.FC<ProteinSelectorProps> = ({
  proteins,
  selectedProteinIds,
  onSelectProtein,
  maxSelections = 1,
}) => {
  const handleToggleProtein = (protein: ProteinOption) => {
    const isCurrentlySelected = selectedProteinIds.includes(protein.id);
    
    // If deselecting, always allow
    if (isCurrentlySelected) {
      onSelectProtein(protein, false);
      return;
    }
    
    // If selecting and haven't reached max, allow
    if (selectedProteinIds.length < maxSelections) {
      onSelectProtein(protein, true);
      return;
    }
    
    // If selecting and at max, replace the first selection
    if (maxSelections === 1) {
      onSelectProtein(protein, true);
    }
  };

  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Step 2: Choose Your Protein
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        {maxSelections > 1 
          ? `Select up to ${maxSelections} proteins`
          : 'Select one protein option'}
      </Typography>

      <Grid container spacing={3}>
        {proteins.map((protein) => {
          const isSelected = selectedProteinIds.includes(protein.id);
          
          return (
            <Grid item key={protein.id} xs={12} sm={6} md={3}>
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
                <CardActionArea onClick={() => handleToggleProtein(protein)} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
                      image={protein.image}
                      alt={protein.name}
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
                          {protein.name}
                        </Typography>
                      </Box>
                      {protein.price > 0 && (
                        <Chip
                          label={`+$${protein.price.toFixed(2)}`}
                          color={isSelected ? "primary" : "default"}
                          size="small"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {protein.description}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip 
                        label={`${protein.calories} cal`} 
                        size="small" 
                        variant="outlined"
                      />
                      <Chip 
                        label={`${protein.protein}g protein`} 
                        size="small" 
                        variant="outlined"
                      />
                      {protein.allergens && protein.allergens.length > 0 && (
                        <Chip 
                          label={`Contains: ${protein.allergens.join(', ')}`} 
                          size="small" 
                          color="warning"
                          variant="outlined"
                        />
                      )}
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

export default ProteinSelector;

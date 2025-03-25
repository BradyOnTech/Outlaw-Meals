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
} from '@mui/material';

export interface MealBase {
  id: number;
  name: string;
  description: string;
  image: string;
  basePrice: number;
}

interface MealBaseSelectorProps {
  bases: MealBase[];
  selectedBaseId: number | null;
  onSelectBase: (base: MealBase) => void;
}

const MealBaseSelector: React.FC<MealBaseSelectorProps> = ({
  bases,
  selectedBaseId,
  onSelectBase,
}) => {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        Step 1: Choose Your Base
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Select the foundation for your custom meal
      </Typography>

      <Grid container spacing={3}>
        {bases.map((base) => (
          <Grid item key={base.id} xs={12} sm={6} md={3}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
                transform: selectedBaseId === base.id ? 'scale(1.02)' : 'scale(1)',
                boxShadow: selectedBaseId === base.id ? 6 : 1,
                border: selectedBaseId === base.id ? 2 : 0,
                borderColor: 'primary.main',
              }}
            >
              <CardActionArea onClick={() => onSelectBase(base)}>
                <CardMedia
                  component="img"
                  height="140"
                  image={base.image}
                  alt={base.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" component="h3">
                      {base.name}
                    </Typography>
                    <Chip
                      label={`$${base.basePrice.toFixed(2)}`}
                      color={selectedBaseId === base.id ? "primary" : "default"}
                      size="small"
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {base.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default MealBaseSelector;

import React, { useState } from 'react';
import { Box, Typography, TextField, Button, Paper, Card, CardMedia } from '@mui/material';
import { getFullImageUrl } from '../utils/imageUtils';

const ImageDebugger: React.FC = () => {
  const [imageUrl, setImageUrl] = useState<string>('/media/meals/steak_bowl.jpg');
  const [fullUrl, setFullUrl] = useState<string>(getFullImageUrl(imageUrl));
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageUrl(e.target.value);
  };

  const handleDebug = () => {
    setFullUrl(getFullImageUrl(imageUrl));
  };

  return (
    <Paper sx={{ p: 3, my: 3 }}>
      <Typography variant="h6" gutterBottom>
        Image URL Debugger
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <TextField 
          fullWidth
          label="Image URL from API"
          value={imageUrl}
          onChange={handleImageUrlChange}
          sx={{ mb: 1 }}
        />
        <Button variant="contained" onClick={handleDebug}>
          Test URL
        </Button>
      </Box>
      
      <Box sx={{ mb: 2 }}>
        <Typography variant="subtitle1">
          Original URL: {imageUrl}
        </Typography>
        <Typography variant="subtitle1">
          Full URL: {fullUrl}
        </Typography>
      </Box>
      
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Card sx={{ width: 300 }}>
          <CardMedia
            component="img"
            height="200"
            image={fullUrl}
            alt="Test image"
            onLoad={() => setImageLoaded(true)}
            onError={(e) => {
              console.error('Image failed to load:', fullUrl);
              setImageLoaded(false);
              (e.target as HTMLImageElement).src = '/placeholder-meal.jpg';
            }}
          />
          <Typography variant="body2" sx={{ p: 1, color: imageLoaded ? 'green' : 'red' }}>
            Using getFullImageUrl: {imageLoaded ? 'SUCCESS' : 'FAILED'}
          </Typography>
        </Card>
        
        <Card sx={{ width: 300 }}>
          <CardMedia
            component="img"
            height="200"
            image={`http://localhost:8000${imageUrl}`}
            alt="Direct test"
            onError={(e) => {
              console.error('Direct image failed to load:', `http://localhost:8000${imageUrl}`);
              (e.target as HTMLImageElement).src = '/placeholder-meal.jpg';
            }}
          />
          <Typography variant="body2" sx={{ p: 1 }}>
            Using direct URL
          </Typography>
        </Card>
      </Box>
    </Paper>
  );
};

export default ImageDebugger;

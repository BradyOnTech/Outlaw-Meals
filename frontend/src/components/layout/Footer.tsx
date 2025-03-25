import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Grid, Typography, Link, IconButton, useTheme } from '@mui/material';
import {
  Facebook as FacebookIcon,
  Instagram as InstagramIcon,
  Twitter as TwitterIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';

const Footer = () => {
  const theme = useTheme();
  
  return (
    <Box
      component="footer"
      sx={{
        py: 6,
        px: 2,
        mt: 'auto',
        backgroundColor: theme.palette.mode === 'light' 
          ? theme.palette.grey[200] 
          : theme.palette.grey[900],
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
              Outlaw Meal Prep
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Boutique meal prep service in Scottsdale, Arizona providing healthy, delicious meals delivered to your door.
            </Typography>
            <Box sx={{ mt: 2 }}>
              <IconButton color="primary" aria-label="facebook" component="a" href={import.meta.env.VITE_FACEBOOK_URL || 'https://facebook.com'} target="_blank">
                <FacebookIcon />
              </IconButton>
              <IconButton color="primary" aria-label="instagram" component="a" href={import.meta.env.VITE_INSTAGRAM_URL || 'https://instagram.com'} target="_blank">
                <InstagramIcon />
              </IconButton>
              <IconButton color="primary" aria-label="twitter" component="a" href="https://twitter.com" target="_blank">
                <TwitterIcon />
              </IconButton>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Quick Links
            </Typography>
            <Box component="nav">
              <Link component={RouterLink} to="/" color="inherit" display="block" sx={{ mb: 1 }}>
                Home
              </Link>
              <Link component={RouterLink} to="/meal-plans" color="inherit" display="block" sx={{ mb: 1 }}>
                Meal Plans
              </Link>
              <Link component={RouterLink} to="/login" color="inherit" display="block" sx={{ mb: 1 }}>
                Login / Register
              </Link>
              <Link component={RouterLink} to="/cart" color="inherit" display="block" sx={{ mb: 1 }}>
                Cart
              </Link>
            </Box>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Typography variant="h6" color="text.primary" gutterBottom>
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <LocationIcon fontSize="small" sx={{ mr: 1 }} />
              <Typography variant="body2">Scottsdale, Arizona</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <PhoneIcon fontSize="small" sx={{ mr: 1 }} />
              <Typography variant="body2">(480) 555-1234</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <EmailIcon fontSize="small" sx={{ mr: 1 }} />
              <Typography variant="body2">info@outlawmealprep.com</Typography>
            </Box>
          </Grid>
        </Grid>
        
        <Box mt={5}>
          <Typography variant="body2" color="text.secondary" align="center">
            {'© '}
            {new Date().getFullYear()}
            {' Outlaw Meal Prep. All rights reserved.'}
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
            <Link component={RouterLink} to="/privacy" color="inherit" sx={{ mx: 1 }}>
              Privacy Policy
            </Link>
            |
            <Link component={RouterLink} to="/terms" color="inherit" sx={{ mx: 1 }}>
              Terms of Service
            </Link>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;

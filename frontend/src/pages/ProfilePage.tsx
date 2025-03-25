import React, { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Paper,
  Button,
  Divider,
  Grid,
  Breadcrumbs,
  Link,
  TextField,
  Avatar,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Tab,
  Tabs,
  Chip,
} from '@mui/material';
import {
  Person as PersonIcon,
  LocationOn as LocationIcon,
  CreditCard as CreditCardIcon,
  History as HistoryIcon,
  Favorite as FavoriteIcon,
  Settings as SettingsIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

// Tab panel component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`profile-tabpanel-${index}`}
      aria-labelledby={`profile-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // Handle tab change
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Toggle edit mode
  const handleToggleEditMode = () => {
    setEditMode(!editMode);
  };

  // Handle profile update
  const handleUpdateProfile = (event: React.FormEvent) => {
    event.preventDefault();
    
    // In a real app, this would send the updated profile to the API
    setEditMode(false);
    
    // Show success message
    // ...
  };

  // Mock profile data - would come from API in real app
  useEffect(() => {
    // Simulate API call to get profile data
    const timer = setTimeout(() => {
      try {
        // Mock profile data
        setProfile({
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@example.com',
          phone: '(480) 555-1234',
          addresses: [
            {
              id: 1,
              name: 'Home',
              street: '123 Main St',
              city: 'Scottsdale',
              state: 'AZ',
              zip: '85251',
              isDefault: true,
            },
            {
              id: 2,
              name: 'Work',
              street: '456 Business Ave',
              city: 'Phoenix',
              state: 'AZ',
              zip: '85004',
              isDefault: false,
            },
          ],
          paymentMethods: [
            {
              id: 1,
              type: 'Visa',
              last4: '1234',
              expiry: '04/26',
              isDefault: true,
            },
            {
              id: 2,
              type: 'Mastercard',
              last4: '5678',
              expiry: '09/27',
              isDefault: false,
            },
          ],
          dietaryPreferences: [
            'Low Carb',
            'High Protein',
          ],
          allergies: [
            'Peanuts',
          ],
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load profile data. Please try again.');
        setLoading(false);
      }
    }, 1500);
    
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading profile...
        </Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="error">{error}</Alert>
        <Button 
          component={RouterLink} 
          to="/" 
          variant="contained" 
          sx={{ mt: 3 }}
        >
          Return to Home
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Typography color="text.primary">Profile</Typography>
      </Breadcrumbs>
      
      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper 
            elevation={1} 
            sx={{ 
              p: 3, 
              borderRadius: 2,
              textAlign: 'center',
              mb: 3
            }}
          >
            <Avatar 
              sx={{ 
                width: 100, 
                height: 100, 
                mx: 'auto',
                mb: 2,
                bgcolor: 'primary.main',
                fontSize: '2.5rem',
              }}
            >
              {profile.firstName.charAt(0)}{profile.lastName.charAt(0)}
            </Avatar>
            
            <Typography variant="h5" gutterBottom>
              {profile.firstName} {profile.lastName}
            </Typography>
            
            <Typography variant="body2" color="text.secondary" paragraph>
              {profile.email}
            </Typography>
            
            <Button 
              variant="outlined" 
              startIcon={<EditIcon />}
              onClick={handleToggleEditMode}
              fullWidth
              sx={{ mb: 2 }}
            >
              Edit Profile
            </Button>
          </Paper>
          
          <Paper elevation={1} sx={{ borderRadius: 2 }}>
            <List>
              <ListItemButton 
                component={RouterLink} 
                to="/profile"
                selected={tabValue === 0}
                onClick={(e) => handleTabChange(e, 0)}
              >
                <ListItemIcon>
                  <PersonIcon />
                </ListItemIcon>
                <ListItemText primary="Personal Information" />
              </ListItemButton>
              
              <ListItemButton 
                component={RouterLink} 
                to="/profile"
                selected={tabValue === 1}
                onClick={(e) => handleTabChange(e, 1)}
              >
                <ListItemIcon>
                  <LocationIcon />
                </ListItemIcon>
                <ListItemText primary="Addresses" />
              </ListItemButton>
              
              <ListItemButton 
                component={RouterLink} 
                to="/profile"
                selected={tabValue === 2}
                onClick={(e) => handleTabChange(e, 2)}
              >
                <ListItemIcon>
                  <CreditCardIcon />
                </ListItemIcon>
                <ListItemText primary="Payment Methods" />
              </ListItemButton>
              
              <ListItemButton 
                component={RouterLink} 
                to="/orders"
              >
                <ListItemIcon>
                  <HistoryIcon />
                </ListItemIcon>
                <ListItemText primary="Order History" />
              </ListItemButton>
              
              <ListItemButton 
                component={RouterLink} 
                to="/profile"
                selected={tabValue === 3}
                onClick={(e) => handleTabChange(e, 3)}
              >
                <ListItemIcon>
                  <FavoriteIcon />
                </ListItemIcon>
                <ListItemText primary="Preferences" />
              </ListItemButton>
              
              <Divider />
              
              <ListItemButton onClick={logout}>
                <ListItemText primary="Logout" />
              </ListItemButton>
            </List>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={8}>
          <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs 
                value={tabValue} 
                onChange={handleTabChange}
                aria-label="profile tabs"
              >
                <Tab label="Personal Info" id="profile-tab-0" />
                <Tab label="Addresses" id="profile-tab-1" />
                <Tab label="Payment" id="profile-tab-2" />
                <Tab label="Preferences" id="profile-tab-3" />
              </Tabs>
            </Box>
            
            <TabPanel value={tabValue} index={0}>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              
              {editMode ? (
                <Box component="form" onSubmit={handleUpdateProfile}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="First Name"
                        fullWidth
                        defaultValue={profile.firstName}
                        required
                      />
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <TextField
                        label="Last Name"
                        fullWidth
                        defaultValue={profile.lastName}
                        required
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        label="Email"
                        type="email"
                        fullWidth
                        defaultValue={profile.email}
                        required
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        label="Phone"
                        fullWidth
                        defaultValue={profile.phone}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2 }}>
                        <Button 
                          variant="outlined" 
                          onClick={handleToggleEditMode}
                        >
                          Cancel
                        </Button>
                        
                        <Button 
                          type="submit" 
                          variant="contained"
                        >
                          Save Changes
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              ) : (
                <Box>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        First Name
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {profile.firstName}
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Last Name
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {profile.lastName}
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Email
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {profile.email}
                      </Typography>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Phone
                      </Typography>
                      <Typography variant="body1" paragraph>
                        {profile.phone}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </TabPanel>
            
            <TabPanel value={tabValue} index={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Addresses
                </Typography>
                
                <Button 
                  variant="outlined" 
                  startIcon={<EditIcon />}
                  size="small"
                >
                  Add New
                </Button>
              </Box>
              
              {profile.addresses.map((address: any) => (
                <Paper 
                  key={address.id} 
                  elevation={0} 
                  sx={{ 
                    p: 2, 
                    mb: 2, 
                    border: '1px solid', 
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1">
                      {address.name}
                      {address.isDefault && (
                        <Chip 
                          label="Default" 
                          size="small" 
                          color="primary" 
                          sx={{ ml: 1 }} 
                        />
                      )}
                    </Typography>
                    
                    <Button 
                      size="small" 
                      startIcon={<EditIcon />}
                    >
                      Edit
                    </Button>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary">
                    {address.street}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {address.city}, {address.state} {address.zip}
                  </Typography>
                </Paper>
              ))}
            </TabPanel>
            
            <TabPanel value={tabValue} index={2}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6">
                  Payment Methods
                </Typography>
                
                <Button 
                  variant="outlined" 
                  startIcon={<EditIcon />}
                  size="small"
                >
                  Add New
                </Button>
              </Box>
              
              {profile.paymentMethods.map((method: any) => (
                <Paper 
                  key={method.id} 
                  elevation={0} 
                  sx={{ 
                    p: 2, 
                    mb: 2, 
                    border: '1px solid', 
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1">
                      {method.type} ending in {method.last4}
                      {method.isDefault && (
                        <Chip 
                          label="Default" 
                          size="small" 
                          color="primary" 
                          sx={{ ml: 1 }} 
                        />
                      )}
                    </Typography>
                    
                    <Button 
                      size="small" 
                      startIcon={<EditIcon />}
                    >
                      Edit
                    </Button>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary">
                    Expires {method.expiry}
                  </Typography>
                </Paper>
              ))}
            </TabPanel>
            
            <TabPanel value={tabValue} index={3}>
              <Typography variant="h6" gutterBottom>
                Dietary Preferences
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                {profile.dietaryPreferences.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {profile.dietaryPreferences.map((pref: string, index: number) => (
                      <Chip 
                        key={index} 
                        label={pref} 
                        onDelete={() => {}} 
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No dietary preferences set.
                  </Typography>
                )}
                
                <Button 
                  variant="outlined" 
                  size="small" 
                  sx={{ mt: 2 }}
                >
                  Edit Preferences
                </Button>
              </Box>
              
              <Typography variant="h6" gutterBottom>
                Allergies
              </Typography>
              
              <Box>
                {profile.allergies.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {profile.allergies.map((allergy: string, index: number) => (
                      <Chip 
                        key={index} 
                        label={allergy} 
                        color="error" 
                        onDelete={() => {}} 
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No allergies set.
                  </Typography>
                )}
                
                <Button 
                  variant="outlined" 
                  size="small" 
                  sx={{ mt: 2 }}
                >
                  Edit Allergies
                </Button>
              </Box>
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ProfilePage;

import React, { useState, useEffect } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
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
  CircularProgress,
  Alert,
} from '@mui/material';
import { Check as CheckIcon } from '@mui/icons-material';
import { useCart } from '../contexts/CartContext';

const OrderConfirmationPage = () => {
  const { id } = useParams<{ id: string }>();
  const { clearCart } = useCart();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);

  // Mock order data - would come from API in real app
  useEffect(() => {
    // Clear the cart on successful order
    clearCart();
    
    // Simulate API call to get order details
    const timer = setTimeout(() => {
      try {
        // Mock order data
        setOrder({
          id: id || 'ORD-' + Math.floor(Math.random() * 10000),
          date: new Date().toLocaleDateString(),
          status: 'Confirmed',
          items: [
            {
              name: 'Custom Burrito Bowl with Grilled Chicken',
              price: 12.99,
              quantity: 2,
            },
            {
              name: 'Protein Plate with Steak',
              price: 14.99,
              quantity: 1,
            }
          ],
          subtotal: 40.97,
          tax: 3.28,
          deliveryFee: 4.99,
          total: 49.24,
          deliveryAddress: {
            name: 'John Doe',
            street: '123 Main St',
            city: 'Scottsdale',
            state: 'AZ',
            zip: '85251',
          },
          deliveryDate: 'Tuesday, Mar 26',
          paymentMethod: 'Visa ending in 1234',
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load order details. Please try again.');
        setLoading(false);
      }
    }, 1500);
    
    return () => clearTimeout(timer);
  }, [id, clearCart]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ mt: 2 }}>
          Loading order details...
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
        <Typography color="text.primary">Order Confirmation</Typography>
      </Breadcrumbs>
      
      <Paper 
        elevation={3} 
        sx={{ 
          p: 4, 
          borderRadius: 2,
          textAlign: 'center',
          mb: 4
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center',
            mb: 2
          }}
        >
          <Box 
            sx={{ 
              backgroundColor: 'success.main',
              borderRadius: '50%',
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2
            }}
          >
            <CheckIcon sx={{ color: 'white', fontSize: 40 }} />
          </Box>
        </Box>
        
        <Typography variant="h4" gutterBottom>
          Order Confirmed!
        </Typography>
        
        <Typography variant="body1" color="text.secondary" paragraph>
          Thank you for your order. Your order has been received and is being processed.
        </Typography>
        
        <Typography variant="h6" gutterBottom>
          Order #{order?.id}
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          Placed on {order?.date}
        </Typography>
      </Paper>
      
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="h5" gutterBottom>
            Order Details
          </Typography>
          
          <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Items
            </Typography>
            
            {order?.items.map((item: any, index: number) => (
              <Box key={index}>
                <Grid container spacing={2} sx={{ py: 1 }}>
                  <Grid item xs={8}>
                    <Typography variant="body1">
                      {item.name} x {item.quantity}
                    </Typography>
                  </Grid>
                  <Grid item xs={4} sx={{ textAlign: 'right' }}>
                    <Typography variant="body1">
                      ${(item.price * item.quantity).toFixed(2)}
                    </Typography>
                  </Grid>
                </Grid>
                {index < order.items.length - 1 && <Divider sx={{ my: 1 }} />}
              </Box>
            ))}
          </Paper>
          
          <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Delivery Information
            </Typography>
            
            <Typography variant="body1" gutterBottom>
              <strong>Delivery Date:</strong> {order?.deliveryDate}
            </Typography>
            
            <Typography variant="body1" gutterBottom>
              <strong>Address:</strong>
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              {order?.deliveryAddress.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {order?.deliveryAddress.street}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {order?.deliveryAddress.city}, {order?.deliveryAddress.state} {order?.deliveryAddress.zip}
            </Typography>
          </Paper>
          
          <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            
            <Typography variant="body1">
              {order?.paymentMethod}
            </Typography>
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Typography variant="h5" gutterBottom>
            Order Summary
          </Typography>
          
          <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Subtotal</Typography>
              <Typography variant="body1">${order?.subtotal.toFixed(2)}</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Tax</Typography>
              <Typography variant="body1">${order?.tax.toFixed(2)}</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Delivery Fee</Typography>
              <Typography variant="body1">${order?.deliveryFee.toFixed(2)}</Typography>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6">${order?.total.toFixed(2)}</Typography>
            </Box>
          </Paper>
          
          <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button 
              component={RouterLink} 
              to="/orders" 
              variant="contained" 
              fullWidth
            >
              View All Orders
            </Button>
            
            <Button 
              component={RouterLink} 
              to="/" 
              variant="outlined" 
              fullWidth
            >
              Return to Home
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default OrderConfirmationPage;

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
  Chip,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

// Order status chip component
const OrderStatusChip = ({ status }: { status: string }) => {
  let color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' = 'default';
  
  switch (status.toLowerCase()) {
    case 'pending':
      color = 'warning';
      break;
    case 'confirmed':
      color = 'info';
      break;
    case 'prepping':
      color = 'primary';
      break;
    case 'ready':
      color = 'secondary';
      break;
    case 'delivered':
      color = 'success';
      break;
    case 'cancelled':
      color = 'error';
      break;
    default:
      color = 'default';
  }
  
  return <Chip label={status} color={color} size="small" />;
};

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any>(null);

  // Get active step based on status
  const getActiveStep = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 0;
      case 'confirmed':
        return 1;
      case 'prepping':
        return 2;
      case 'ready':
        return 3;
      case 'delivered':
        return 4;
      case 'cancelled':
        return -1;
      default:
        return 0;
    }
  };

  // Mock order data - would come from API in real app
  useEffect(() => {
    // Simulate API call to get order details
    const timer = setTimeout(() => {
      try {
        // Mock order data
        setOrder({
          id: id || 'ORD-1234',
          date: '2025-03-22T14:30:00Z',
          status: 'Delivered',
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
          statusHistory: [
            {
              status: 'Pending',
              date: '2025-03-22T14:30:00Z',
            },
            {
              status: 'Confirmed',
              date: '2025-03-22T14:35:00Z',
            },
            {
              status: 'Prepping',
              date: '2025-03-22T15:00:00Z',
            },
            {
              status: 'Ready',
              date: '2025-03-22T16:30:00Z',
            },
            {
              status: 'Delivered',
              date: '2025-03-22T17:15:00Z',
            },
          ],
        });
        setLoading(false);
      } catch (err) {
        setError('Failed to load order details. Please try again.');
        setLoading(false);
      }
    }, 1500);
    
    return () => clearTimeout(timer);
  }, [id]);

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
          to="/orders" 
          variant="contained" 
          sx={{ mt: 3 }}
        >
          Return to Orders
        </Button>
      </Container>
    );
  }

  const activeStep = getActiveStep(order.status);

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Link component={RouterLink} to="/orders" color="inherit">
          Orders
        </Link>
        <Typography color="text.primary">Order #{order.id}</Typography>
      </Breadcrumbs>
      
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Order #{order.id}
        </Typography>
        <OrderStatusChip status={order.status} />
      </Box>
      
      <Typography variant="body2" color="text.secondary" paragraph>
        Placed on {new Date(order.date).toLocaleString()}
      </Typography>
      
      {order.status.toLowerCase() !== 'cancelled' && (
        <Paper elevation={1} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Order Status
          </Typography>
          
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 3 }}>
            <Step>
              <StepLabel>Order Placed</StepLabel>
            </Step>
            <Step>
              <StepLabel>Confirmed</StepLabel>
            </Step>
            <Step>
              <StepLabel>Prepping</StepLabel>
            </Step>
            <Step>
              <StepLabel>Ready</StepLabel>
            </Step>
            <Step>
              <StepLabel>Delivered</StepLabel>
            </Step>
          </Stepper>
          
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {activeStep === 4 
                ? 'Your order has been delivered. Enjoy your meal!' 
                : 'Your order is being processed. You will receive updates as your order progresses.'}
            </Typography>
          </Box>
        </Paper>
      )}
      
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Typography variant="h5" gutterBottom>
            Order Details
          </Typography>
          
          <Paper elevation={1} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Items
            </Typography>
            
            {order.items.map((item: any, index: number) => (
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
              <strong>Delivery Date:</strong> {order.deliveryDate}
            </Typography>
            
            <Typography variant="body1" gutterBottom>
              <strong>Address:</strong>
            </Typography>
            
            <Typography variant="body2" color="text.secondary">
              {order.deliveryAddress.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {order.deliveryAddress.street}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zip}
            </Typography>
          </Paper>
          
          <Paper elevation={1} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            
            <Typography variant="body1">
              {order.paymentMethod}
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
              <Typography variant="body1">${order.subtotal.toFixed(2)}</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Tax</Typography>
              <Typography variant="body1">${order.tax.toFixed(2)}</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body1">Delivery Fee</Typography>
              <Typography variant="body1">${order.deliveryFee.toFixed(2)}</Typography>
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="h6">Total</Typography>
              <Typography variant="h6">${order.total.toFixed(2)}</Typography>
            </Box>
          </Paper>
          
          <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button 
              component={RouterLink} 
              to="/orders" 
              variant="outlined" 
              fullWidth
            >
              Back to Orders
            </Button>
            
            <Button 
              component={RouterLink} 
              to="/meal-plans" 
              variant="contained" 
              fullWidth
            >
              Order Again
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default OrderDetailPage;

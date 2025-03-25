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
  CircularProgress,
  Alert,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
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

const OrderHistoryPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orders, setOrders] = useState<any[]>([]);

  // Mock order data - would come from API in real app
  useEffect(() => {
    // Simulate API call to get order history
    const timer = setTimeout(() => {
      try {
        // Mock orders data
        setOrders([
          {
            id: 'ORD-1234',
            date: '2025-03-22',
            status: 'Delivered',
            items: 3,
            total: 42.97,
          },
          {
            id: 'ORD-1235',
            date: '2025-03-15',
            status: 'Delivered',
            items: 2,
            total: 28.98,
          },
          {
            id: 'ORD-1236',
            date: '2025-03-08',
            status: 'Delivered',
            items: 4,
            total: 56.94,
          },
          {
            id: 'ORD-1237',
            date: '2025-03-01',
            status: 'Cancelled',
            items: 1,
            total: 14.99,
          },
        ]);
        setLoading(false);
      } catch (err) {
        setError('Failed to load order history. Please try again.');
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
          Loading order history...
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
        <Link component={RouterLink} to="/profile" color="inherit">
          Profile
        </Link>
        <Typography color="text.primary">Order History</Typography>
      </Breadcrumbs>
      
      <Typography variant="h4" gutterBottom>
        Order History
      </Typography>
      
      <Typography variant="body1" color="text.secondary" paragraph>
        View and track all your past orders.
      </Typography>
      
      {orders.length === 0 ? (
        <Paper 
          elevation={1} 
          sx={{ 
            p: 4, 
            borderRadius: 2,
            textAlign: 'center',
            mb: 4
          }}
        >
          <Typography variant="h6" gutterBottom>
            No Orders Yet
          </Typography>
          
          <Typography variant="body1" color="text.secondary" paragraph>
            You haven't placed any orders yet. Start by browsing our meal plans.
          </Typography>
          
          <Button 
            component={RouterLink} 
            to="/meal-plans" 
            variant="contained"
          >
            Browse Meal Plans
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2, mb: 4 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><Typography variant="subtitle2">Order ID</Typography></TableCell>
                <TableCell><Typography variant="subtitle2">Date</Typography></TableCell>
                <TableCell><Typography variant="subtitle2">Status</Typography></TableCell>
                <TableCell><Typography variant="subtitle2">Items</Typography></TableCell>
                <TableCell align="right"><Typography variant="subtitle2">Total</Typography></TableCell>
                <TableCell align="right"><Typography variant="subtitle2">Actions</Typography></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id} hover>
                  <TableCell>
                    <Typography variant="body2">{order.id}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(order.date).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <OrderStatusChip status={order.status} />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{order.items}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2">${order.total.toFixed(2)}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Button 
                      component={RouterLink} 
                      to={`/orders/${order.id}`} 
                      size="small"
                      variant="outlined"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Button 
          component={RouterLink} 
          to="/meal-plans" 
          variant="contained"
        >
          Order More Meals
        </Button>
      </Box>
    </Container>
  );
};

export default OrderHistoryPage;

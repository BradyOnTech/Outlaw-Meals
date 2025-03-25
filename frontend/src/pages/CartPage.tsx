import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Divider,
  IconButton,
  TextField,
  Card,
  CardMedia,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Alert,
  Collapse,
  Breadcrumbs,
  Link,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  Delete as DeleteIcon,
  ShoppingCart as CartIcon,
  ArrowForward as ArrowForwardIcon,
  LocalDining as LocalDiningIcon,
  KeyboardReturn as KeyboardReturnIcon,
} from '@mui/icons-material';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const CartPage = () => {
  const { items, updateItem, removeItem, clearCart, itemCount, subtotal } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoSuccess, setPromoSuccess] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  // Calculate tax (estimated)
  const taxRate = 0.0825; // 8.25%
  const taxAmount = subtotal * taxRate;
  
  // Delivery fee
  const deliveryFee = subtotal > 50 ? 0 : 4.99;
  
  // Calculate total
  const total = subtotal + taxAmount + deliveryFee - discount;

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItem(id, { quantity: newQuantity });
  };

  const handleRemoveItem = (id: string) => {
    removeItem(id);
  };

  const handleApplyPromoCode = () => {
    // Reset previous messages
    setPromoError(null);
    setPromoSuccess(null);
    
    // Simple promo code validation
    if (!promoCode) {
      setPromoError('Please enter a promo code');
      return;
    }
    
    // In a real app, this would validate against the backend
    if (promoCode.toUpperCase() === 'WELCOME10') {
      const discountAmount = subtotal * 0.1; // 10% discount
      setDiscount(discountAmount);
      setPromoSuccess('10% discount applied successfully!');
    } else if (promoCode.toUpperCase() === 'FREESHIP') {
      if (deliveryFee > 0) {
        setDiscount(deliveryFee);
        setPromoSuccess('Free shipping applied successfully!');
      } else {
        setPromoError('Free shipping already applied for orders over $50');
      }
    } else {
      setPromoError('Invalid promo code');
    }
  };

  const handleContinueShopping = () => {
    navigate('/meals');
  };

  const handleProceedToCheckout = () => {
    navigate('/checkout');
  };

  // If cart is empty, show empty state
  if (items.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <CartIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h4" gutterBottom>
            Your Cart is Empty
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Looks like you haven't added any meals to your cart yet.
          </Typography>
          <Button
            variant="contained"
            color="primary"
            size="large"
            startIcon={<LocalDiningIcon />}
            onClick={handleContinueShopping}
            sx={{ mt: 2 }}
          >
            Browse Meals
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Typography color="text.primary">Cart</Typography>
      </Breadcrumbs>

      <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
        Your Cart
      </Typography>
      
      <Grid container spacing={4}>
        {/* Cart Items */}
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            <List disablePadding>
              {items.map((item) => (
                <React.Fragment key={item.id}>
                  <ListItem sx={{ py: 2, px: 0 }}>
                    <Grid container spacing={2} alignItems="center">
                      {/* Item Image */}
                      <Grid item xs={3} sm={2}>
                        {item.image ? (
                          <Box
                            component="img"
                            src={item.image}
                            alt={item.name}
                            sx={{
                              width: '100%',
                              height: 70,
                              objectFit: 'cover',
                              borderRadius: 1,
                            }}
                          />
                        ) : (
                          <Box
                            sx={{
                              width: '100%',
                              height: 70,
                              bgcolor: 'grey.200',
                              borderRadius: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <LocalDiningIcon color="disabled" />
                          </Box>
                        )}
                      </Grid>
                      
                      {/* Item Details */}
                      <Grid item xs={9} sm={6}>
                        <Typography variant="subtitle1" fontWeight="medium">
                          {item.name}
                        </Typography>
                        {item.customizations && (
                          <Typography variant="body2" color="text.secondary">
                            Custom meal
                          </Typography>
                        )}
                        <Button
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleRemoveItem(item.id)}
                          sx={{ mt: 1, p: 0 }}
                        >
                          Remove
                        </Button>
                      </Grid>
                      
                      {/* Quantity Controls */}
                      <Grid item xs={6} sm={2}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <IconButton
                            size="small"
                            onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <RemoveIcon fontSize="small" />
                          </IconButton>
                          <TextField
                            value={item.quantity}
                            onChange={(e) => {
                              const value = parseInt(e.target.value);
                              if (!isNaN(value) && value > 0) {
                                handleQuantityChange(item.id, value);
                              }
                            }}
                            inputProps={{
                              min: 1,
                              style: { textAlign: 'center', width: '30px', padding: '4px' },
                            }}
                            variant="standard"
                          />
                          <IconButton
                            size="small"
                            onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Grid>
                      
                      {/* Price */}
                      <Grid item xs={6} sm={2} sx={{ textAlign: 'right' }}>
                        <Typography variant="subtitle1" fontWeight="medium">
                          ${(item.price * item.quantity).toFixed(2)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ${item.price.toFixed(2)} each
                        </Typography>
                      </Grid>
                    </Grid>
                  </ListItem>
                  <Divider />
                </React.Fragment>
              ))}
              
              {/* Continue Shopping Button */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 3 }}>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<KeyboardReturnIcon />}
                  onClick={handleContinueShopping}
                >
                  Continue Shopping
                </Button>
              </Box>
            </List>
          </Paper>
        </Grid>
        
        {/* Order Summary */}
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            
            <List disablePadding>
              <ListItem disablePadding sx={{ py: 1 }}>
                <ListItemText primary="Subtotal" />
                <Typography variant="body1">
                  ${subtotal.toFixed(2)}
                </Typography>
              </ListItem>
              
              <ListItem disablePadding sx={{ py: 1 }}>
                <ListItemText primary={`Tax (${(taxRate * 100).toFixed(2)}%)`} />
                <Typography variant="body1">
                  ${taxAmount.toFixed(2)}
                </Typography>
              </ListItem>
              
              <ListItem disablePadding sx={{ py: 1 }}>
                <ListItemText 
                  primary="Delivery Fee" 
                  secondary={subtotal > 50 ? "Free for orders over $50" : ""}
                />
                <Typography variant="body1">
                  ${deliveryFee.toFixed(2)}
                </Typography>
              </ListItem>
              
              {discount > 0 && (
                <ListItem disablePadding sx={{ py: 1 }}>
                  <ListItemText primary="Discount" />
                  <Typography variant="body1" color="error">
                    -${discount.toFixed(2)}
                  </Typography>
                </ListItem>
              )}
              
              <Divider sx={{ my: 2 }} />
              
              <ListItem disablePadding sx={{ py: 1 }}>
                <ListItemText primary="Total" primaryTypographyProps={{ fontWeight: 'bold' }} />
                <Typography variant="h6" fontWeight="bold">
                  ${total.toFixed(2)}
                </Typography>
              </ListItem>
            </List>
            
            {/* Promo Code */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                Promo Code
              </Typography>
              <Box sx={{ display: 'flex', mb: 1 }}>
                <TextField
                  size="small"
                  placeholder="Enter code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  fullWidth
                  error={!!promoError}
                  sx={{ mr: 1 }}
                />
                <Button
                  variant="outlined"
                  onClick={handleApplyPromoCode}
                >
                  Apply
                </Button>
              </Box>
              
              <Collapse in={!!promoError || !!promoSuccess}>
                {promoError && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {promoError}
                  </Alert>
                )}
                {promoSuccess && (
                  <Alert severity="success" sx={{ mb: 2 }}>
                    {promoSuccess}
                  </Alert>
                )}
              </Collapse>
            </Box>
            
            {/* Checkout Button */}
            <Button
              variant="contained"
              color="secondary"
              size="large"
              fullWidth
              startIcon={<ArrowForwardIcon />}
              onClick={handleProceedToCheckout}
              sx={{ mt: 3 }}
            >
              Proceed to Checkout
            </Button>
            
            {!isAuthenticated && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                You'll have the option to checkout as a guest or create an account.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CartPage;

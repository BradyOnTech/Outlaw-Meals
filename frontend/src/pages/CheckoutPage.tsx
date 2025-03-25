import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Grid,
  Paper,
  Button,
  Divider,
  TextField,
  FormControl,
  FormControlLabel,
  RadioGroup,
  Radio,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
  Alert,
  CircularProgress,
  Breadcrumbs,
  Link,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Check as CheckIcon,
  CreditCard as CreditCardIcon,
  LocalShipping as LocalShippingIcon,
  Person as PersonIcon,
  Payment as PaymentIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

// Mock payment method component
// In a real app, this would be replaced with Stripe Elements or another payment processor
const PaymentMethodForm = ({ onChange }: { onChange: (isValid: boolean) => void }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [saveCard, setSaveCard] = useState(false);

  // Validate card details
  useEffect(() => {
    const isCardNumberValid = cardNumber.replace(/\s/g, '').length === 16;
    const isCardNameValid = cardName.trim().length > 0;
    const isExpiryValid = /^\d{2}\/\d{2}$/.test(expiry);
    const isCvcValid = /^\d{3,4}$/.test(cvc);
    
    onChange(isCardNumberValid && isCardNameValid && isExpiryValid && isCvcValid);
  }, [cardNumber, cardName, expiry, cvc, onChange]);

  // Format card number with spaces
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\s/g, '');
    if (!/^\d*$/.test(value)) return;
    
    // Format with spaces every 4 digits
    let formatted = '';
    for (let i = 0; i < value.length && i < 16; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += ' ';
      }
      formatted += value[i];
    }
    
    setCardNumber(formatted);
  };

  // Format expiry date
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 2) {
      setExpiry(value);
    } else if (value.length <= 4) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Payment Method
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <TextField
            label="Card Number"
            fullWidth
            value={cardNumber}
            onChange={handleCardNumberChange}
            placeholder="1234 5678 9012 3456"
            inputProps={{ maxLength: 19 }}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            label="Name on Card"
            fullWidth
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={6}>
          <TextField
            label="Expiry Date"
            fullWidth
            value={expiry}
            onChange={handleExpiryChange}
            placeholder="MM/YY"
            inputProps={{ maxLength: 5 }}
            required
          />
        </Grid>
        
        <Grid item xs={6}>
          <TextField
            label="CVC"
            fullWidth
            value={cvc}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '');
              if (value.length <= 4) {
                setCvc(value);
              }
            }}
            placeholder="123"
            inputProps={{ maxLength: 4 }}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={saveCard}
                onChange={(e) => setSaveCard(e.target.checked)}
                color="primary"
              />
            }
            label="Save this card for future orders"
          />
        </Grid>
      </Grid>
    </Box>
  );
};

// Shipping information form
const ShippingForm = ({ onChange }: { onChange: (isValid: boolean) => void }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Validate shipping details
  useEffect(() => {
    const isFirstNameValid = firstName.trim().length > 0;
    const isLastNameValid = lastName.trim().length > 0;
    const isAddress1Valid = address1.trim().length > 0;
    const isCityValid = city.trim().length > 0;
    const isStateValid = state.trim().length > 0;
    const isZipCodeValid = /^\d{5}(-\d{4})?$/.test(zipCode);
    const isPhoneValid = /^\d{10}$/.test(phone.replace(/\D/g, ''));
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    
    onChange(
      isFirstNameValid && 
      isLastNameValid && 
      isAddress1Valid && 
      isCityValid && 
      isStateValid && 
      isZipCodeValid && 
      isPhoneValid && 
      isEmailValid
    );
  }, [firstName, lastName, address1, city, state, zipCode, phone, email, onChange]);

  // Format phone number
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      let formatted = '';
      if (value.length > 0) {
        formatted += `(${value.slice(0, 3)}`;
        if (value.length > 3) {
          formatted += `) ${value.slice(3, 6)}`;
          if (value.length > 6) {
            formatted += `-${value.slice(6)}`;
          }
        }
      }
      setPhone(formatted || value);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Shipping Information
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6}>
          <TextField
            label="First Name"
            fullWidth
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            label="Last Name"
            fullWidth
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            label="Address Line 1"
            fullWidth
            value={address1}
            onChange={(e) => setAddress1(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={12}>
          <TextField
            label="Address Line 2"
            fullWidth
            value={address2}
            onChange={(e) => setAddress2(e.target.value)}
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            label="City"
            fullWidth
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={12} sm={3}>
          <TextField
            label="State"
            fullWidth
            value={state}
            onChange={(e) => setState(e.target.value)}
            required
          />
        </Grid>
        
        <Grid item xs={12} sm={3}>
          <TextField
            label="Zip Code"
            fullWidth
            value={zipCode}
            onChange={(e) => {
              const value = e.target.value.replace(/[^\d-]/g, '');
              setZipCode(value);
            }}
            required
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            label="Phone Number"
            fullWidth
            value={phone}
            onChange={handlePhoneChange}
            placeholder="(123) 456-7890"
            required
          />
        </Grid>
        
        <Grid item xs={12} sm={6}>
          <TextField
            label="Email"
            fullWidth
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Grid>
      </Grid>
    </Box>
  );
};

// Delivery options form
const DeliveryOptionsForm = ({ onChange }: { onChange: (isValid: boolean) => void }) => {
  const [deliveryOption, setDeliveryOption] = useState('standard');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');

  // Always valid since we have defaults
  useEffect(() => {
    onChange(true);
  }, [deliveryOption, onChange]);

  // Define a type for delivery date options
  type DeliveryDateOption = {
    value: string;
    label: string;
  };

  // Get available delivery dates (next 7 days, excluding today)
  const getDeliveryDates = (): DeliveryDateOption[] => {
    const dates: DeliveryDateOption[] = [];
    const today = new Date();
    
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      // Skip Sundays (no delivery)
      if (date.getDay() === 0) continue;
      
      const formattedDate = date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      });
      
      dates.push({
        value: formattedDate,
        label: formattedDate,
      });
    }
    
    return dates;
  };

  const deliveryDates = getDeliveryDates();
  
  // Set default delivery date if not set
  useEffect(() => {
    if (!deliveryDate && deliveryDates.length > 0) {
      setDeliveryDate(deliveryDates[0].value);
    }
  }, [deliveryDates]);

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Delivery Options
      </Typography>
      
      <FormControl component="fieldset" sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          Delivery Method
        </Typography>
        <RadioGroup
          value={deliveryOption}
          onChange={(e) => setDeliveryOption(e.target.value)}
        >
          <FormControlLabel
            value="standard"
            control={<Radio />}
            label={
              <Box>
                <Typography variant="body1">Standard Delivery</Typography>
                <Typography variant="body2" color="text.secondary">
                  $4.99 (Free for orders over $50)
                </Typography>
              </Box>
            }
          />
          <FormControlLabel
            value="express"
            control={<Radio />}
            label={
              <Box>
                <Typography variant="body1">Express Delivery</Typography>
                <Typography variant="body2" color="text.secondary">
                  $9.99 - Same day delivery for orders placed before 11am
                </Typography>
              </Box>
            }
          />
        </RadioGroup>
      </FormControl>
      
      <FormControl fullWidth sx={{ mb: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          Delivery Date
        </Typography>
        <RadioGroup
          value={deliveryDate}
          onChange={(e) => setDeliveryDate(e.target.value)}
        >
          {deliveryDates.map((date) => (
            <FormControlLabel
              key={date.value}
              value={date.value}
              control={<Radio />}
              label={date.label}
            />
          ))}
        </RadioGroup>
      </FormControl>
      
      <TextField
        label="Delivery Instructions (Optional)"
        fullWidth
        multiline
        rows={3}
        value={deliveryInstructions}
        onChange={(e) => setDeliveryInstructions(e.target.value)}
        placeholder="E.g., Leave at the door, gate code, etc."
        sx={{ mb: 2 }}
      />
    </Box>
  );
};

// Order review component
const OrderReview = ({ subtotal, tax, deliveryFee, discount, total }: {
  subtotal: number;
  tax: number;
  deliveryFee: number;
  discount: number;
  total: number;
}) => {
  const { items } = useCart();
  
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Order Review
      </Typography>
      
      <List disablePadding>
        {items.map((item) => (
          <ListItem key={item.id} sx={{ py: 1, px: 0 }}>
            <ListItemText
              primary={item.name}
              secondary={`Quantity: ${item.quantity}`}
            />
            <Typography variant="body2">
              ${(item.price * item.quantity).toFixed(2)}
            </Typography>
          </ListItem>
        ))}
        
        <Divider sx={{ my: 2 }} />
        
        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Subtotal" />
          <Typography variant="body1">
            ${subtotal.toFixed(2)}
          </Typography>
        </ListItem>
        
        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Tax" />
          <Typography variant="body1">
            ${tax.toFixed(2)}
          </Typography>
        </ListItem>
        
        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Delivery Fee" />
          <Typography variant="body1">
            ${deliveryFee.toFixed(2)}
          </Typography>
        </ListItem>
        
        {discount > 0 && (
          <ListItem sx={{ py: 1, px: 0 }}>
            <ListItemText primary="Discount" />
            <Typography variant="body1" color="error">
              -${discount.toFixed(2)}
            </Typography>
          </ListItem>
        )}
        
        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText primary="Total" />
          <Typography variant="h6" fontWeight="bold">
            ${total.toFixed(2)}
          </Typography>
        </ListItem>
      </List>
    </Box>
  );
};

// Main checkout page component
const CheckoutPage = () => {
  const { items, subtotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(0);
  const [isShippingValid, setIsShippingValid] = useState(false);
  const [isDeliveryValid, setIsDeliveryValid] = useState(false);
  const [isPaymentValid, setIsPaymentValid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderComplete, setOrderComplete] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  
  // Redirect to cart if no items
  useEffect(() => {
    if (items.length === 0 && !orderComplete) {
      navigate('/cart');
    }
  }, [items, navigate, orderComplete]);
  
  // Calculate order totals
  const taxRate = 0.0825; // 8.25%
  const taxAmount = subtotal * taxRate;
  const deliveryFee = subtotal > 50 ? 0 : 4.99;
  const discount = 0; // No discount by default
  const total = subtotal + taxAmount + deliveryFee - discount;
  
  // Steps for the checkout process
  const steps = ['Shipping', 'Delivery', 'Payment', 'Review'];
  
  // Check if the current step is valid
  const isStepValid = (step: number) => {
    switch (step) {
      case 0:
        return isShippingValid;
      case 1:
        return isDeliveryValid;
      case 2:
        return isPaymentValid;
      case 3:
        return true; // Review is always valid
      default:
        return false;
    }
  };
  
  // Handle navigation between steps
  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      handlePlaceOrder();
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };
  
  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };
  
  // Handle order placement
  const handlePlaceOrder = () => {
    setLoading(true);
    setError(null);
    
    // Simulate API call
    setTimeout(() => {
      try {
        // Generate a random order ID
        const newOrderId = `ORD-${Math.floor(Math.random() * 1000000)}`;
        setOrderId(newOrderId);
        setOrderComplete(true);
        clearCart();
        setLoading(false);
      } catch (err) {
        setError('There was an error processing your order. Please try again.');
        setLoading(false);
      }
    }, 2000);
  };
  
  // Render the current step content
  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <ShippingForm onChange={setIsShippingValid} />;
      case 1:
        return <DeliveryOptionsForm onChange={setIsDeliveryValid} />;
      case 2:
        return <PaymentMethodForm onChange={setIsPaymentValid} />;
      case 3:
        return (
          <OrderReview
            subtotal={subtotal}
            tax={taxAmount}
            deliveryFee={deliveryFee}
            discount={discount}
            total={total}
          />
        );
      default:
        return 'Unknown step';
    }
  };
  
  // If order is complete, show confirmation
  if (orderComplete) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <Box
              sx={{
                bgcolor: 'success.main',
                borderRadius: '50%',
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <CheckIcon sx={{ fontSize: 40, color: 'white' }} />
            </Box>
          </Box>
          
          <Typography variant="h3" gutterBottom>
            Order Confirmed!
          </Typography>
          
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Thank you for your order
          </Typography>
          
          <Typography variant="body1" paragraph>
            Your order number is <strong>{orderId}</strong>
          </Typography>
          
          <Typography variant="body1" paragraph>
            We've sent a confirmation email with your order details.
          </Typography>
          
          <Typography variant="body1" paragraph>
            You can track your order status in your account dashboard.
          </Typography>
          
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={() => navigate('/')}
            sx={{ mt: 4 }}
          >
            Return to Home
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
        <Link component={RouterLink} to="/cart" color="inherit">
          Cart
        </Link>
        <Typography color="text.primary">Checkout</Typography>
      </Breadcrumbs>
      
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Playfair Display' }}>
        Checkout
      </Typography>
      
      {/* Error message */}
      {error && (
        <Alert severity="error" sx={{ mb: 4 }}>
          {error}
        </Alert>
      )}
      
      {/* Checkout process */}
      <Grid container spacing={4}>
        {/* Main checkout form */}
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
            {/* Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
            
            {/* Step content */}
            <Box sx={{ mt: 4, mb: 4 }}>
              {getStepContent(activeStep)}
            </Box>
            
            {/* Navigation buttons */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
              <Button
                color="inherit"
                disabled={activeStep === 0 || loading}
                onClick={handleBack}
                startIcon={<ArrowBackIcon />}
              >
                Back
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={handleNext}
                endIcon={activeStep === steps.length - 1 ? undefined : <ArrowForwardIcon />}
                disabled={!isStepValid(activeStep) || loading}
                startIcon={activeStep === steps.length - 1 ? <PaymentIcon /> : undefined}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : activeStep === steps.length - 1 ? (
                  'Place Order'
                ) : (
                  'Next'
                )}
              </Button>
            </Box>
          </Paper>
        </Grid>
        
        {/* Order summary */}
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 2, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            
            <List disablePadding>
              <ListItem disablePadding sx={{ py: 1 }}>
                <ListItemText primary={`Items (${items.length})`} />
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
            
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary" paragraph>
                By placing your order, you agree to our Terms of Service and Privacy Policy.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CheckoutPage;

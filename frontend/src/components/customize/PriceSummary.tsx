import React from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Button,
  TextField,
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Remove as RemoveIcon,
  ShoppingCart as CartIcon,
} from '@mui/icons-material';

interface PriceItem {
  name: string;
  price: number;
  quantity?: number;
}

interface PriceSummaryProps {
  baseItem: PriceItem;
  additionalItems: PriceItem[];
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  onAddToCart: () => void;
  isLoading?: boolean;
}

const PriceSummary: React.FC<PriceSummaryProps> = ({
  baseItem,
  additionalItems,
  quantity,
  onQuantityChange,
  onAddToCart,
  isLoading = false,
}) => {
  const handleQuantityChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(event.target.value);
    if (!isNaN(value) && value > 0) {
      onQuantityChange(value);
    }
  };

  const incrementQuantity = () => {
    onQuantityChange(quantity + 1);
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  // Calculate subtotal
  const itemsTotal = baseItem.price + additionalItems.reduce((sum, item) => sum + item.price, 0);
  const subtotal = itemsTotal * quantity;

  return (
    <Paper elevation={2} sx={{ p: 3, borderRadius: 2 }}>
      <Typography variant="h6" gutterBottom>
        Order Summary
      </Typography>

      <List disablePadding>
        {/* Base item */}
        <ListItem disablePadding sx={{ py: 1 }}>
          <ListItemText
            primary={baseItem.name}
            primaryTypographyProps={{ fontWeight: 'medium' }}
          />
          <Typography variant="body2">
            ${baseItem.price.toFixed(2)}
          </Typography>
        </ListItem>

        {/* Additional items */}
        {additionalItems.map((item, index) => (
          <ListItem key={index} disablePadding sx={{ py: 1 }}>
            <ListItemText
              primary={item.name}
              primaryTypographyProps={{ variant: 'body2' }}
              secondary={item.quantity && item.quantity > 1 ? `Qty: ${item.quantity}` : undefined}
            />
            <Typography variant="body2">
              ${item.price.toFixed(2)}
            </Typography>
          </ListItem>
        ))}

        <Divider sx={{ my: 2 }} />

        {/* Item total */}
        <ListItem disablePadding sx={{ py: 1 }}>
          <ListItemText
            primary="Item Total"
            primaryTypographyProps={{ fontWeight: 'medium' }}
          />
          <Typography variant="body2" fontWeight="medium">
            ${itemsTotal.toFixed(2)}
          </Typography>
        </ListItem>

        {/* Quantity selector */}
        <ListItem disablePadding sx={{ py: 2 }}>
          <ListItemText
            primary="Quantity"
            primaryTypographyProps={{ fontWeight: 'medium' }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton 
              size="small" 
              onClick={decrementQuantity}
              disabled={quantity <= 1 || isLoading}
            >
              <RemoveIcon fontSize="small" />
            </IconButton>
            <TextField
              value={quantity}
              onChange={handleQuantityChange}
              disabled={isLoading}
              inputProps={{ 
                min: 1, 
                style: { 
                  textAlign: 'center',
                  width: '30px',
                  padding: '4px'
                } 
              }}
              variant="standard"
            />
            <IconButton 
              size="small" 
              onClick={incrementQuantity}
              disabled={isLoading}
            >
              <AddIcon fontSize="small" />
            </IconButton>
          </Box>
        </ListItem>

        <Divider sx={{ my: 1 }} />

        {/* Subtotal */}
        <ListItem disablePadding sx={{ py: 1 }}>
          <ListItemText
            primary="Subtotal"
            primaryTypographyProps={{ fontWeight: 'bold' }}
          />
          <Typography variant="h6" color="primary" fontWeight="bold">
            ${subtotal.toFixed(2)}
          </Typography>
        </ListItem>
      </List>

      <Button
        variant="contained"
        color="secondary"
        fullWidth
        size="large"
        startIcon={<CartIcon />}
        onClick={onAddToCart}
        disabled={isLoading}
        sx={{ mt: 3 }}
      >
        Add to Cart
      </Button>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, textAlign: 'center' }}>
        Taxes and delivery fees calculated at checkout
      </Typography>
    </Paper>
  );
};

export default PriceSummary;

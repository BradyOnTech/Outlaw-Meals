import { Routes, Route } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { useTheme } from './contexts/ThemeContext';
import { CartProvider } from './contexts/CartContext';
import ScrollToTop from './components/utils/ScrollToTop';
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import MealPlansPage from './pages/MealPlansPage';
import MealDetailPage from './pages/MealDetailPage';
import CustomizeMealPage from './pages/CustomizeMealPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderDetailPage from './pages/OrderDetailPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  const { theme } = useTheme();

  return (
    <>
      <CssBaseline />
      <div className="app" style={{ backgroundColor: theme.palette.background.default }}>
        <CartProvider>
          <ScrollToTop />
          <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="meal-plans" element={<MealPlansPage />} />
            <Route path="meals/:slug" element={<MealDetailPage />} />
            <Route path="customize" element={<CustomizeMealPage />} />
            <Route path="customize/:baseId" element={<CustomizeMealPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order-confirmation/:id" element={<OrderConfirmationPage />} />
            
            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="profile" element={<ProfilePage />} />
              <Route path="orders" element={<OrderHistoryPage />} />
              <Route path="orders/:id" element={<OrderDetailPage />} />
            </Route>
            
            {/* Auth routes */}
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            
            {/* 404 route */}
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          </Routes>
        </CartProvider>
      </div>
    </>
  );
}

export default App;

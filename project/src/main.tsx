import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './contexts/CartContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import App from './App';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Register from './pages/Register';
import RegisterConfirm from './pages/RegisterConfirm';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import EmailVerified from './pages/EmailVerified';
import Dashboard from './pages/Dashboard';
import CartPage from './pages/CartPage';
import './index.css';
import ResetPasswordConfirm from './pages/ResetPasswordConfirm';
import OrderDetails from './pages/OrderDetails';
import PaymentPage from './pages/PaymentPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';

const router = createBrowserRouter([
  {
    path: '/reset-password/confirm',
    element: <ResetPasswordConfirm />,
  },
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/welcome',
    element: <Welcome />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/register/confirm',
    element: <RegisterConfirm />,
  },
  {
    path: '/reset-password',
    element: <ResetPassword />,
  },
  {
    path: '/verify-email',
    element: <VerifyEmail />,
  },
  {
    path: '/email-verified',
    element: <EmailVerified />,
  },
  {
    path: '/dashboard',
    element: <Dashboard />,
  },
  {
    path: '/cart',
    element: <CartPage />,
  },
  {
    path: '/orders/:orderId',
    element: <OrderDetails />,
  },
  {
    path: '/checkout',
    element: <PaymentPage />,
  },
  {
    path: '/order-confirmation/:orderId',
    element: <OrderConfirmationPage />,
  },
]);

const root = createRoot(document.getElementById('root')!);

root.render(
  <StrictMode>
    <CartProvider>
      <FavoritesProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </FavoritesProvider>
    </CartProvider>
  </StrictMode>
);
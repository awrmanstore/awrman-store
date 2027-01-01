import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/store/Home";
import Products from "./pages/store/Products";
import Categories from "./pages/store/Categories";
import ProductDetails from "./pages/store/ProductDetails";
import Cart from "./pages/store/Cart";
import Checkout from "./pages/store/Checkout";
import OrderConfirmation from "./pages/store/OrderConfirmation";
import About from "./pages/store/About";
import Contact from "./pages/store/Contact";
import FAQ from "./pages/store/FAQ";
import PrivacyPolicy from "./pages/store/PrivacyPolicy";
import Terms from "./pages/store/Terms";
import ShippingPolicy from "./pages/store/ShippingPolicy";
import ReturnPolicy from "./pages/store/ReturnPolicy";
import TrackOrder from "./pages/store/TrackOrder";

import AdminLayout from "./components/layout/AdminLayout";
import AdminRoute from "./components/layout/AdminRoute";

import Dashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminCategories from "./pages/admin/Categories";
import AdminOrders from "./pages/admin/Orders";
import AdminOrderDetails from "./pages/admin/OrderDetails";
import AdminCustomers from "./pages/admin/Customers";
import AdminShipping from "./pages/admin/Shipping";

import AdminLogin from "./pages/auth/AdminLogin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* واجهة المتجر */}
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/shipping-policy" element={<ShippingPolicy />} />
        <Route path="/return-policy" element={<ReturnPolicy />} />
        <Route path="/track-order" element={<TrackOrder />} />

        {/* تسجيل دخول الإدارة */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* لوحة التحكم المحمية */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetails />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="shipping" element={<AdminShipping />} />
        </Route>

        {/* صفحة غير موجودة */}
        <Route
          path="*"
          element={
            <div
              dir="rtl"
              className="flex min-h-screen items-center justify-center bg-[#F5F0E7] text-[#10251C]"
            >
              <div className="text-center">
                <h1 className="mb-3 font-serif text-6xl font-bold">404</h1>
                <p className="text-lg">الصفحة غير موجودة</p>
                <a
                  href="/"
                  className="mt-6 inline-block rounded bg-[#10251C] px-6 py-3 text-white"
                >
                  العودة إلى المتجر
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

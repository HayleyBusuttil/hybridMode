
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

import { CartProvider } from "./lib/cart";
import { SessionProvider } from "./lib/session";

import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/shop/Navbar";

import { ParticipantLogin } from "./pages/ParticipantLogin";
import { Home } from "./pages/Home";
import { Shop } from "./pages/Shop";
import { ProductDetails } from "./pages/ProductDetails";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { OrderConfirmation } from "./pages/OrderConfirmation";
import { InteractionTracker } from "./components/InteractionTracker";
import { InteractionSync } from "./components/InteractionSync";
import { AdaptivePrompt } from "./components/hybrid/AdaptivePrompt";
import { GuidanceProvider } from "./lib/guidance";

function ShopLayout() {
  return (
    <GuidanceProvider>
      <InteractionTracker />
      <InteractionSync />
      <Navbar />
      <Outlet />
      <AdaptivePrompt />
    </GuidanceProvider>
  );
}

function App() {
  return (
    <SessionProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/login"
              element={<ParticipantLogin />}
            />

            <Route element={<ProtectedRoute />}>
              <Route element={<ShopLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/shop" element={<Shop />} />
                <Route
                  path="/product/:id"
                  element={<ProductDetails />}
                />
                <Route path="/cart" element={<Cart />} />
                <Route
                  path="/checkout"
                  element={<Checkout />}
                />
                <Route
                  path="/order-confirmation"
                  element={<OrderConfirmation />}
                />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </SessionProvider>
  );
}

export default App;

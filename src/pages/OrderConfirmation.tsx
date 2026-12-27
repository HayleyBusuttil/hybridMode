import { Link, useLocation } from "react-router-dom";
import type { CartItem } from "../lib/cart";
import { formatPrice } from "../data/products";
import "./OrderConfirmation.css";

type OrderDetails = {
  orderNumber: string;
  customerName: string;
  email: string;
  items: CartItem[];
  total: number;
};

export function OrderConfirmation() {
  const location = useLocation();
  const order = location.state as OrderDetails | null;

  return (
    <main className="order-confirmation-page">
      <section className="order-confirmation-card">
        <div className="order-confirmation-icon" aria-hidden="true">
          <i className="bi bi-check2"></i>
        </div>

        <p className="order-confirmation-kicker">Order complete</p>
        <h1>Thank you for your order{order?.customerName ? `, ${order.customerName}` : ""}.</h1>
        <p className="order-confirmation-message">
          Your MODE order has been received. This is a research prototype, so
          no payment or purchase has been made.
        </p>

        {order ? (
          <div className="order-confirmation-summary">
            <div className="order-confirmation-meta">
              <span>Order reference</span>
              <strong>{order.orderNumber}</strong>
            </div>

            <div className="order-confirmation-meta">
              <span>Confirmation sent to</span>
              <strong>{order.email}</strong>
            </div>

            <div className="order-confirmation-items">
              {order.items.map((item) => (
                <div
                  className="order-confirmation-item"
                  key={`${item.product.id}-${item.size}`}
                >
                  <img src={item.product.image} alt="" />
                  <div>
                    <strong>{item.product.name}</strong>
                    <span>
                      Size {item.size} · Qty {item.quantity}
                    </span>
                  </div>
                  <b>{formatPrice(item.product.price * item.quantity)}</b>
                </div>
              ))}
            </div>

            <div className="order-confirmation-total">
              <span>Total</span>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </div>
        ) : (
          <p className="order-confirmation-message">
            Your order has been completed. You can continue browsing the MODE
            collection.
          </p>
        )}

        <div className="order-confirmation-actions">
          <Link to="/shop" className="order-primary-action">
            Continue Shopping
          </Link>
          <Link to="/" className="order-secondary-action">
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}

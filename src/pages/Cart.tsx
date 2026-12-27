
import { Link } from "react-router-dom";

import { useCart } from "../lib/cart";
import { formatPrice } from "../data/products";
import { useInteractionLogger } from "../hooks/useInteractionLogger";

import "./Cart.css";

export function Cart() {
  const {
    items,
    subtotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const { logEvent } = useInteractionLogger();

  // Remove a selected product/size from the cart
  function handleRemove(
    productId: number,
    size: string
  ) {
    removeFromCart(productId, size);

    logEvent("remove_from_cart", {
      productId,
      details: {
        size,
      },
    });
  }

  // Increase or decrease item quantity
  function handleQuantityChange(
    productId: number,
    size: string,
    previousQuantity: number,
    newQuantity: number
  ) {
    updateQuantity(productId, size, newQuantity);

    // Quantity reaching zero removes the item
    if (newQuantity <= 0) {
      logEvent("remove_from_cart", {
        productId,
        details: {
          size,
          previousQuantity,
          reason: "quantity_reduced_to_zero",
        },
      });

      return;
    }

    logEvent("quantity_changed", {
      productId,
      details: {
        size,
        previousQuantity,
        newQuantity,
      },
    });
  }

  if (items.length === 0) {
    return (
      <main className="cart-empty">
        <i
          className="bi bi-bag"
          aria-hidden="true"
        ></i>

        <h1>Your bag is empty</h1>

        <p>
          You haven't added any products yet.
        </p>

        <Link
          to="/shop"
          className="cart-shop-button"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-heading">
        <p className="cart-label">YOUR BAG</p>

        <h1>Shopping Cart</h1>
      </div>

      <div className="cart-layout">
        {/* Cart items */}
        <section className="cart-items">
          {items.map((item) => (
            <article
              className="cart-item"
              key={`${item.product.id}-${item.size}`}
            >
              {/* Product image */}
              <Link
                to={`/product/${item.product.id}`}
                className="cart-image-wrapper"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  className="cart-image"
                />
              </Link>

              {/* Product information */}
              <div className="cart-item-info">
                <div>
                  <p className="cart-item-meta">
                    {item.product.gender} ·{" "}
                    {item.product.type}
                  </p>

                  <Link
                    to={`/product/${item.product.id}`}
                    className="cart-item-name"
                  >
                    {item.product.name}
                  </Link>

                  <p className="cart-size">
                    Size: {item.size}
                  </p>
                </div>

                {/* Quantity and remove controls */}
                <div className="cart-item-bottom">
                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.product.name}`}
                      onClick={() =>
                        handleQuantityChange(
                          item.product.id,
                          item.size,
                          item.quantity,
                          item.quantity - 1
                        )
                      }
                    >
                      <i className="bi bi-dash"></i>
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.product.name}`}
                      onClick={() =>
                        handleQuantityChange(
                          item.product.id,
                          item.size,
                          item.quantity,
                          item.quantity + 1
                        )
                      }
                    >
                      <i className="bi bi-plus"></i>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="cart-remove"
                    onClick={() =>
                      handleRemove(
                        item.product.id,
                        item.size
                      )
                    }
                  >
                    <i className="bi bi-trash3"></i>
                    Remove
                  </button>
                </div>
              </div>

              {/* Item total */}
              <div className="cart-item-price">
                {formatPrice(
                  item.product.price * item.quantity
                )}
              </div>
            </article>
          ))}
        </section>

        {/* Order summary */}
        <aside className="cart-summary">
          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="summary-row">
            <span>Delivery</span>
            <span>Free</span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <Link
            to="/checkout"
            className="checkout-button"
          >
            Proceed to Checkout
            <i className="bi bi-arrow-right"></i>
          </Link>

          <Link
            to="/shop"
            className="continue-shopping"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}

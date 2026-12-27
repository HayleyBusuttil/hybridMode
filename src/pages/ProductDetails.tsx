import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { productById, formatPrice } from "../data/products";
import "./ProductDetails.css";
import { useCart } from "../lib/cart";
import { InfoTip } from "../components/hybrid/InfoTip";
import { useInteractionLogger } from "../hooks/useInteractionLogger";

const SIZE_HELP = {
  shoes: "Sizes are UK sizes. If you are between two sizes, choose the larger one.",
  waist: "Sizes are waist measurements in inches. If you are between two sizes, choose the larger one.",
  clothing: "Sizes run from XS (extra small) to XL (extra large). If you usually wear a medium, choose M.",
  oneSize: "This item comes in one size, so just select One Size to continue.",
};

function sizeKind(sizes: string[]): keyof typeof SIZE_HELP {
  if (sizes[0].startsWith("UK")) return "shoes";
  if (sizes.includes("One Size")) return "oneSize";
  return sizes.includes("M") ? "clothing" : "waist";
}

export function ProductDetails() {
  const { id } = useParams();
  const product = productById.get(Number(id));

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [addedMessage, setAddedMessage] = useState("");
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addToCart } = useCart();

  const { logEvent } = useInteractionLogger();
  const productId = product?.id;

  useEffect(() => {
    return () => {
      if (feedbackTimer.current) {
        clearTimeout(feedbackTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (productId === undefined) return;

    logEvent("product_view", {
      productId,
    });
  }, [productId, logEvent]);

  if (!product) {
    return (
      <main className="product-not-found">
        <h1>Product not found</h1>

        <Link to="/shop">Back to Shop</Link>
      </main>
    );
  }
  return (
    <main className="product-details-page">
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/shop">Shop</Link>
        <span>/</span>
        <span>{product.type}</span>
      </div>

      <section className="product-details">
        <div className="product-details-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details-info">
          <p className="product-details-category">
            {product.gender} · {product.type}
          </p>

          <h1>{product.name}</h1>

          <div className="product-details-rating">
            ★ {product.rating}
            <span>({product.reviewCount} reviews)</span>
          </div>

          <p className="product-details-price">{formatPrice(product.price)}</p>

          <p className="product-details-description">{product.description}</p>

          <div className="product-detail-row">
            <span>Colour</span>

            <strong>{product.baseColour}</strong>
          </div>

          <div className="product-sizes">
            <div className="size-heading">
              <p>Select size</p>
              <InfoTip name="size_help" label="Help with sizes">
                {SIZE_HELP[sizeKind(product.sizes)]}
              </InfoTip>
            </div>

            <div className="size-options">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={
                    selectedSize === size
                      ? "size-button selected"
                      : "size-button"
                  }
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="quantity-section">
            <p>Quantity</p>

            <div className="quantity-control">
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
              >
                −
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
              >
                +
              </button>
            </div>
          </div>

          <button
            className="product-add-cart"
            disabled={!selectedSize}
            onClick={() => {
              if (!selectedSize) return;

              addToCart(product, quantity, selectedSize);

              logEvent("add_to_cart", {
                productId: product.id,
                details: {
                  size: selectedSize,
                  quantity,
                },
              });
              setAddedMessage(
                `${quantity} ${quantity === 1 ? "item" : "items"} added to your bag.`,
              );
              if (feedbackTimer.current) {
                clearTimeout(feedbackTimer.current);
              }
              feedbackTimer.current = setTimeout(() => {
                setAddedMessage("");
              }, 5000);
            }}
          >
            {selectedSize ? "Add to Bag" : "Select a Size"}
          </button>

          <p className="stock-text">
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </p>

          {addedMessage && (
            <div
              className="add-to-cart-feedback"
              role="status"
              aria-live="polite"
            >
              <i className="bi bi-check-circle-fill"></i>
              <span>{addedMessage}</span>
              <Link to="/cart">View bag</Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

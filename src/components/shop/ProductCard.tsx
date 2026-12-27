import { Link } from "react-router-dom";
import type { Product } from "../../data/products";
import { formatPrice } from "../../data/products";
import "./ProductCard.css";
import "bootstrap-icons/font/bootstrap-icons.css";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-link">
        <div className="product-image-wrapper">
          <img src={product.image} alt={product.name} className="product-image" />

          <span className="product-type">{product.type}</span>
        </div>

        <div className="product-info">
          <p className="product-meta">
            {product.gender} · {product.baseColour}
          </p>

          <h3 className="product-name">{product.name}</h3>

          <div className="product-rating">
            <span>
              <i className="bi bi-star-fill"></i> {product.rating}
            </span>

            <span className="review-count">({product.reviewCount})</span>
          </div>

          <div className="product-bottom">
            <span className="product-price">{formatPrice(product.price)}</span>

            <span className="view-product">View</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function ProductCard({ product, addToCart }) {
    return (
        <div className="card">
            <h3>{product.title}</h3>
            <p>₹{product.price ? product.price : 0}</p>
            <p>{product.category}</p>

            <p
                style={{
                    color: product.stock > 0 ? "green" : "red",
                    fontWeight: 600
                }}
            >
                {product.stock > 0 ? "In Stock" : "Out of Stock"}
            </p>

            <button
                disabled={product.stock === 0}
                onClick={() => addToCart(product)}
            >
                Add to Cart
            </button>
        </div>
    );
}

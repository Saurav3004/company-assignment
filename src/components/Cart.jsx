export default function Cart({ products, cart, updateQty, removeFromCart }) {
    const items = Object.entries(cart);

    const total = items.reduce((sum, [id, qty]) => {
        const product = products.find(p => p.id === Number(id));
        console.log(product)
        return sum + product.price * qty;
    }, 0);

    return (
        <div className="cart">
            <h2>Cart</h2>

            {!items.length && <p>Your cart is empty</p>}

            {items.map(([id, qty]) => {
                const product = products.find(p => p.id === Number(id));
                return (
                    <div key={id} className="cart-item">
                        <span>{product.title}</span>

                        <input
                            type="number"
                            min="1"
                            max={product.stock + qty}
                            value={qty}
                            onChange={e => updateQty(id, Number(e.target.value))}
                        />

                        <button onClick={() => removeFromCart(id)}>
                            Remove
                        </button>
                    </div>
                );
            })}

            {items.length > 0 && (
                <h3>Total: ₹{total.toFixed(2)}</h3>
            )}
        </div>
    );
}

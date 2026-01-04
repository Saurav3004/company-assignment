import { useEffect, useMemo, useState } from "react";
import "./App.css";

import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import Filters from "./components/Filters";
import { useDebounce } from "./hooks/useDebounce";

export default function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("products");
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : {};
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("");

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    const savedProducts = localStorage.getItem("products");
    const savedCart = localStorage.getItem("cart");

    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      fetch("https://fakestoreapi.com/products")
        .then(res => res.json())
        .then(data => {
          const list = data.slice(0, 20).map(p => ({
            ...p,
            stock: Math.floor(Math.random() * 5) + 1
          }));
          setProducts(list);
        });
    }

    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);


  useEffect(() => {
    if (products.length) return;

    fetch("https://fakestoreapi.com/products")
      .then(res => res.json())
      .then(data => {
        const list = data.slice(0, 20).map(p => ({
          ...p,
          stock: Math.floor(Math.random() * 5) + 1
        }));
        setProducts(list);
      });
  }, []);

  useEffect(() => {
    if (products.length)
      localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (debouncedSearch) {
      list = list.filter(p =>
        p.title.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
    }

    if (category !== "all") {
      list = list.filter(p => p.category === category);
    }

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, debouncedSearch, category, sort]);

  const addToCart = (product) => {
    if (product.stock === 0) return;

    setProducts(prev =>
      prev.map(p =>
        p.id === product.id ? { ...p, stock: p.stock - 1 } : p
      )
    );

    setCart(prev => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + 1
    }));
  };

  const updateQty = (id, newQty) => {
    setCart(prevCart => {
      const oldQty = prevCart[id];
      const product = products.find(p => p.id === Number(id));

      if (!product) return prevCart;

      const maxQty = oldQty + product.stock;

      const safeQty = Math.max(1, Math.min(newQty, maxQty));
      const diff = safeQty - oldQty;

      setProducts(prevProducts =>
        prevProducts.map(p =>
          p.id === Number(id)
            ? { ...p, stock: p.stock - diff }
            : p
        )
      );

      return { ...prevCart, [id]: safeQty };
    });
  };


  const removeCart = (id) => {
    setCart(prevCart => {
      const qty = prevCart[id];

      setProducts(prevProducts =>
        prevProducts.map(p =>
          p.id === Number(id)
            ? { ...p, stock: p.stock + qty }
            : p
        )
      );

      const copy = { ...prevCart };
      delete copy[id];
      return copy;
    });
  };

  return (
    <div className="app">
      <h1>E-Commerce</h1>

      <Filters
        products={products}
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        sort={sort}
        setSort={setSort}
      />

      <div className="layout">
        <ProductList products={filteredProducts} addToCart={addToCart} />
        <Cart
          products={products}
          cart={cart}
          updateQty={updateQty}
          removeFromCart={removeCart}
        />
      </div>
    </div>
  );
}

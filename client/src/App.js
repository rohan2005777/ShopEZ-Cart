import React, { useState, useEffect } from 'react';

// Fallback mock data in case backend server is unreachable
const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Pro Ultrabook 14"',
    price: 89999,
    description: 'Ultra-thin silver chassis, high power efficiency, 16GB unified memory, and 512GB SSD storage.',
    image: '/images/laptop.png',
    rating: 4.8,
    reviews: 124,
    category: 'Electronics'
  },
  {
    id: 2,
    name: 'Studio Wireless Headphones',
    price: 14999,
    description: 'Industry-leading Active Noise Cancelling, personalized spatial audio, and premium memory foam cushioning.',
    image: '/images/headphones.png',
    rating: 4.9,
    reviews: 312,
    category: 'Audio'
  },
  {
    id: 3,
    name: 'Custom Mechanical Keyboard',
    price: 7999,
    description: 'Hot-swappable tactile brown switches, colorful doubleshot PBT keycaps, and brilliant custom RGB lighting.',
    image: '/images/keyboard.png',
    rating: 4.7,
    reviews: 88,
    category: 'Peripherals'
  }
];

export default function App() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  
  // Login State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  
  // Promo code
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedPromo, setAppliedPromo] = useState('');

  // Toast Notifications
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  // Fetch products from backend
  useEffect(() => {
    fetch('http://localhost:5001/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Network response not ok');
        return res.json();
      })
      .then(data => {
        if (data && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(err => {
        console.warn('Backend server unreachable. Using fallback product data.', err);
      });
  }, []);

  // Cart Handlers
  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        addToast(`Increased quantity of ${product.name}`, 'info');
        return prevCart.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      addToast(`Added ${product.name} to cart!`, 'success');
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, change) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + change;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const removeFromCart = (productId, name) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
    addToast(`Removed ${name} from cart`, 'info');
  };

  // Login Handler
  const handleLogin = (e) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      addToast('Please fill in all credentials', 'info');
      return;
    }
    setIsLoggedIn(true);
    setUserEmail(emailInput);
    setIsLoginOpen(false);
    setEmailInput('');
    setPasswordInput('');
    addToast('Logged in successfully!', 'success');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail('');
    addToast('Logged out successfully', 'info');
  };

  // Apply Promo Code
  const handleApplyPromo = () => {
    if (promoCode.toUpperCase() === 'WELCOME10') {
      setDiscount(0.1);
      setAppliedPromo('WELCOME10 (10%)');
      addToast('Promo code applied: 10% discount!', 'success');
    } else {
      addToast('Invalid promo code', 'info');
    }
    setPromoCode('');
  };

  // Checkout Handler
  const handleCheckout = () => {
    if (cart.length === 0) return;
    addToast('Order placed successfully! Thank you for shopping.', 'success');
    setCart([]);
    setIsCartOpen(false);
    setDiscount(0);
    setAppliedPromo('');
  };

  // Filter products by search and category
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate pricing
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = subtotal * discount;
  const total = subtotal - discountAmount;
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // List of categories
  const categories = ['All', 'Electronics', 'Audio', 'Peripherals'];

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo" onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}>
          <i className="fa-solid fa-bag-shopping"></i>
          <span>ShopEZ Cart</span>
        </div>

        <div className="search-bar-container">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            type="text"
            className="search-bar"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            id="search-input"
          />
        </div>

        <div className="nav-actions">
          {isLoggedIn ? (
            <button className="login-btn" onClick={handleLogout} id="logout-button">
              <i className="fa-solid fa-sign-out-alt"></i>
              <span>{userEmail.split('@')[0]}</span>
            </button>
          ) : (
            <button className="login-btn" onClick={() => setIsLoginOpen(true)} id="login-modal-trigger">
              <i className="fa-solid fa-user"></i>
              <span>Sign In</span>
            </button>
          )}

          <button 
            className="cart-toggle-btn" 
            onClick={() => setIsCartOpen(true)}
            id="cart-drawer-trigger"
            aria-label="Shopping Cart"
          >
            <i className="fa-solid fa-cart-shopping"></i>
            {totalItemsCount > 0 && (
              <span className="cart-badge" id="cart-badge-count">{totalItemsCount}</span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Hero Section */}
        <section className="hero-banner">
          <div className="hero-text">
            <span className="hero-badge">Summer Collection 2026</span>
            <h2>Upgrade Your Tech Setup with ShopEZ Cart</h2>
            <p>
              Experience the best-curated peripherals, audio devices, and laptop setups. 
              Enjoy 10% off with promo code <b>WELCOME10</b> at checkout!
            </p>
            <button 
              className="hero-cta" 
              onClick={() => {
                const element = document.getElementById('catalog-section');
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Shop Collection <i className="fa-solid fa-arrow-right" style={{marginLeft: '8px'}}></i>
            </button>
          </div>
          
          <div className="hero-visual">
            <div className="hero-card-preview">
              <div className="hero-card-header">
                <span className="hero-card-tag">Featured</span>
                <span><i className="fa-solid fa-star" style={{color: '#fbbf24'}}></i> 4.8</span>
              </div>
              <img src="/images/laptop.png" alt="Pro Ultrabook" className="hero-card-img" />
              <div className="hero-card-title">Pro Ultrabook 14"</div>
              <div className="hero-card-price">₹89,999</div>
            </div>
          </div>
        </section>

        {/* Category Filters */}
        <section className="category-filter-bar" id="catalog-section">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-tab ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
              id={`category-tab-${cat.toLowerCase()}`}
            >
              {cat}
            </button>
          ))}
        </section>

        {/* Product Listing */}
        <section className="products-section">
          <h3 className="products-section-title">
            {selectedCategory === 'All' ? 'Our Products' : `${selectedCategory} Collection`}
          </h3>
          
          {filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
              <i className="fa-solid fa-face-frown" style={{ fontSize: '40px', marginBottom: '15px' }}></i>
              <p>No products found matching your criteria.</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map(p => (
                <div className="product-card" key={p.id} id={`product-card-${p.id}`}>
                  <span className="product-card-badge">{p.category}</span>
                  <div className="product-image-container">
                    <img src={p.image} alt={p.name} className="product-image" />
                  </div>
                  <div className="product-info">
                    <div className="product-meta">
                      <span className="product-rating">
                        <i className="fa-solid fa-star"></i> {p.rating}
                      </span>
                      <span>•</span>
                      <span>{p.reviews} reviews</span>
                    </div>
                    <h4 className="product-card-title">{p.name}</h4>
                    <p className="product-card-description">{p.description}</p>
                    <div className="product-footer">
                      <div className="product-price-container">
                        <span className="price-label">Price</span>
                        <span className="price-value">₹{p.price.toLocaleString('en-IN')}</span>
                      </div>
                      <button 
                        className="add-to-cart-btn" 
                        onClick={() => addToCart(p)}
                        id={`add-to-cart-btn-${p.id}`}
                        aria-label={`Add ${p.name} to cart`}
                      >
                        <i className="fa-solid fa-plus"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Cart Drawer */}
      <div 
        className={`cart-drawer-overlay ${isCartOpen ? 'active' : ''}`} 
        onClick={() => setIsCartOpen(false)}
      ></div>
      <aside className={`cart-drawer ${isCartOpen ? 'active' : ''}`} id="shopping-cart-drawer">
        <div className="cart-header">
          <div className="cart-title">
            <i className="fa-solid fa-cart-shopping" style={{color: 'var(--accent-primary)'}}></i>
            <h2>Your Cart</h2>
          </div>
          <button 
            className="cart-close-btn" 
            onClick={() => setIsCartOpen(false)}
            id="cart-drawer-close"
            aria-label="Close Cart"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="cart-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <i className="fa-solid fa-basket-shopping"></i>
              <p>Your shopping cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div className="cart-item" key={item.id} id={`cart-item-${item.id}`}>
                <img src={item.image} alt={item.name} className="cart-item-image" />
                <div className="cart-item-info">
                  <span className="cart-item-title">{item.name}</span>
                  <span className="cart-item-price">₹{item.price.toLocaleString('en-IN')}</span>
                </div>
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button 
                      className="qty-btn" 
                      onClick={() => updateQuantity(item.id, -1)}
                      id={`qty-decrease-${item.id}`}
                      aria-label="Decrease quantity"
                    >
                      <i className="fa-solid fa-minus"></i>
                    </button>
                    <span className="qty-val" id={`qty-value-${item.id}`}>{item.quantity}</span>
                    <button 
                      className="qty-btn" 
                      onClick={() => updateQuantity(item.id, 1)}
                      id={`qty-increase-${item.id}`}
                      aria-label="Increase quantity"
                    >
                      <i className="fa-solid fa-plus"></i>
                    </button>
                  </div>
                  <button 
                    className="delete-item-btn" 
                    onClick={() => removeFromCart(item.id, item.name)}
                    id={`delete-cart-item-${item.id}`}
                    aria-label="Delete item"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="promo-container">
              <input 
                type="text" 
                className="promo-input" 
                placeholder="Enter WELCOME10"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                id="promo-code-input"
              />
              <button className="promo-btn" onClick={handleApplyPromo} id="apply-promo-btn">Apply</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row" style={{ color: 'var(--accent-emerald)' }}>
                  <span>Discount ({appliedPromo})</span>
                  <span>- ₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button className="checkout-btn" onClick={handleCheckout} id="checkout-button">
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>

      {/* Login Modal */}
      <div 
        className={`modal-overlay ${isLoginOpen ? 'active' : ''}`} 
        onClick={() => setIsLoginOpen(false)}
      >
        <div className="login-modal" onClick={(e) => e.stopPropagation()} id="login-modal-container">
          <button 
            className="modal-close" 
            onClick={() => setIsLoginOpen(false)}
            id="login-modal-close"
            aria-label="Close Login Modal"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
          
          <div className="login-modal-header">
            <h2>Welcome Back</h2>
            <p>Log in to access your custom checkout profile</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div className="input-wrapper">
                <i className="fa-solid fa-envelope"></i>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  id="login-email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="input-wrapper">
                <i className="fa-solid fa-lock"></i>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  id="login-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-btn" id="login-submit-button">
              Sign In
            </button>
          </form>
        </div>
      </div>

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            <i className={`fa-solid ${toast.type === 'success' ? 'fa-circle-check' : 'fa-circle-info'}`}></i>
            <span className="toast-message">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 ShopEZ Cart Inc. All rights reserved.</p>
        <p style={{ marginTop: '8px', opacity: 0.5 }}>Created with visual excellence & premium dark-themed design.</p>
      </footer>
    </div>
  );
}

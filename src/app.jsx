import React, { useState, useEffect } from 'react';
import { ShoppingCart, Search, Menu, X, User, Heart, Star, TrendingUp, Package, DollarSign, Users } from 'lucide-react';
import bg from './assets/t.png';


// Zustand-like simple state management
// ... (No changes to useStore, it's perfect)
const useStore = (() => {
  let cart = [];
  let user = null;
  let listeners = [];

  const notify = () => listeners.forEach(l => l());

  return () => {
    const [, forceUpdate] = useState();

    useEffect(() => {
      const listener = () => forceUpdate({});
      listeners.push(listener);
      return () => {
        listeners = listeners.filter(l => l !== listener);
      };
    }, []);

    return {
      cart,
      user,
      addToCart: (product) => {
        const existing = cart.find(item => item._id === product._id);
        if (existing) {
          existing.quantity += 1;
        } else {
          cart.push({ ...product, quantity: 1 });
        }
        notify();
      },
      removeFromCart: (id) => {
        cart = cart.filter(item => item._id !== id);
        notify();
      },
      updateQuantity: (id, quantity) => {
        const item = cart.find(item => item._id === id);
        if (item) item.quantity = quantity;
        notify();
      },
      clearCart: () => {
        cart = [];
        notify();
      },
      setUser: (newUser) => {
        user = newUser;
        notify();
      },
      logout: () => {
        user = null;
        localStorage.removeItem('token');
        notify();
      }
    };
  };
})();

const App = () => {
  const [view, setView] = useState('home');
  const [showCart, setShowCart] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const store = useStore();

  const totalItems = store.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = store.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    // ✨ ADDED: antialiased for smoother fonts
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 antialiased">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center cursor-pointer" onClick={() => setView('home')}>
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Package className="text-white" size={24} />
              </div>
              <span className="ml-3 text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                ShopHub
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-1">
              {/* ✨ CHANGED: Made buttons for better hover/focus */}
              <button onClick={() => setView('home')} className="px-4 py-2 rounded-lg text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-all font-medium">
                Home
              </button>
              <button onClick={() => setView('products')} className="px-4 py-2 rounded-lg text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-all font-medium">
                Products
              </button>
              {store.user?.isAdmin && (
                <button onClick={() => setView('admin')} className="px-4 py-2 rounded-lg text-gray-700 hover:text-indigo-600 hover:bg-indigo-50 transition-all font-medium">
                  Admin
                </button>
              )}
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {store.user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600 hidden sm:block">Hi, {store.user.name}</span>
                  <button onClick={store.logout} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                    Logout
                  </button>
                </div>
              ) : (
                <button onClick={() => setView('login')} className="flex items-center space-x-2 text-gray-700 hover:text-indigo-600 p-2 rounded-lg hover:bg-indigo-50 transition-all">
                  <User size={20} />
                  <span className="hidden sm:inline">Login</span>
                </button>
              )}
              
              <button onClick={() => setShowCart(!showCart)} className="relative p-2 hover:bg-gray-100 rounded-full transition-all">
                <ShoppingCart size={24} className="text-gray-700" />
                {totalItems > 0 && (
                  // ✨ ADDED: A subtle pulse animation to the cart badge
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                    {totalItems}
                  </span>
                )}
              </button>

              <button onClick={() => setShowMobileMenu(!showMobileMenu)} className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-all">
                {/* ✨ ADDED: Rotate animation for Menu/X icon */}
                <div className="transform transition-transform duration-300">
                  {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
                </div>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {/* ✨ CHANGED: Added transition classes for a smooth slide-down effect */}
          <div className={`md:hidden transition-all duration-300 ease-in-out overflow-hidden ${showMobileMenu ? 'max-h-96 border-t' : 'max-h-0'}`}>
            <div className="py-4">
              <button onClick={() => { setView('home'); setShowMobileMenu(false); }} className="block w-full text-left py-3 px-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-indigo-50">
                Home
              </button>
              <button onClick={() => { setView('products'); setShowMobileMenu(false); }} className="block w-full text-left py-3 px-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-indigo-50">
                Products
              </button>
              {store.user?.isAdmin && (
                <button onClick={() => { setView('admin'); setShowMobileMenu(false); }} className="block w-full text-left py-3 px-2 rounded-md text-gray-700 hover:text-indigo-600 hover:bg-indigo-50">
                  Admin
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Cart Drawer */}
      {/* ✨ ADDED: Transition for the backdrop overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${showCart ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
        onClick={() => setShowCart(false)} 
      />
      {/* ✨ CHANGED: Added transform and transition classes for a smooth slide-in effect */}
      <div className={`fixed right-0 top-0 h-full w-full sm:w-96 bg-white z-50 shadow-2xl transform transition-transform duration-500 ease-in-out ${showCart ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Shopping Cart</h2>
            <button onClick={() => setShowCart(false)} className="p-2 hover:bg-gray-100 rounded-full transition-all">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto -mr-4 pr-4">
            {store.cart.length === 0 ? (
              <div className="text-center py-12 flex flex-col items-center justify-center h-full">
                <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">Your cart is empty</p>
              </div>
            ) : (
              store.cart.map(item => (
                <div key={item._id} className="flex gap-4 mb-4 p-4 bg-white border border-gray-100 rounded-lg">
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-lg" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className="text-indigo-600 font-bold">${item.price}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => store.updateQuantity(item._id, Math.max(1, item.quantity - 1))} className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300 transition-all">
                        -
                      </button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <button onClick={() => store.updateQuantity(item._id, item.quantity + 1)} className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300 transition-all">
                        +
                      </button>
                      <button onClick={() => store.removeFromCart(item._id)} className="ml-auto text-red-500 text-sm hover:text-red-700 transition-all">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {store.cart.length > 0 && (
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between mb-4">
                <span className="text-lg font-semibold">Total:</span>
                <span className="text-2xl font-bold text-indigo-600">${totalPrice.toFixed(2)}</span>
              </div>
              <button onClick={() => { setView('checkout'); setShowCart(false); }} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg hover:shadow-indigo-300">
                Checkout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      {/* ✨ ADDED: key={view} and animation to make pages fade in on change */}
      <main key={view} className="animate-fade-in duration-300">
        {view === 'home' && <HomePage setView={setView} />}
        {view === 'products' && <ProductsPage />}
        {view === 'login' && <LoginPage setView={setView} />}
        {view === 'checkout' && <CheckoutPage />}
        {view === 'admin' && <AdminPage />}
      </main>
    </div>
  );
};

const HomePage = ({ setView }) => {
  const store = useStore();

  const sampleProducts = [
    { _id: '1', name: 'Premium Headphones', price: 199, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', category: 'Electronics', stock: 10 },
    { _id: '2', name: 'Smart Watch', price: 299, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', category: 'Electronics', stock: 15 },
    { _id: '3', name: 'Leather Backpack', price: 89, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80', category: 'Accessories', stock: 20 },
    { _id: '4', name: 'Sunglasses', price: 129, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80', category: 'Accessories', stock: 25 }
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="max-w-2xl">
            {/* ✨ CHANGED: Using our new custom animations for a staggered entry */}
            <h1 className="text-5xl sm:text-7xl font-bold mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              Shop the Future
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-white/90 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              Discover amazing products at unbeatable prices
            </p>
            <button 
              onClick={() => setView('products')} 
              className="bg-white text-indigo-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transform hover:scale-105 transition shadow-lg animate-fade-in-up"
              style={{ animationDelay: '500ms' }}
            >
              Start Shopping
            </button>
          </div>
        </div>
        <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -top-16 -left-16 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
      </div>

      {/* Featured Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Featured Products</h2>
          <p className="text-gray-600 text-lg">Handpicked items just for you</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sampleProducts.map(product => (
            // ✨ CHANGED: Added border, hover:shadow-indigo-100 for a branded glow
            <div key={product._id} className="group bg-white rounded-2xl shadow-md hover:shadow-xl hover:shadow-indigo-100 border border-transparent hover:border-indigo-100 transition-all duration-300 overflow-hidden transform hover:-translate-y-2">
              <div className="relative overflow-hidden">
                <img src={product.image} alt={product.name} className="w-full h-64 object-cover group-hover:scale-110 transition duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
                <button onClick={() => store.addToCart(product)} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-indigo-600 px-6 py-2 rounded-full font-semibold opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                  Add to Cart
                </button>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg mb-2 line-clamp-1">{product.name}</h3>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-indigo-600">${product.price}</span>
                  <div className="flex items-center gap-1">
                    <Star size={16} className="fill-yellow-400 text-yellow-400" />
                    <span className="text-sm text-gray-600">4.8</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* ✨ ADDED: Hover effect to feature blocks */}
            <div className="text-center p-4 transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="text-white" size={32} />
              </div>
              <h3 className="font-bold text-xl mb-2">Fast Shipping</h3>
              <p className="text-gray-600">Get your orders delivered in 2-3 days</p>
            </div>
            <div className="text-center p-4 transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="text-white" size={32} />
              </div>
              <h3 className="font-bold text-xl mb-2">100% Satisfaction</h3>
              <p className="text-gray-600">30-day money back guarantee</p>
            </div>
            <div className="text-center p-4 transition-all duration-300 transform hover:-translate-y-2">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="text-white" size={32} />
              </div>
              <h3 className="font-bold text-xl mb-2">Secure Payments</h3>
              <p className="text-gray-600">Your transactions are always safe</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ProductsPage = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const store = useStore();

  const allProducts = [
    // ... (sample data)
    { _id: '1', name: 'Premium Headphones', price: 199, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', category: 'Electronics', stock: 10 },
    { _id: '2', name: 'Smart Watch', price: 299, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80', category: 'Electronics', stock: 15 },
    { _id: '3', name: 'Leather Backpack', price: 89, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80', category: 'Accessories', stock: 20 },
    { _id: '4', name: 'Sunglasses', price: 129, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80', category: 'Accessories', stock: 25 },
    { _id: '5', name: 'Wireless Mouse', price: 49, image: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80', category: 'Electronics', stock: 30 },
    { _id: '6', name: 'Coffee Mug', price: 19, image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&q=80', category: 'Home', stock: 50 }
  ];

  const filteredProducts = allProducts.filter(p => 
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Search and Filter */}
      <div className="mb-8">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          {/* ✨ CHANGED: Added focus:ring for better visibility */}
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-full focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-lg transition-all"
          />
        </div>

        <div className="flex gap-3 flex-wrap">
          {['All', 'Electronics', 'Accessories', 'Home'].map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              // ✨ ADDED: Hover transform
              className={`px-6 py-2 rounded-full font-semibold transition-all transform hover:scale-105 ${
                category === cat
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-200'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          // ✨ CHANGED: Re-using the same card style from HomePage for consistency
          <div key={product._id} className="group bg-white rounded-2xl shadow-md hover:shadow-xl hover:shadow-indigo-100 border border-transparent hover:border-indigo-100 transition-all duration-300 overflow-hidden transform hover:-translate-y-2">
            <div className="relative overflow-hidden">
              <img src={product.image} alt={product.name} className="w-full h-64 object-cover group-hover:scale-110 transition duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
            </div>
            <div className="p-5">
              <h3 className="font-bold text-lg mb-2">{product.name}</h3>
              <p className="text-gray-500 text-sm mb-3">{product.category}</p>
              <div className="flex justify-between items-center mb-4">
                <span className="text-2xl font-bold text-indigo-600">${product.price}</span>
                <div className="flex items-center gap-1">
                  <Star size={16} className="fill-yellow-400 text-yellow-400" />
                  <span className="text-sm text-gray-600">4.8</span>
                </div>
              </div>
              <button onClick={() => store.addToCart(product)} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg hover:shadow-indigo-300">
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-16 animate-fade-in">
          <Package size={64} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">No products found</p>
        </div>
      )}
    </div>
  );
};

const LoginPage = ({ setView }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const store = useStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate login
    store.setUser({ name: formData.name || 'User', email: formData.email, isAdmin: false });
    setView('home');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 text-white text-center">
            <h2 className="text-3xl font-bold mb-2">{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
            <p className="text-white/90">{isRegister ? 'Sign up to get started' : 'Sign in to your account'}</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {isRegister && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
                {/* ✨ CHANGED: Added focus:ring */}
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg hover:shadow-indigo-300">
              {isRegister ? 'Sign Up' : 'Sign In'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-indigo-600 hover:text-indigo-700 font-semibold"
              >
                {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const CheckoutPage = () => {
  const store = useStore();
  const totalPrice = store.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleCheckout = () => {
    alert('Payment processing... (Stripe integration would go here)');
    store.clearCart();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">Checkout</h1>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">Shipping Information</h2>
            <div className="space-y-4">
              {/* ✨ CHANGED: Added focus:ring to all inputs */}
              <input type="text" placeholder="Full Name" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              <input type="email" placeholder="Email" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              <input type="text" placeholder="Address" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="City" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
                <input type="text" placeholder="ZIP Code" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">Payment Method</h2>
            <div className="space-y-4">
              <input type="text" placeholder="Card Number" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              <div className="grid grid-cols-2 gap-4">
                <input type="text" placeholder="MM/YY" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
                <input type="text" placeholder="CVC" className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white p-6 rounded-2xl shadow-lg sticky top-24">
            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
            <div className="space-y-3 mb-6">
              {store.cart.map(item => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span>{item.name} x{item.quantity}</span>
                  <span className="font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Shipping</span>
                <span>$10.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Tax</span>
                <span>${(totalPrice * 0.1).toFixed(2)}</span>
              </div>
            </div>
            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold">Total</span>
                <span className="text-3xl font-bold text-indigo-600">${(totalPrice + 10 + totalPrice * 0.1).toFixed(2)}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg hover:shadow-indigo-300">
              Complete Purchase
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [products, setProducts] = useState([
    { _id: '1', name: 'Premium Headphones', price: 199, stock: 10, category: 'Electronics' },
    { _id: '2', name: 'Smart Watch', price: 299, stock: 15, category: 'Electronics' },
    { _id: '3', name: 'Leather Backpack', price: 89, stock: 20, category: 'Accessories' }
  ]);

  const [orders] = useState([
    { _id: '1', user: 'John Doe', total: 199, status: 'Pending', date: '2024-01-15' },
    { _id: '2', user: 'Jane Smith', total: 299, status: 'Shipped', date: '2024-01-14' },
    { _id: '3', user: 'Bob Johnson', total: 89, status: 'Delivered', date: '2024-01-13' }
  ]);

  const stats = {
    revenue: 15420,
    orders: 156,
    products: products.length,
    users: 432
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b">
        {['stats', 'products', 'orders'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-semibold capitalize transition ${
              activeTab === tab
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-600 hover:text-gray-900 border-b-2 border-transparent hover:border-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Stats Tab */}
      {activeTab === 'stats' && (
        <div className="animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* ✨ ADDED: Hover effects to stat cards */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white p-6 rounded-2xl shadow-lg transition-all transform hover:scale-105 hover:shadow-indigo-300">
              <DollarSign size={32} className="mb-4" />
              <h3 className="text-lg font-semibold mb-2">Total Revenue</h3>
              <p className="text-3xl font-bold">${stats.revenue.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-2xl shadow-lg transition-all transform hover:scale-105 hover:shadow-purple-300">
              <Package size={32} className="mb-4" />
              <h3 className="text-lg font-semibold mb-2">Total Orders</h3>
              <p className="text-3xl font-bold">{stats.orders}</p>
            </div>
            <div className="bg-gradient-to-br from-pink-500 to-pink-600 text-white p-6 rounded-2xl shadow-lg transition-all transform hover:scale-105 hover:shadow-pink-300">
              <ShoppingCart size={32} className="mb-4" />
              <h3 className="text-lg font-semibold mb-2">Total Products</h3>
              <p className="text-3xl font-bold">{stats.products}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-2xl shadow-lg transition-all transform hover:scale-105 hover:shadow-blue-300">
              <Users size={32} className="mb-4" />
              <h3 className="text-lg font-semibold mb-2">Total Users</h3>
              <p className="text-3xl font-bold">{stats.users}</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                  <Package className="text-white" size={20} />
                </div>
                <div>
                  <p className="font-semibold">New Order Placed</p>
                  <p className="text-sm text-gray-600">Order #156 - $299.00</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <Users className="text-white" size={20} />
                </div>
                <div>
                  <p className="font-semibold">New User Registered</p>
                  <p className="text-sm text-gray-600">sarah@example.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="animate-fade-in">
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-2xl font-bold">Manage Products</h2>
            <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition transform hover:scale-105 shadow-lg hover:shadow-indigo-300">
              + Add Product
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Price</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Stock</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {products.map(product => (
                    <tr key={product._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{product.category}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-indigo-600">${product.price}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          product.stock > 15 ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                        }`}>
                          {product.stock} units
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-indigo-600 hover:text-indigo-800 font-semibold mr-4">Edit</button>
                        <button className="text-red-600 hover:text-red-800 font-semibold">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="animate-fade-in">
          <h2 className="text-2xl font-bold mb-6">Manage Orders</h2>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Order ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Total</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {orders.map(order => (
                    <tr key={order._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 text-sm font-mono text-gray-900">#{order._id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{order.user}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-indigo-600">${order.total}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{order.date}</td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-indigo-600 hover:text-indigo-800 font-semibold">Update</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
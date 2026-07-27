const productDetailContainer = document.getElementById('productDetail');
const cartCount = document.getElementById('cartCount');
const cartButton = document.getElementById('cartButton');
const CART_KEY = 'eshopCartItems';

function bindCartButton() {
  if (!cartButton) return;
  cartButton.addEventListener('click', () => {
    window.location.href = 'cart.html';
  });
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function updateCartCount() {
  const cartItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalCount;
}

function getProductIdFromQuery() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get('id')) || null;
}

function addToCart(product) {
  const cartItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const existingItem = cartItems.find((item) => item.id === product.id);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartItems.push({ id: product.id, title: product.title, price: product.price, quantity: 1 });
  }
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  updateCartCount();
}

async function loadProduct() {
  const productId = getProductIdFromQuery();
  if (!productId) {
    productDetailContainer.innerHTML = '<p>Product not found. Please select a valid product.</p>';
    return;
  }

  try {
    let products = window.__productData || [];
    if (!products.length) {
      const response = await fetch('product.json');
      products = await response.json();
    }
    const product = products.find((item) => item.id === productId);

    if (!product) {
      productDetailContainer.innerHTML = '<p>Product not found. Please select a valid product.</p>';
      return;
    }

    productDetailContainer.innerHTML = `
      <div class="product-detail">
        <img src="${product.image}" alt="${product.title}" class="product-detail-image" />
        <div class="product-detail-card">
          <div class="product-detail-info">
            <h2>${product.title}</h2>
            <p>${product.description}</p>
          </div>
          <div class="product-detail-price">
            <span class="price-current">${formatPrice(product.price)}</span>
            <span class="price-old">${formatPrice(product.oldPrice)}</span>
          </div>
          <div class="product-detail-actions">
            <button type="button" class="add-to-cart-button">Add to Cart</button>
            <a href="product-list.html" class="view-button">Back to Products</a>
          </div>
        </div>
      </div>
    `;

    const addToCartButton = productDetailContainer.querySelector('.add-to-cart-button');
    addToCartButton.addEventListener('click', () => addToCart(product));
    updateCartCount();
    bindCartButton();
  } catch (error) {
    productDetailContainer.innerHTML = '<p>Unable to load product details. Please refresh the page.</p>';
    console.error('Failed to load product details:', error);
  }
}

document.addEventListener('DOMContentLoaded', loadProduct);

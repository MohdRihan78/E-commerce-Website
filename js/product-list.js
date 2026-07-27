const cartCount = document.getElementById('cartCount');
const cartButton = document.getElementById('cartButton');
const categoryList = document.getElementById('categoryList');
const productGrid = document.getElementById('productGrid');
const productCount = document.getElementById('productCount');

const CART_KEY = 'eshopCartItems';
let products = [];
let categories = [];
let selectedCategory = 'All';

function bindCartButton() {
  if (!cartButton) return;
  cartButton.addEventListener('click', () => {
    window.location.href = 'cart.html';
  });
}

function updateCartCount() {
  const cartItems = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalCount;
}

function formatPrice(price) {
    return `₹${price}`;
}

function renderCategories() {
  categoryList.innerHTML = '';

  categories = ['All', ...new Set(products.map((product) => product.category))];

  categories.forEach((category) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'category-button';
    button.textContent = category;
    if (category === selectedCategory) {
      button.classList.add('active');
    }
    button.addEventListener('click', () => {
      selectedCategory = category;
      renderCategories();
      renderProducts();
    });
    categoryList.appendChild(button);
  });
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

function renderProducts() {
  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter((product) => product.category === selectedCategory);

  productCount.textContent = `${filteredProducts.length} products available`;
  productGrid.innerHTML = '';

  if (filteredProducts.length === 0) {
    productGrid.innerHTML = '<p>No products found in this category.</p>';
    return;
  }

  filteredProducts.forEach((product) => {
    const card = document.createElement('article');
    card.className = 'product-card';

    card.innerHTML = `
      <img src="${product.image}" alt="${product.title}" class="product-banner" />
      <div class="product-card-content">
        <h3 class="product-title">${product.title}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <div>
            <div class="product-detail-price">
              <span class="price-current">${formatPrice(product.price)}</span>
              <span class="price-old">${formatPrice(product.oldPrice)}</span>
            </div>
            <div class="product-detail-price">
              <span>${product.discount}% off</span>
            </div>
          </div>
          <div class="product-actions">
            <button type="button" class="view-button" data-id="${product.id}">View</button>
            <button type="button" class="add-to-cart-button" data-id="${product.id}">Add to Cart</button>
          </div>
        </div>
      </div>
    `;

    const viewButton = card.querySelector('.view-button');
    const addToCartButton = card.querySelector('.add-to-cart-button');

    viewButton.addEventListener('click', () => {
      window.location.href = `product-detail.html?id=${product.id}`;
    });

    addToCartButton.addEventListener('click', () => addToCart(product));

    productGrid.appendChild(card);
  });
}

async function initializePage() {
  try {
    products = window.__productData || [];
    if (!products.length) {
      const response = await fetch('product.json');
      products = await response.json();
    }
    renderCategories();
    renderProducts();
    bindCartButton();
    updateCartCount();
  } catch (error) {
    productGrid.innerHTML = '<p>Unable to load products. Please refresh the page.</p>';
    console.error('Failed to load products:', error);
  }
}

document.addEventListener('DOMContentLoaded', initializePage);

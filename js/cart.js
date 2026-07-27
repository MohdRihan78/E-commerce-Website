const cartDetails = document.getElementById('cartDetails');
const CART_KEY = 'eshopCartItems';

function formatPrice(price) {
    return `₹${price.toFixed(2)}`;
}

function getCartItems() {
  return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
}

function saveCartItems(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function findProductData(productId) {
  const products = window.__productData || [];
  return products.find((item) => item.id === productId) || null;
}

function updateCart() {
  const cartItems = getCartItems();

  if (!cartItems.length) {
    cartDetails.innerHTML = `
      <div class="empty-cart">
        <h2>Your cart is empty</h2>
        <p>Add items from the product page to see them here.</p>
        <a class="view-button" href="product-list.html">Continue Shopping</a>
      </div>
    `;
    return;
  }

  const totalPrice = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartDetails.innerHTML = `
    <table class="cart-table">
      <thead>
        <tr>
          <th>Product</th>
          <th>Price</th>
          <th>Quantity</th>
          <th>Total</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${cartItems.map((item) => {
          const product = findProductData(item.id);
          const image = product ? product.image : '';
          return `
            <tr data-id="${item.id}">
              <td>
                <div class="cart-item">
                  ${image ? `<img src="${image}" alt="${item.title}" class="cart-item-image" />` : ''}
                  <div>
                    <p class="cart-item-name">${item.title}</p>
                    <p class="cart-item-details">${product ? product.category : ''}</p>
                  </div>
                </div>
              </td>
              <td>${formatPrice(item.price)}</td>
              <td>${item.quantity}</td>
              <td>${formatPrice(item.price * item.quantity)}</td>
              <td><button type="button" class="remove-button" data-id="${item.id}">Remove</button></td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
    <div class="cart-summary">
      <span>Total price: <strong>${formatPrice(totalPrice)}</strong></span>
      <button type="button" class="checkout-button">Proceed to Checkout</button>
    </div>
  `;

  const removeButtons = cartDetails.querySelectorAll('.remove-button');
  removeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productId = Number(button.getAttribute('data-id'));
      const updatedItems = cartItems.filter((item) => item.id !== productId);
      saveCartItems(updatedItems);
      updateCart();
    });
  });

  const checkoutButton = cartDetails.querySelector('.checkout-button');
  if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
      window.location.href = 'order.html';
    });
  }
}

function initializeCartPage() {
  updateCart();
}

document.addEventListener('DOMContentLoaded', initializeCartPage);

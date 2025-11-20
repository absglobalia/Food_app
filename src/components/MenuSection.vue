<template>
  <section class="menu" id="menu">
    <!-- Cart Toggle Button -->
    <button
      class="cart-toggle-btn"
      @click="toggleCartSidebar"
      :class="{ 'items-added': cartItems.length > 0 }"
    >
      <i class="fas fa-shopping-bag"></i>
      <span class="cart-count" v-if="cartItems.length > 0">{{
        cartItems.length
      }}</span>
      <span class="cart-text">
        {{ showCartSidebar ? "Hide Cart" : "Show Cart" }}
      </span>
    </button>

    <div class="container">
      <!-- Section Header -->
      <div class="section-header">
        <h2 class="section-title">Our Delicious Menu</h2>
        <p class="section-subtitle">
          Crafted with passion, served with perfection
        </p>
        <div class="divider"></div>
      </div>

      <!-- Category Filters -->
      <div class="category-filters">
        <button
          v-for="category in categories"
          :key="category.id"
          :class="['category-btn', { active: activeCategory === category.id }]"
          @click="filterByCategory(category.id)"
        >
          <i :class="category.icon"></i>
          {{ category.name }}
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <div class="loading-spinner">
          <div class="spinner-circle"></div>
        </div>
        <p class="loading-text">Curating your culinary experience...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <h3 class="error-title">Something went wrong</h3>
        <p class="error-message">{{ error }}</p>
        <button @click="fetchProducts" class="btn-retry">
          <i class="fas fa-redo"></i>
          Try Again
        </button>
      </div>

      <!-- Products Grid -->
      <div v-else class="menu-grid">
        <div
          class="menu-card"
          v-for="item in filteredItems"
          :key="item.id"
          :data-category="item.category"
        >
          <!-- Card Image -->
          <div class="card-image">
            <img :src="item.image" :alt="item.name" loading="lazy" />
            <div class="card-overlay">
              <button class="quick-view-btn" @click="openAddToCartModal(item)">
                <i class="fas fa-eye"></i>
                Quick View
              </button>
            </div>
            <!-- Badges -->
            <div class="card-badges">
              <span v-if="item.badge" class="badge badge-popular">{{
                item.badge
              }}</span>
              <span v-if="item.isNew" class="badge badge-new">New</span>
              <span v-if="item.isVeg" class="badge badge-veg">🟢 Veg</span>
            </div>
            <!-- Favorite Button -->
            <button class="favorite-btn" @click="toggleFavorite(item)">
              <i
                :class="['fas', isFavorite(item) ? 'fa-heart' : 'fa-heart']"
              ></i>
            </button>
          </div>

          <!-- Card Content -->
          <div class="card-content">
            <div class="card-header">
              <h3 class="item-title">{{ item.name }}</h3>
              <div class="rating">
                <i class="fas fa-star"></i>
                <span class="rating-value">4.8</span>
              </div>
            </div>

            <p class="item-description">{{ item.description }}</p>

            <div class="card-footer">
              <div class="price-section">
                <span class="current-price">₹{{ item.price }}</span>
                <span v-if="item.originalPrice" class="original-price"
                  >₹{{ item.originalPrice }}</span
                >
                <span v-if="item.discount" class="discount"
                  >{{ item.discount }}% OFF</span
                >
              </div>

              <button class="add-to-cart-btn" @click="openAddToCartModal(item)">
                <i class="fas fa-plus"></i>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div
        v-if="!loading && !error && filteredItems.length === 0"
        class="empty-state"
      >
        <div class="empty-icon">
          <i class="fas fa-utensils"></i>
        </div>
        <h3 class="empty-title">No items found</h3>
        <p class="empty-message">Try selecting a different category</p>
      </div>
    </div>

    <!-- Add to Cart Modal -->
    <div
      v-if="showAddToCartModal"
      class="modal-overlay"
      @click="closeAddToCartModal"
    >
      <div class="modal-content" @click.stop>
        <button class="modal-close" @click="closeAddToCartModal">
          <i class="fas fa-times"></i>
        </button>

        <div class="modal-product">
          <div class="product-image">
            <img :src="selectedItem.image" :alt="selectedItem.name" />
          </div>
          <div class="product-details">
            <h3 class="product-title">{{ selectedItem.name }}</h3>
            <p class="product-description">{{ selectedItem.description }}</p>

            <!-- Dietary Tags -->
            <div class="dietary-tags">
              <span class="dietary-tag">VEGAN</span>
              <span class="dietary-tag">GLUTEN FREE</span>
              <span class="dietary-tag">NUT FREE</span>
            </div>

            <!-- Size Selection -->
            <div class="size-selection">
              <h4 class="size-title">Select size</h4>
              <div class="size-options">
                <label
                  class="size-option"
                  v-for="size in sizeOptions"
                  :key="size.id"
                  :class="{ selected: selectedSize.id === size.id }"
                >
                  <input
                    type="radio"
                    :value="size"
                    v-model="selectedSize"
                    name="size"
                    hidden
                  />
                  <div class="size-content">
                    <span class="size-name">{{ size.name }}</span>
                    <span class="size-description">{{ size.description }}</span>
                    <span class="size-price">₹{{ size.price }}</span>
                  </div>
                </label>
              </div>
            </div>

            <!-- Additional Instructions -->
            <div class="additional-instructions">
              <h4 class="instructions-title">+ Additional instructions</h4>
              <textarea
                v-model="additionalInstructions"
                placeholder="Any special requests or dietary restrictions..."
                class="instructions-textarea"
              ></textarea>
            </div>

            <!-- Add to Cart Button -->
            <button class="modal-add-to-cart-btn" @click="addToCart">
              Add to Cart - ₹{{ selectedSize.price }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Success Toast -->
    <div v-if="showSuccessToast" class="success-toast">
      <div class="toast-content">
        <i class="fas fa-check-circle"></i>
        <span>{{ successMessage }}</span>
      </div>
    </div>

    <!-- Delete Toast -->
    <div v-if="showDeleteToast" class="delete-toast">
      <div class="toast-content">
        <i class="fas fa-trash"></i>
        <span>{{ deleteMessage }}</span>
      </div>
    </div>

    <!-- Cart Sidebar -->
    <div class="cart-sidebar" :class="{ active: showCartSidebar }">
      <div class="cart-header">
        <div class="cart-title-section">
          <button class="back-button" @click="closeCartSidebar">
            <i class="fas fa-arrow-left"></i>
          </button>
          <div class="title-content">
            <h3>Your Order</h3>
            <span class="item-count">({{ cartItems.length }} items)</span>
          </div>
        </div>
        <button class="cart-close" @click="closeCartSidebar">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <div class="cart-body">
        <!-- Minimum Order Notice -->
        <div class="minimum-order">
          <i class="fas fa-info-circle"></i>
          <span>The minimum order for catering is ₹250.00</span>
        </div>

        <!-- Cart Items -->
        <div class="cart-items">
          <div
            v-for="(cartItem, index) in cartItems"
            :key="cartItem.uniqueId"
            class="cart-item"
          >
            <div class="item-image">
              <img :src="cartItem.image" :alt="cartItem.name" />
            </div>
            <div class="cart-item-info">
              <h4>{{ cartItem.name }}</h4>
              <span class="cart-item-price"
                >₹{{ cartItem.price }} /
                {{ cartItem.size.name.split(" ")[0] }}</span
              >
              <p class="cart-item-instructions" v-if="cartItem.instructions">
                {{ cartItem.instructions }}
              </p>
            </div>

            <div class="cart-item-controls">
              <div class="quantity-controls">
                <button class="qty-btn" @click="decreaseQuantity(index)">
                  <i class="fas fa-minus"></i>
                </button>
                <span class="quantity">{{ cartItem.quantity }}</span>
                <button class="qty-btn" @click="increaseQuantity(index)">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
              <button
                class="remove-btn"
                @click="removeFromCart(index, cartItem.name)"
              >
                <i class="fas fa-trash"></i>
                Remove
              </button>
            </div>
          </div>
        </div>

        <!-- Empty Cart -->
        <div v-if="cartItems.length === 0" class="empty-cart">
          <i class="fas fa-shopping-cart"></i>
          <h4>Your cart is empty</h4>
          <p>Add some delicious items to get started</p>
        </div>
      </div>

      <!-- Cart Footer -->
      <div class="cart-footer" v-if="cartItems.length > 0">
        <div class="cart-totals">
          <div class="total-row">
            <span>Subtotal</span>
            <span>₹{{ cartSubtotal.toFixed(2) }}</span>
          </div>
          <div class="total-row">
            <span>Delivery Charge</span>
            <span>₹{{ deliveryCharge.toFixed(2) }}</span>
          </div>
          <div class="total-row">
            <span>Estimated Tax</span>
            <span>₹{{ estimatedTax.toFixed(2) }}</span>
          </div>
          <div class="total-row">
            <span>Tip</span>
            <span>₹{{ tipAmount.toFixed(2) }}</span>
          </div>
          <div class="divider"></div>
          <div class="total-row grand-total">
            <span>Estimated Total</span>
            <span>₹{{ estimatedTotal.toFixed(2) }}</span>
          </div>
        </div>

        <!-- ✅ Updated Checkout Button -->
        <button class="checkout-btn" @click="openCheckout">
          <i class="fas fa-lock"></i>
          Checkout →
        </button>
      </div>
    </div>

    <!-- Cart Overlay -->
    <div
      v-if="showCartSidebar"
      class="cart-overlay"
      @click="closeCartSidebar"
    ></div>

    <!-- ✅ CHECKOUT SECTION ADDED HERE -->
    <CheckoutSection
      :cart-items="cartItems"
      :show-checkout="showCheckoutPage"
      @close-checkout="closeCheckout"
      @clear-cart="clearCart"
    />
  </section>
</template>

<script>
import CheckoutSection from "./CheckoutSection.vue";

export default {
  name: "MenuSection",
  components: {
    CheckoutSection,
  },
  data() {
    return {
      menuItems: [],
      loading: false,
      error: null,
      activeCategory: "all",
      selectedItem: null,
      favorites: [],
      categories: [
        { id: "all", name: "All Items", icon: "fas fa-border-all" },
        { id: "appetizer", name: "Appetizers", icon: "fas fa-leaf" },
        { id: "main", name: "Main Course", icon: "fas fa-utensils" },
        { id: "dessert", name: "Desserts", icon: "fas fa-ice-cream" },
        { id: "beverage", name: "Beverages", icon: "fas fa-glass-whiskey" },
      ],

      // Cart Modal Data
      showAddToCartModal: false,
      selectedSize: null,
      additionalInstructions: "",
      sizeOptions: [
        {
          id: 1,
          name: "8-10 ppl",
          price: 650.0,
          description: "Serves 8-10 people",
        },
        {
          id: 2,
          name: "4-6 ppl",
          price: 350.0,
          description: "Serves 4-6 people",
        },
        {
          id: 3,
          name: "2-3 ppl",
          price: 180.0,
          description: "Serves 2-3 people",
        },
      ],

      // Cart Sidebar Data
      showCartSidebar: false,
      cartItems: [],

      // ✅ Checkout Page Data
      showCheckoutPage: false,

      // Toast Messages
      showSuccessToast: false,
      showDeleteToast: false,
      successMessage: "",
      deleteMessage: "",
    };
  },
  computed: {
    filteredItems() {
      if (this.activeCategory === "all") {
        return this.menuItems;
      }
      return this.menuItems.filter(
        (item) => item.category === this.activeCategory
      );
    },

    cartSubtotal() {
      return this.cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );
    },

    deliveryCharge() {
      return this.cartSubtotal > 50 ? 0 : 5.99;
    },

    estimatedTax() {
      return this.cartSubtotal * 0.0825;
    },

    tipAmount() {
      return 0;
    },

    estimatedTotal() {
      return (
        this.cartSubtotal +
        this.deliveryCharge +
        this.estimatedTax +
        this.tipAmount
      );
    },
  },
  mounted() {
    this.fetchProducts();
    this.selectedSize = this.sizeOptions[0];
    this.loadCartFromLocalStorage();
  },
  methods: {
    async fetchProducts() {
      this.loading = true;
      this.error = null;

      try {
        const API_URL = "http://localhost:8000/api/products";
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          this.menuItems = data.products.map((item) => ({
            ...item,
            category: this.getCategoryFromImage(item.image),
            isNew: Math.random() > 0.7,
            isVeg: Math.random() > 0.5,
            originalPrice:
              Math.random() > 0.8 ? (item.price * 1.2).toFixed(2) : null,
            discount:
              Math.random() > 0.8 ? Math.floor(Math.random() * 30) + 10 : null,
          }));
        } else {
          this.error = data.message || "Failed to load menu items";
        }
      } catch (err) {
        this.error = `Network error: ${err.message}`;
      } finally {
        this.loading = false;
      }
    },

    // New method to assign categories based on image URLs
    getCategoryFromImage(imageUrl) {
      const url = imageUrl.toLowerCase();

      // Appetizers - images containing starter, soup, salad, appetizer
      if (
        url.includes("starter") ||
        url.includes("soup") ||
        url.includes("salad") ||
        url.includes("appetizer") ||
        url.includes("bruschetta") ||
        url.includes("samosa")
      ) {
        return "appetizer";
      }

      // Main Course - images containing main, curry, biryani, rice, pasta
      if (
        url.includes("main") ||
        url.includes("curry") ||
        url.includes("biryani") ||
        url.includes("rice") ||
        url.includes("pasta") ||
        url.includes("noodles") ||
        url.includes("pizza") ||
        url.includes("burger") ||
        url.includes("sandwich")
      ) {
        return "main";
      }

      // Desserts - images containing dessert, cake, icecream, sweet
      if (
        url.includes("dessert") ||
        url.includes("cake") ||
        url.includes("icecream") ||
        url.includes("sweet") ||
        url.includes("pastry") ||
        url.includes("chocolate") ||
        url.includes("brownie") ||
        url.includes("pudding")
      ) {
        return "dessert";
      }

      // Beverages - images containing drink, juice, coffee, tea, beverage
      if (
        url.includes("drink") ||
        url.includes("juice") ||
        url.includes("coffee") ||
        url.includes("tea") ||
        url.includes("beverage") ||
        url.includes("smoothie") ||
        url.includes("mocktail") ||
        url.includes("shake") ||
        url.includes("soda")
      ) {
        return "beverage";
      }

      // Default fallback - random category
      const categories = ["appetizer", "main", "dessert", "beverage"];
      return categories[Math.floor(Math.random() * categories.length)];
    },

    // LocalStorage functionality for cart persistence
    saveCartToLocalStorage() {
      localStorage.setItem("cartItems", JSON.stringify(this.cartItems));
    },

    loadCartFromLocalStorage() {
      const savedCart = localStorage.getItem("cartItems");
      if (savedCart) {
        try {
          this.cartItems = JSON.parse(savedCart);
        } catch (error) {
          console.error("Error loading cart from localStorage:", error);
          this.cartItems = [];
        }
      }
    },

    filterByCategory(category) {
      this.activeCategory = category;
    },

    // Cart Toggle Functionality
    toggleCartSidebar() {
      this.showCartSidebar = !this.showCartSidebar;
    },

    openAddToCartModal(item) {
      this.selectedItem = item;
      this.selectedSize = this.sizeOptions[0];
      this.additionalInstructions = "";
      this.showAddToCartModal = true;
    },

    closeAddToCartModal() {
      this.showAddToCartModal = false;
      this.selectedItem = null;
    },

    addToCart() {
      if (!this.selectedItem || !this.selectedSize) return;

      const cartItem = {
        uniqueId: Date.now() + Math.random(),
        id: this.selectedItem.id,
        name: this.selectedItem.name,
        price: this.selectedSize.price,
        size: this.selectedSize,
        instructions: this.additionalInstructions,
        quantity: 1,
        image: this.selectedItem.image,
      };

      this.cartItems.push(cartItem);
      this.saveCartToLocalStorage();

      // Show success toast
      this.successMessage = `${this.selectedItem.name} added to cart successfully!`;
      this.showSuccessToast = true;

      // Close modal and open cart sidebar
      this.closeAddToCartModal();
      this.showCartSidebar = true;

      // Auto hide toast after 3 seconds
      setTimeout(() => {
        this.showSuccessToast = false;
      }, 3000);
    },

    increaseQuantity(index) {
      this.cartItems[index].quantity++;
      this.saveCartToLocalStorage();
    },

    decreaseQuantity(index) {
      if (this.cartItems[index].quantity > 1) {
        this.cartItems[index].quantity--;
        this.saveCartToLocalStorage();
      }
    },

    removeFromCart(index, itemName) {
      // Remove the item from cart
      this.cartItems.splice(index, 1);
      this.saveCartToLocalStorage();

      // Show delete toast
      this.deleteMessage = `${itemName} removed from cart!`;
      this.showDeleteToast = true;

      // Auto hide toast after 3 seconds
      setTimeout(() => {
        this.showDeleteToast = false;
      }, 3000);
    },

    closeCartSidebar() {
      this.showCartSidebar = false;
    },

    toggleFavorite(item) {
      const index = this.favorites.findIndex((fav) => fav.id === item.id);
      if (index > -1) {
        this.favorites.splice(index, 1);
      } else {
        this.favorites.push(item);
      }
    },

    isFavorite(item) {
      return this.favorites.some((fav) => fav.id === item.id);
    },

    quickView(item) {
      this.selectedItem = item;
    },

    closeModal() {
      this.selectedItem = null;
    },

    loadMore() {
      // Implement load more functionality
      console.log("Loading more items...");
    },

    // ✅ CHECKOUT METHODS
    openCheckout() {
      if (this.cartItems.length === 0) {
        alert("Your cart is empty! Please add some items before checkout.");
        return;
      }
      this.showCartSidebar = false;
      this.showCheckoutPage = true;
    },

    closeCheckout() {
      this.showCheckoutPage = false;
    },

    clearCart() {
      this.cartItems = [];
      localStorage.removeItem("cartItems");
      this.successMessage = "Order placed successfully! Cart cleared.";
      this.showSuccessToast = true;
      setTimeout(() => {
        this.showSuccessToast = false;
      }, 3000);
    },
  },
};
</script>

<style scoped>
/* ============================
   CART TOGGLE BUTTON STYLES
============================ */
.cart-toggle-btn {
  position: fixed;
  top: 50%;
  right: 20px;
  transform: translateY(-50%);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 15px 20px;
  border-radius: 50px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
  z-index: 999;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 60px;
  height: 60px;
}

.cart-toggle-btn:hover {
  transform: translateY(-50%) scale(1.05);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
}

.cart-toggle-btn.items-added {
  background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
  animation: pulse 2s infinite;
}

.cart-count {
  background: #e74c3c;
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  position: absolute;
  top: -5px;
  right: -5px;
  animation: bounce 0.5s ease;
}

.cart-text {
  font-size: 0.9rem;
  white-space: nowrap;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(39, 174, 96, 0.7);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(39, 174, 96, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(39, 174, 96, 0);
  }
}

@keyframes bounce {
  0%,
  20%,
  60%,
  100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-5px);
  }
  80% {
    transform: translateY(-3px);
  }
}

/* ============================
   CART SIDEBAR BACK BUTTON STYLES
============================ */
.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.cart-title-section {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.back-button {
  background: none;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #666;
  font-size: 1.1rem;
}

.back-button:hover {
  background: #f8f9fa;
  color: #667eea;
}

.title-content {
  display: flex;
  flex-direction: column;
}

.title-content h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.item-count {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.25rem;
}

.cart-close {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #666;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.cart-close:hover {
  background: #f8f9fa;
}

/* ============================
   EXISTING BASE STYLES (UNCHANGED)
============================ */
.menu {
  padding: 100px 0;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  min-height: 100vh;
  position: relative;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* ============================
   SECTION HEADER
============================ */
.section-header {
  text-align: center;
  margin-bottom: 4rem;
}

.section-title {
  font-size: 3rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 1rem;
}

.section-subtitle {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 2rem;
}

.divider {
  width: 100px;
  height: 4px;
  background: linear-gradient(to right, #667eea, #764ba2);
  margin: 0 auto;
  border-radius: 2px;
  position: relative;
}

.divider::after {
  content: "";
  position: absolute;
  top: -2px;
  left: 50%;
  transform: translateX(-50%);
  width: 20px;
  height: 8px;
  background: #ff7b00;
  border-radius: 4px;
}

/* ============================
   CATEGORY FILTERS
============================ */
.category-filters {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 3rem;
}

.category-btn {
  background: white;
  border: 2px solid #e9ecef;
  padding: 12px 24px;
  border-radius: 50px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-btn:hover {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-2px);
}

.category-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

/* ============================
   MENU GRID & CARDS
============================ */
.menu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.menu-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: all 0.4s ease;
  position: relative;
  display: flex;
  flex-direction: column;
}

.menu-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
}

/* Card Image */
.card-image {
  height: 220px;
  position: relative;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.menu-card:hover .card-image img {
  transform: scale(1.1);
}

.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: all 0.3s ease;
}

.menu-card:hover .card-overlay {
  opacity: 1;
}

.quick-view-btn {
  background: white;
  color: #333;
  border: none;
  padding: 12px 20px;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.quick-view-btn:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

/* Card Badges */
.card-badges {
  position: absolute;
  top: 15px;
  left: 15px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.badge {
  padding: 6px 12px;
  border-radius: 15px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.badge-popular {
  background: linear-gradient(135deg, #ff7b00, #ff9500);
  color: white;
}

.badge-new {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.badge-veg {
  background: white;
  color: #27ae60;
  border: 1px solid #27ae60;
}

/* Favorite Button */
.favorite-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  background: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.favorite-btn:hover {
  background: #ff4757;
  color: white;
  transform: scale(1.1);
}

.favorite-btn .fa-heart {
  color: #ff4757;
}

.favorite-btn:hover .fa-heart {
  color: white;
}

/* Card Content */
.card-content {
  padding: 1.5rem;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.item-title {
  font-size: 1.3rem;
  font-weight: 700;
  color: #2c3e50;
  line-height: 1.3;
  flex: 1;
  margin-right: 1rem;
}

.rating {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #27ae60;
  color: white;
  padding: 4px 8px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.rating .fa-star {
  font-size: 0.7rem;
}

.item-description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.price-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
}

.original-price {
  font-size: 0.9rem;
  color: #999;
  text-decoration: line-through;
}

.discount {
  font-size: 0.8rem;
  color: #e74c3c;
  font-weight: 600;
}

.add-to-cart-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
}

.add-to-cart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

/* ============================
   ADD TO CART MODAL STYLES
============================ */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 15px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
}

.modal-close {
  position: absolute;
  top: 15px;
  right: 15px;
  background: #f8f9fa;
  border: none;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 10;
}

.modal-close:hover {
  background: #e9ecef;
}

.modal-product {
  display: flex;
  flex-direction: column;
}

.product-image {
  height: 250px;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-details {
  padding: 1.5rem;
}

.product-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.product-description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.dietary-tags {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.dietary-tag {
  background: #f8f9fa;
  color: #666;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.size-selection {
  margin-bottom: 1.5rem;
}

.size-title {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.75rem;
}

.size-options {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.size-option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.size-option:hover {
  border-color: #667eea;
}

.size-option.selected {
  border-color: #667eea;
  background: #f8f9ff;
}

.size-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
}

.size-name {
  font-weight: 600;
  color: #2c3e50;
}

.size-description {
  font-size: 0.8rem;
  color: #666;
}

.size-price {
  font-weight: 700;
  color: #667eea;
  font-size: 1.1rem;
}

.additional-instructions {
  margin-bottom: 1.5rem;
}

.instructions-title {
  font-size: 1rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.75rem;
}

.instructions-textarea {
  width: 100%;
  min-height: 80px;
  padding: 0.75rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  resize: vertical;
  font-family: inherit;
  font-size: 0.9rem;
}

.instructions-textarea:focus {
  outline: none;
  border-color: #667eea;
}

.modal-add-to-cart-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.modal-add-to-cart-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

/* ============================
   TOAST MESSAGE STYLES
============================ */
.success-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #27ae60;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  z-index: 1100;
  animation: slideInRight 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.delete-toast {
  position: fixed;
  top: 80px;
  right: 20px;
  background: #e74c3c;
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  z-index: 1100;
  animation: slideInRight 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* ============================
   CART SIDEBAR STYLES
============================ */
.cart-sidebar {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  height: 100vh;
  background: white;
  box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
  z-index: 1050;
  transition: right 0.3s ease;
  display: flex;
  flex-direction: column;
}

.cart-sidebar.active {
  right: 0;
}

.cart-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1040;
}

.cart-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.minimum-order {
  background: #fff3cd;
  color: #856404;
  padding: 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cart-item {
  padding: 1rem;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: #f8f9fa;
  display: flex;
  gap: 1rem;
}

.item-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cart-item-info {
  flex: 1;
}

.cart-item-info h4 {
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
}

.cart-item-price {
  color: #667eea;
  font-weight: 600;
  font-size: 0.9rem;
}

.cart-item-instructions {
  color: #666;
  font-size: 0.8rem;
  font-style: italic;
  margin: 0.5rem 0 0 0;
}

.cart-item-controls {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.qty-btn {
  background: white;
  border: 1px solid #ddd;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.3s ease;
}

.qty-btn:hover {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.quantity {
  font-weight: 600;
  min-width: 25px;
  text-align: center;
}

.remove-btn {
  background: none;
  border: none;
  color: #e74c3c;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.remove-btn:hover {
  color: #c0392b;
}

.empty-cart {
  text-align: center;
  padding: 2rem 1rem;
  color: #666;
}

.empty-cart i {
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: #bdc3c7;
}

.empty-cart h4 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.empty-cart p {
  margin: 0;
}

.cart-footer {
  border-top: 1px solid #e9ecef;
  padding: 1.5rem;
  background: white;
}

.cart-totals {
  margin-bottom: 1.5rem;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  color: #666;
  font-size: 0.9rem;
}

.grand-total {
  font-weight: 600;
  color: #2c3e50;
  font-size: 1.1rem;
}

.divider {
  height: 1px;
  background: #e9ecef;
  margin: 0.75rem 0;
}

.checkout-btn {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.checkout-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

/* ============================
   LOADING & ERROR STATES
============================ */
.loading-state {
  text-align: center;
  padding: 4rem;
}

.loading-spinner {
  margin-bottom: 1.5rem;
}

.spinner-circle {
  width: 60px;
  height: 60px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

.loading-text {
  color: #666;
  font-size: 1.1rem;
}

.error-state {
  text-align: center;
  padding: 4rem;
}

.error-icon {
  font-size: 3rem;
  color: #e74c3c;
  margin-bottom: 1.5rem;
}

.error-title {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.error-message {
  color: #666;
  margin-bottom: 2rem;
}

.btn-retry {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-retry:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.empty-state {
  text-align: center;
  padding: 4rem;
}

.empty-icon {
  font-size: 4rem;
  color: #bdc3c7;
  margin-bottom: 1.5rem;
}

.empty-title {
  font-size: 1.5rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.empty-message {
  color: #666;
}

/* ============================
   LOAD MORE SECTION
============================ */
.load-more-section {
  text-align: center;
  margin-top: 3rem;
}

.btn-load-more {
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
  padding: 12px 30px;
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-load-more:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

/* ============================
   RESPONSIVE DESIGN
============================ */
@media (max-width: 768px) {
  .menu {
    padding: 60px 0;
  }

  .section-title {
    font-size: 2.2rem;
  }

  .menu-grid {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.5rem;
  }

  .category-filters {
    gap: 0.5rem;
  }

  .category-btn {
    padding: 10px 16px;
    font-size: 0.9rem;
  }

  .modal-content {
    margin: 20px;
    max-width: none;
  }

  .cart-sidebar {
    width: 100%;
    right: -100%;
  }

  .cart-toggle-btn {
    right: 10px;
    padding: 12px 15px;
  }

  .cart-text {
    display: none;
  }

  .cart-title-section {
    gap: 0.75rem;
  }

  .back-button {
    width: 35px;
    height: 35px;
    font-size: 1rem;
  }
}

@media (max-width: 576px) {
  .menu {
    padding: 40px 0;
  }

  .container {
    padding: 0 15px;
  }

  .section-title {
    font-size: 1.8rem;
  }

  .menu-grid {
    grid-template-columns: 1fr;
  }

  .product-details {
    padding: 1rem;
  }

  .cart-body {
    padding: 1rem;
  }

  .cart-item {
    flex-direction: column;
    gap: 0.75rem;
  }

  .cart-item-controls {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .cart-title-section {
    gap: 0.5rem;
  }

  .title-content h3 {
    font-size: 1.1rem;
  }

  .item-count {
    font-size: 0.8rem;
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>

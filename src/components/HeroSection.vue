<template>
  <div>
    <section class="hero" id="home">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">
            A Mediterranean<br>
            Catering for Your<br>
            <span class="highlight">Special Event!</span>
          </h1>
          <p class="hero-description">
            Corporate events, team lunches, or group orders. Our Team is here to
            satisfy every need with our delicious Mediterranean cuisine.
          </p>
          <div class="hero-buttons">
            <a href="#order" class="btn-primary" @click.prevent="openDeliveryModal">Order Catering</a>
            <a href="#menu" class="btn-secondary">View PDF Menu</a>
          </div>
        </div>
        <div class="hero-image">
          <div class="carousel-container">
            <div class="carousel" ref="carousel">
              <div 
                v-for="(image, index) in images" 
                :key="index" 
                class="carousel-slide"
                :class="{ active: currentSlide === index }"
              >
                <img :src="image.src" :alt="image.alt" />
                <div class="slide-caption">{{ image.caption }}</div>
              </div>
            </div>
            
            <!-- Navigation arrows -->
            <button class="carousel-nav prev" @click="prevSlide">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M15 18L9 12L15 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            <button class="carousel-nav next" @click="nextSlide">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
            
            <!-- Indicators -->
            <div class="carousel-indicators">
              <button 
                v-for="(image, index) in images" 
                :key="index" 
                class="indicator" 
                :class="{ active: currentSlide === index }"
                @click="goToSlide(index)"
              ></button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Orders Section -->
    <section class="orders-section" id="orders">
      <div class="container">
        <div class="section-header">
          <h2>Recent Orders</h2>
          <div class="header-actions">
            <div class="filter-tabs">
              <button 
                class="filter-tab" 
                :class="{ active: activeFilter === 'all' }"
                @click="activeFilter = 'all'"
              >
                All Orders
              </button>
              <button 
                class="filter-tab" 
                :class="{ active: activeFilter === 'pickup' }"
                @click="activeFilter = 'pickup'"
              >
                Pickup
              </button>
              <button 
                class="filter-tab" 
                :class="{ active: activeFilter === 'delivery' }"
                @click="activeFilter = 'delivery'"
              >
                Delivery
              </button>
            </div>
            <button 
              v-if="filteredOrders.length > 0" 
              class="btn-danger" 
              @click="confirmDeleteAll"
              :disabled="isDeleting"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" 
                      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              Delete All
            </button>
          </div>
        </div>

        <!-- No Orders Message -->
        <div v-if="filteredOrders.length === 0" class="no-orders">
          <div class="no-orders-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 10h18M7 15h1m4 0h1m-6 4h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" 
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <h3>No Orders Yet</h3>
          <p>Submit your first catering order to see it displayed here.</p>
          <button class="btn-primary" @click="openDeliveryModal">Place Your First Order</button>
        </div>

        <!-- Orders Grid -->
        <div v-else class="orders-grid">
          <!-- Pickup Orders -->
          <div v-if="showPickupSection" class="order-category">
            <h3 class="category-title">
              <span class="category-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 10H3M16 2v4M8 2v4M7 14h4M7 18h10M5 22h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" 
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              Pickup Orders ({{ pickupOrders.length }})
            </h3>
            <div class="orders-list">
              <div 
                v-for="order in pickupOrders" 
                :key="order.id" 
                class="order-card pickup-card"
              >
                <div class="order-header">
                  <div class="order-type-badge pickup-badge">
                    Pickup
                  </div>
                  <div class="order-actions">
                    <div class="order-date">
                      {{ formatDate(order.orderDetails.date) }} at {{ formatTime(order.orderDetails.time) }}
                    </div>
                    <button class="btn-delete" @click="confirmDeleteOrder(order)" title="Delete Order">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" 
                              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div class="order-content">
                  <div class="customer-info">
                    <h4>{{ order.contactInfo.firstName }} {{ order.contactInfo.lastName }}</h4>
                    <p>{{ order.contactInfo.email }}</p>
                    <p>{{ order.contactInfo.phone }}</p>
                  </div>
                  
                  <div class="order-details">
                    <div class="detail-item">
                      <span class="detail-label">Location:</span>
                      <span class="detail-value">{{ getLocationName(order.location) }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">Guests:</span>
                      <span class="detail-value">{{ order.orderDetails.guests }} people</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">Order ID:</span>
                      <span class="detail-value order-id">{{ order.id }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="order-footer">
                  <div class="order-status preparing">
                    Preparing
                  </div>
                  <div class="footer-actions">
                    <button class="btn-action" @click="viewOrderDetails(order)">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Delivery Orders -->
          <div v-if="showDeliverySection" class="order-category">
            <h3 class="category-title">
              <span class="category-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3h7a2 2 0 012 2v7M12 3H5a2 2 0 00-2 2v7M12 3v18M5 21l-2-9 9-2M19 21l2-9-9-2" 
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              Delivery Orders ({{ deliveryOrders.length }})
            </h3>
            <div class="orders-list">
              <div 
                v-for="order in deliveryOrders" 
                :key="order.id" 
                class="order-card delivery-card"
              >
                <div class="order-header">
                  <div class="order-type-badge delivery-badge">
                    Delivery
                  </div>
                  <div class="order-actions">
                    <div class="order-date">
                      {{ formatDate(order.orderDetails.date) }} at {{ formatTime(order.orderDetails.time) }}
                    </div>
                    <button class="btn-delete" @click="confirmDeleteOrder(order)" title="Delete Order">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" 
                              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div class="order-content">
                  <div class="customer-info">
                    <h4>{{ order.contactInfo.firstName }} {{ order.contactInfo.lastName }}</h4>
                    <p>{{ order.contactInfo.email }}</p>
                    <p>{{ order.contactInfo.phone }}</p>
                  </div>
                  
                  <div class="order-details">
                    <div class="detail-item">
                      <span class="detail-label">Address:</span>
                      <span class="detail-value">
                        {{ order.deliveryAddress.streetAddress }}, 
                        {{ order.deliveryAddress.city }}, 
                        {{ order.deliveryAddress.state }} {{ order.deliveryAddress.zipCode }}
                      </span>
                    </div>
                    <div v-if="order.deliveryAddress.companyName" class="detail-item">
                      <span class="detail-label">Company:</span>
                      <span class="detail-value">{{ order.deliveryAddress.companyName }}</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">Guests:</span>
                      <span class="detail-value">{{ order.orderDetails.guests }} people</span>
                    </div>
                    <div class="detail-item">
                      <span class="detail-label">Order ID:</span>
                      <span class="detail-value order-id">{{ order.id }}</span>
                    </div>
                  </div>
                </div>
                
                <div class="order-footer">
                  <div class="order-status scheduled">
                    Scheduled
                  </div>
                  <div class="footer-actions">
                    <button class="btn-action" @click="viewOrderDetails(order)">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Delivery Type Modal -->
    <div v-if="showDeliveryModal" class="modal-overlay" @click="closeDeliveryModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>{{ getCurrentStepTitle() }}</h2>
          <button class="close-btn" @click="closeDeliveryModal">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        
        <!-- Step 1: Delivery Type -->
        <div v-if="currentStep === 1" class="modal-body">
          <p class="modal-question">How would you like to get your order?</p>
          
          <div class="delivery-options">
            <div 
              class="option-card" 
              :class="{ selected: selectedOption === 'pickup' }"
              @click="selectOption('pickup')"
            >
              <div class="option-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 10H3M16 2v4M8 2v4M7 14h4M7 18h10M5 22h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" 
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div class="option-text">
                <h3>Pick Up</h3>
                <p>Collect your order from our location</p>
              </div>
              <input type="radio" name="deliveryType" v-model="selectedOption" value="pickup" class="radio-input">
            </div>
            
            <div 
              class="option-card" 
              :class="{ selected: selectedOption === 'delivery' }"
              @click="selectOption('delivery')"
            >
              <div class="option-icon">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3h7a2 2 0 012 2v7M12 3H5a2 2 0 00-2 2v7M12 3v18M5 21l-2-9 9-2M19 21l2-9-9-2" 
                        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div class="option-text">
                <h3>Delivery</h3>
                <p>We'll deliver to your location</p>
              </div>
              <input type="radio" name="deliveryType" v-model="selectedOption" value="delivery" class="radio-input">
            </div>
          </div>
          
          <div class="progress-indicators">
            <div v-for="n in 4" :key="n" class="progress-dot" :class="{ active: n === currentStep }"></div>
          </div>
          
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeliveryModal">Cancel</button>
            <button class="btn-next" :disabled="!selectedOption" @click="handleStep1Next">Next</button>
          </div>
        </div>

        <!-- Step 2: Pickup Location (Only for Pickup) -->
        <div v-if="currentStep === 2 && selectedOption === 'pickup'" class="modal-body">
          <button class="back-btn" @click="goToStep(1)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Back
          </button>

          <div class="location-options">
            <div 
              class="location-card" 
              :class="{ selected: selectedLocation === 'Varachha' }"
              @click="selectLocation('Varachha')"
            >
              <div class="location-header">
                <h3>Varachha</h3>
                <input type="radio" name="location" v-model="selectedLocation" value="Varachha" class="radio-input">
              </div>
              <div class="location-details">
                <p class="address">Hirabague</p>
                <p class="hours">Thu-Sat: 11:00 AM to 10:00 PM</p>
                <p class="hours">Sun-Wed: 11:00 AM to 9:00 PM</p>
                <p class="phone">832-570-4770</p>
              </div>
            </div>
            
            <div 
              class="location-card" 
              :class="{ selected: selectedLocation === 'garden-oaks' }"
              @click="selectLocation('garden-oaks')"
            >
              <div class="location-header">
                <h3>Mota Varachha</h3>
                <input type="radio" name="location" v-model="selectedLocation" value="garden-oaks" class="radio-input">
              </div>
              <div class="location-details">
                <p class="address">AR Mall</p>
                <p class="hours">Mon-Fri: 11:00 AM to 9:00 PM</p>
                <p class="hours">Sat: 11:00 AM to 9:00 PM</p>
                <p class="hours">Sun: 11:00 AM to 8:00 PM</p>
                <p class="phone">713-942-2321</p>
              </div>
            </div>
          </div>
          
          <div class="progress-indicators">
            <div v-for="n in 4" :key="n" class="progress-dot" :class="{ active: n === currentStep }"></div>
          </div>
          
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeliveryModal">Cancel</button>
            <button class="btn-next" :disabled="!selectedLocation" @click="goToStep(3)">Next</button>
          </div>
        </div>

        <!-- Step 2: Delivery Address (Only for Delivery) -->
        <div v-if="currentStep === 2 && selectedOption === 'delivery'" class="modal-body">
          <button class="back-btn" @click="goToStep(1)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Back
          </button>

          <div class="form-group">
            <label for="streetAddress">Street Address</label>
            <input 
              type="text" 
              id="streetAddress" 
              v-model="deliveryAddress.streetAddress" 
              class="form-input"
              placeholder="Enter your street address"
              required
            >
            <span v-if="errors.streetAddress" class="error-message">{{ errors.streetAddress }}</span>
          </div>

          <div class="form-group">
            <label for="companyName">Company Name (Optional)</label>                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
            <input 
              type="text" 
              id="companyName" 
              v-model="deliveryAddress.companyName" 
              class="form-input"
              placeholder="Enter company name"
            >
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="city">City</label>
              <input 
                type="text" 
                id="city" 
                v-model="deliveryAddress.city" 
                class="form-input"
                placeholder="Enter city"
                required
              >
              <span v-if="errors.city" class="error-message">{{ errors.city }}</span>
            </div>

            <div class="form-group">
              <label for="state">State</label>
              <input 
                type="text" 
                id="state" 
                v-model="deliveryAddress.state" 
                class="form-input"
                placeholder="Enter state"
                required
              >
              <span v-if="errors.state" class="error-message">{{ errors.state }}</span>
            </div>
          </div>

          <div class="form-group">
            <label for="zipCode">Zip Code</label>
            <input 
              type="text" 
              id="zipCode" 
              v-model="deliveryAddress.zipCode" 
              class="form-input"
              placeholder="Enter zip code"
              required
            >
            <span v-if="errors.zipCode" class="error-message">{{ errors.zipCode }}</span>
          </div>
          
          <div class="progress-indicators">
            <div v-for="n in 4" :key="n" class="progress-dot" :class="{ active: n === currentStep }"></div>
          </div>
          
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeliveryModal">Cancel</button>
            <button class="btn-next" @click="validateDeliveryAddress">Next</button>
          </div>
        </div>

        <!-- Step 3: Date, Time & Guests -->
        <div v-if="currentStep === 3" class="modal-body">
          <button class="back-btn" @click="goToStep(2)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Back
          </button>

          <div class="form-group">
            <label for="date">Date</label>
            <input 
              type="date" 
              id="date" 
              v-model="orderDetails.date" 
              :min="minDate"
              class="form-input"
              required
            >
            <span v-if="errors.date" class="error-message">{{ errors.date }}</span>
          </div>

          <div class="form-group">
            <label for="time">Time</label>
            <input 
              type="time" 
              id="time" 
              v-model="orderDetails.time" 
              class="form-input"
              required
            >
            <span v-if="errors.time" class="error-message">{{ errors.time }}</span>
          </div>

          <div class="form-group">
            <label for="guests">How many guests?</label>
            <input 
              type="number" 
              id="guests" 
              v-model.number="orderDetails.guests" 
              min="1"
              class="form-input"
              placeholder="Enter number of guests"
              required
            >
            <span v-if="errors.guests" class="error-message">{{ errors.guests }}</span>
          </div>
          
          <div class="progress-indicators">
            <div v-for="n in 4" :key="n" class="progress-dot" :class="{ active: n === currentStep }"></div>
          </div>
          
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeliveryModal">Cancel</button>
            <button class="btn-next" @click="validateStep3">Next</button>
          </div>
        </div>

        <!-- Step 4: Contact Information -->
        <div v-if="currentStep === 4" class="modal-body">
          <button class="back-btn" @click="goToStep(3)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Back
          </button>

          <div class="form-row">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input 
                type="text" 
                id="firstName" 
                v-model="contactInfo.firstName" 
                class="form-input"
                placeholder="Enter your first name"
                required
              >
              <span v-if="errors.firstName" class="error-message">{{ errors.firstName }}</span>
            </div>

            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input 
                type="text" 
                id="lastName" 
                v-model="contactInfo.lastName" 
                class="form-input"
                placeholder="Enter your last name"
                required
              >
              <span v-if="errors.lastName" class="error-message">{{ errors.lastName }}</span>
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input 
              type="email" 
              id="email" 
              v-model="contactInfo.email" 
              class="form-input"
              placeholder="Enter your email"
              required
            >
            <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
          </div>

          <div class="form-group">
            <label for="phone">Contact Number</label>
            <input 
              type="tel" 
              id="phone" 
              v-model="contactInfo.phone" 
              class="form-input"
              placeholder="Enter your phone number"
              required
            >
            <span v-if="errors.phone" class="error-message">{{ errors.phone }}</span>
          </div>
          
          <div class="progress-indicators">
            <div v-for="n in 4" :key="n" class="progress-dot" :class="{ active: n === currentStep }"></div>
          </div>
          
          <div class="modal-actions">
            <button class="btn-cancel" @click="closeDeliveryModal">Cancel</button>
            <button class="btn-next" @click="submitOrder">Done</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Import SweetAlert2
import Swal from 'sweetalert2'

export default {
  name: 'HeroSection',
  data() {
    const today = new Date();
    const minDate = today.toISOString().split('T')[0];
    
    return {
      currentSlide: 0,
      autoPlayInterval: null,
      showDeliveryModal: false,
      currentStep: 1,
      selectedOption: null,
      selectedLocation: null,
      minDate: minDate,
      activeFilter: 'all',
      orders: [],
      orderDetails: {
        date: '',
        time: '',
        guests: null
      },
      deliveryAddress: {
        streetAddress: '',
        companyName: '',
        city: '',
        state: '',
        zipCode: ''
      },
      contactInfo: {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      },
      errors: {},
      isDeleting: false,
      images: [
        {
          src: 'https://images.unsplash.com/photo-1595708684082-a173bb3a06c5?ixlib=rb-1.2.1&w=600&h=400&fit=crop',
          alt: 'Mediterranean Appetizers',
          caption: 'Fresh Mediterranean Appetizers'
        },
        {
          src: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?ixlib=rb-1.2.1&w=600&h=400&fit=crop',
          alt: 'Grilled Mediterranean Dishes',
          caption: 'Dosa'
        },
        {
          src: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
          alt: 'Mediterranean Desserts',
          caption: 'Delicious Mediterranean Desserts'
        },
        {
          src: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?ixlib=rb-1.2.1&w=600&h=400&fit=crop',  
          alt: 'Mediterranean Desserts',
          caption: 'Momos with Spicy Sauce'
        }
      ]
    }
  },
  computed: {
    filteredOrders() {
      if (this.activeFilter === 'all') {
        return this.orders;
      }
      return this.orders.filter(order => order.deliveryType === this.activeFilter);
    },
    pickupOrders() {
      return this.filteredOrders.filter(order => order.deliveryType === 'pickup');
    },
    deliveryOrders() {
      return this.filteredOrders.filter(order => order.deliveryType === 'delivery');
    },
    showPickupSection() {
      return this.activeFilter === 'all' || this.activeFilter === 'pickup';
    },
    showDeliverySection() {
      return this.activeFilter === 'all' || this.activeFilter === 'delivery';
    }
  },
  mounted() {
    this.startAutoPlay();
    // Load orders from localStorage if available
    const savedOrders = localStorage.getItem('cateringOrders');
    if (savedOrders) {
      this.orders = JSON.parse(savedOrders);
    }
  },
  beforeUnmount() {
    this.stopAutoPlay();
  },
  methods: {
    nextSlide() {
      this.currentSlide = (this.currentSlide + 1) % this.images.length;
    },
    prevSlide() {
      this.currentSlide = (this.currentSlide - 1 + this.images.length) % this.images.length;
    },
    goToSlide(index) {
      this.currentSlide = index;
    },
    startAutoPlay() {
      this.autoPlayInterval = setInterval(() => {
        this.nextSlide();
      }, 5000);
    },
    stopAutoPlay() {
      if (this.autoPlayInterval) {
        clearInterval(this.autoPlayInterval);
        this.autoPlayInterval = null;
      }
    },
    openDeliveryModal() {
      this.showDeliveryModal = true;
      this.currentStep = 1;
      this.resetForm();
    },
    closeDeliveryModal() {
      this.showDeliveryModal = false;
      this.resetForm();
    },
    selectOption(option) {
      this.selectedOption = option;
    },
    selectLocation(location) {
      this.selectedLocation = location;
    },
    goToStep(step) {
      this.currentStep = step;
      this.errors = {};
    },
    getCurrentStepTitle() {
      const titles = {
        1: 'Delivery Type',
        2: this.selectedOption === 'pickup' ? 'Pickup Location' : 'Delivery Address',
        3: this.selectedOption === 'pickup' ? 'Pickup Date & Time' : 'Delivery Date & Time',
        4: 'Contact Information'
      };
      return titles[this.currentStep];
    },
    handleStep1Next() {
      if (this.selectedOption === 'pickup') {
        this.goToStep(2);
      } else if (this.selectedOption === 'delivery') {
        this.goToStep(2);
      }
    },
    validateDeliveryAddress() {
      this.errors = {};
      
      if (!this.deliveryAddress.streetAddress.trim()) {
        this.errors.streetAddress = 'Street address is required';
      }
      
      if (!this.deliveryAddress.city.trim()) {
        this.errors.city = 'City is required';
      }
      
      if (!this.deliveryAddress.state.trim()) {
        this.errors.state = 'State is required';
      }
      
      if (!this.deliveryAddress.zipCode.trim()) {
        this.errors.zipCode = 'Zip code is required';
      } else if (!this.isValidZipCode(this.deliveryAddress.zipCode)) {
        this.errors.zipCode = 'Please enter a valid zip code';
      }
      
      if (Object.keys(this.errors).length === 0) {
        this.goToStep(3);
      }
    },
    validateStep3() {
      this.errors = {};
      
      if (!this.orderDetails.date) {
        this.errors.date = 'Date is required';
      }
      
      if (!this.orderDetails.time) {
        this.errors.time = 'Time is required';
      }
      
      if (!this.orderDetails.guests || this.orderDetails.guests < 1) {
        this.errors.guests = 'Please enter number of guests (minimum 1)';
      }
      
      if (Object.keys(this.errors).length === 0) {
        this.goToStep(4);
      }
    },
    validateStep4() {
      this.errors = {};
      
      if (!this.contactInfo.firstName.trim()) {
        this.errors.firstName = 'First name is required';
      }
      
      if (!this.contactInfo.lastName.trim()) {
        this.errors.lastName = 'Last name is required';
      }
      
      if (!this.contactInfo.email.trim()) {
        this.errors.email = 'Email is required';
      } else if (!this.isValidEmail(this.contactInfo.email)) {
        this.errors.email = 'Please enter a valid email address';
      }
      
      if (!this.contactInfo.phone.trim()) {
        this.errors.phone = 'Phone number is required';
      } else if (!this.isValidPhone(this.contactInfo.phone)) {
        this.errors.phone = 'Please enter a valid phone number';
      }
      
      return Object.keys(this.errors).length === 0;
    },
    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
    isValidPhone(phone) {
      const phoneRegex = /^[+]?[1-9][\d]{0,15}$/;
      return phoneRegex.test(phone.replace(/[-s()]/g, ''));
    },
    isValidZipCode(zipCode) {
      const zipRegex = /^\d{5}(-\d{4})?$/;
      return zipRegex.test(zipCode);
    },
    submitOrder() {
      if (this.validateStep4()) {
        const orderData = {
          id: this.generateOrderId(),
          deliveryType: this.selectedOption,
          location: this.selectedOption === 'pickup' ? this.selectedLocation : null,
          deliveryAddress: this.selectedOption === 'delivery' ? { ...this.deliveryAddress } : null,
          orderDetails: { ...this.orderDetails },
          contactInfo: { ...this.contactInfo },
          createdAt: new Date().toISOString()
        };
        
        // Add to orders array
        this.orders.unshift(orderData);
        
        // Save to localStorage
        localStorage.setItem('cateringOrders', JSON.stringify(this.orders));
        
        console.log('Order submitted:', orderData);
        
        // SweetAlert Success Message
        Swal.fire({
          title: 'Order Submitted Successfully!',
          icon: 'success',

          confirmButtonText: 'Great!',
          confirmButtonColor: '#e6b325',
          customClass: {
            popup: 'sweet-alert-popup',
            title: 'sweet-alert-title',
            confirmButton: 'sweet-alert-confirm-btn'
          }
        });
        
        this.closeDeliveryModal();
      }
    },
    
    // Delete Order Methods
    confirmDeleteOrder(order) {
      Swal.fire({
        title: 'Delete Order?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        customClass: {
          popup: 'sweet-alert-popup',
          title: 'sweet-alert-title',
          confirmButton: 'sweet-alert-confirm-btn'
        }
      }).then((result) => {
        if (result.isConfirmed) {
          this.deleteOrder(order.id);
        }
      });
    },
    
    confirmDeleteAll() {
      if (this.filteredOrders.length === 0) return;
      
      Swal.fire({
        title: 'Delete All Orders?',
        html: `Are you sure you want to delete <strong>${this.filteredOrders.length} orders</strong>?<br>This action cannot be undone.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete all!',
        cancelButtonText: 'Cancel',
        customClass: {
          popup: 'sweet-alert-popup',
          title: 'sweet-alert-title',
          confirmButton: 'sweet-alert-confirm-btn'
        }
      }).then((result) => {
        if (result.isConfirmed) {
          this.deleteAllOrders();
        }
      });
    },
    
    deleteOrder(orderId) {
      this.isDeleting = true;
      
      // Simulate API call delay
      setTimeout(() => {
        this.orders = this.orders.filter(order => order.id !== orderId);
        localStorage.setItem('cateringOrders', JSON.stringify(this.orders));
        this.isDeleting = false;
        
        Swal.fire({
          title: 'Deleted!',
          text: 'Order has been deleted successfully.',
          icon: 'success',
          confirmButtonColor: '#e6b325',
          customClass: {
            popup: 'sweet-alert-popup',
            title: 'sweet-alert-title',
            confirmButton: 'sweet-alert-confirm-btn'
          }
        });
      }, 500);
    },
    
    deleteAllOrders() {
      this.isDeleting = true;
      
      // Simulate API call delay
      setTimeout(() => {
        if (this.activeFilter === 'all') {
          this.orders = [];
        } else {
          this.orders = this.orders.filter(order => order.deliveryType !== this.activeFilter);
        }
        
        localStorage.setItem('cateringOrders', JSON.stringify(this.orders));
        this.isDeleting = false;
        
        Swal.fire({
          title: 'Deleted!',
          text: 'All orders have been deleted successfully.',
          icon: 'success',
          confirmButtonColor: '#e6b325',
          customClass: {
            popup: 'sweet-alert-popup',
            title: 'sweet-alert-title',
            confirmButton: 'sweet-alert-confirm-btn'
          }
        });
      }, 500);
    },
    
    generateOrderId() {
      return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    },
    getLocationName(locationKey) {
      const locations = {
        'Varachha': 'Varachha - L.H. Road',
        'garden-oaks': 'Mota Varachha - AR Mall'
      };
      return locations[locationKey] || locationKey;
    },
    formatDate(dateString) {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    },
    formatTime(timeString) {
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const formattedHour = hour % 12 || 12;
      return `${formattedHour}:${minutes} ${ampm}`;
    },
    viewOrderDetails(order) {
      // SweetAlert for Order Details
      const deliveryType = order.deliveryType === 'pickup' ? 'Pickup' : 'Delivery';
      const locationInfo = order.deliveryType === 'pickup' 
        ? `<strong>Location:</strong> ${this.getLocationName(order.location)}`
        : `<strong>Address:</strong> ${order.deliveryAddress.streetAddress}, ${order.deliveryAddress.city}, ${order.deliveryAddress.state} ${order.deliveryAddress.zipCode}`;
      
      Swal.fire({
        title: `Order Details`,
        html: `
          <div style="text-align: left;">
            <p><strong>Customer : </strong> ${order.contactInfo.firstName} ${order.contactInfo.lastName}</p>
            <p><strong>Email : </strong> ${order.contactInfo.email}</p>
            <p><strong>Phone : </strong> ${order.contactInfo.phone}</p>
            <p><strong>Type : </strong> ${deliveryType}</p>
            <p>${locationInfo}</p>
            ${order.deliveryAddress && order.deliveryAddress.companyName ? `<p><strong>Company:</strong> ${order.deliveryAddress.companyName}</p>` : ''}
            <p><strong>Guests : </strong> ${order.orderDetails.guests} people</p>
            <p><strong>Date & Time : </strong> ${this.formatDate(order.orderDetails.date)} at ${this.formatTime(order.orderDetails.time)}</p>
            <p><strong>Order Created : </strong> ${this.formatDate(order.createdAt)}</p>
          </div>
        `,
        icon: 'info',
        confirmButtonText: 'Close',
        confirmButtonColor: '#e6b325',
        width: '600px',
        customClass: {
          popup: 'sweet-alert-popup',
          title: 'sweet-alert-title',
          confirmButton: 'sweet-alert-confirm-btn'
        }
      });
    },
    resetForm() {
      this.currentStep = 1;
      this.selectedOption = null;
      this.selectedLocation = null;
      this.orderDetails = {
        date: '',
        time: '',
        guests: null
      };
      this.deliveryAddress = {
        streetAddress: '',
        companyName: '',
        city: '',
        state: '',
        zipCode: ''
      };
      this.contactInfo = {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      };
      this.errors = {};
    }
  }
}
</script>

<style scoped>
.hero {
  color: black;
  padding: 120px 0 80px;
  min-height: 100vh;
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.hero .container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: bold;
  line-height: 1.2;
  margin-bottom: 1.5rem;
  color: #333;
}

.highlight {
  color: #e6b325;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
}

.hero-description {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
  line-height: 1.6;
  color: #555;
}

.hero-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-primary {
  background-color: #e6b325;
  color: white;
  padding: 12px 24px;
  border-radius: 30px;
  text-decoration: none;
  font-weight: bold;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  cursor: pointer;
  border: none;
  font-size: 1rem;
}

.btn-primary:hover {
  background-color: #d4a21f;
  transform: translateY(-2px);
  box-shadow: 0 6px 8px rgba(0,0,0,0.15);
}

.btn-secondary {
  background-color: transparent;
  color: #333;
  padding: 12px 24px;
  border-radius: 30px;
  text-decoration: none;
  font-weight: bold;
  border: 2px solid #e6b325;
  transition: all 0.3s ease;
  cursor: pointer;
  font-size: 1rem;
}

.btn-secondary:hover {
  background-color: #e6b325;
  color: white;
  transform: translateY(-2px);
}

.hero-image {
  display: flex;
  justify-content: center;
  align-items: center;
}

.carousel-container {
  position: relative;
  width: 100%;
  max-width: 500px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.15);
}

.carousel {
  position: relative;
  width: 100%;
  height: 400px;
  overflow: hidden;
}

.carousel-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 0.5s ease-in-out;
}

.carousel-slide.active {
  opacity: 1;
}

.carousel-slide img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-caption {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
  color: white;
  padding: 20px;
  text-align: center;
  font-size: 1.2rem;
  font-weight: bold;
}

.carousel-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(255,255,255,0.8);
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #333;
  z-index: 10;
}

.carousel-nav:hover {
  background: white;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.carousel-nav.prev {
  left: 15px;
}

.carousel-nav.next {
  right: 15px;
}

.carousel-indicators {
  position: absolute;
  bottom: 20px; 
  left: 0;
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 10px;
  z-index: 10;
}

.indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: none;
  background: rgba(255,255,255,0.5);
  cursor: pointer;
  transition: all 0.3s ease;
}

.indicator.active {
  background: white;
  transform: scale(1.2);
}

/* Orders Section Styles */
.orders-section {
  padding: 80px 0;
  background: #f8f9fa;
}

.orders-section .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 20px;
}

.section-header h2 {
  font-size: 2.5rem;
  color: #333;
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.filter-tabs {
  display: flex;
  gap: 10px;
  background: white;
  padding: 4px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.filter-tab {
  padding: 8px 16px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  color: #666;
}

.filter-tab.active {
  background: #e6b325;
  color: white;
}

.filter-tab:hover:not(.active) {
  background: #f5f5f5;
}

.btn-danger {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-danger:hover:not(:disabled) {
  background: #c82333;
  transform: translateY(-1px);
}

.btn-danger:disabled {
  background: #6c757d;
  cursor: not-allowed;
  opacity: 0.6;
}

.no-orders {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
}

.no-orders-icon {
  color: #e6b325;
  margin-bottom: 20px;
}

.no-orders h3 {
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 10px;
}

.no-orders p {
  color: #666;
  margin-bottom: 20px;
}

.orders-grid {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

.order-category {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.05);
}

.category-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.5rem;
  color: #333;
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #f0f0f0;
}

.category-icon {
  color: #e6b325;
}

.orders-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.order-card {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  transition: all 0.3s ease;
  position: relative;
width: max-content;
}

.order-card:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transform: translateY(-2px);
}

.pickup-card {
  border-left: 4px solid #e6b325;
}

.delivery-card {
  border-left: 4px solid #4CAF50;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.order-type-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.pickup-badge {
  background: #fff9e6;
  color: #e6b325;
}

.delivery-badge {
  background: #e8f5e8;
  color: #4CAF50;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.order-date {
  font-size: 0.9rem;
  color: #666;
  text-align: right;
}

.btn-delete {
  background: #f8f9fa;
  border: 1px solid #dc3545;
  color: #dc3545;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-delete:hover {
  background: #dc3545;
  color: white;
}

.order-content {
  margin-bottom: 20px;
}

.customer-info h4 {
  font-size: 1.1rem;
  color: #333;
  margin: 0 0 8px 0;
}

.customer-info p {
  font-size: 0.9rem;
  color: #666;
  margin: 2px 0;
}

.order-details {
  margin-top: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.detail-label {
  font-weight: 500;
  color: #666;
  font-size: 0.9rem;
}

.detail-value {
  color: #333;
  font-size: 0.9rem;
  text-align: right;
  flex: 1;
  margin-left: 10px;
}

.order-id {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #e6b325;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.order-status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
}

.preparing {
  background: #fff9e6;
  color: #e6b325;
}

.scheduled {
  background: #e8f5e8;
  color: #4CAF50;
}

.footer-actions {
  display: flex;
  gap: 10px;
}

.btn-action {
  padding: 6px 12px;
  background: transparent;
  border: 1px solid #e6b325;
  color: #e6b325;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-action:hover {
  background: #e6b325;
  color: white;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #eee;
  position: sticky;
  top: 0;
  background: white;
  z-index: 10;
}

.modal-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 24px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 8px 0;
  margin-bottom: 20px;
  font-size: 1rem;
  transition: color 0.2s ease;
}

.back-btn:hover {
  color: #333;
}

.modal-question {
  font-size: 1.1rem;
  color: #555;
  margin-bottom: 24px;
  text-align: center;
}

.delivery-options {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.option-card {
  display: flex;
  align-items: center;
  padding: 20px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.option-card:hover {
  border-color: #e6b325;
}

.option-card.selected {
  border-color: #e6b325;
  background-color: #fff9e6;
}

.option-icon {
  margin-right: 16px;
  color: #666;
}

.option-card.selected .option-icon {
  color: #e6b325;
}

.option-text {
  flex: 1;
}

.option-text h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0 0 4px 0;
  color: #333;
}

.option-text p {
  font-size: 0.9rem;
  margin: 0;
  color: #666;
}

.radio-input {
  width: 20px;
  height: 20px;
  margin-left: 10px;
}

/* Location Styles */
.location-options {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 32px;
}

.location-card {
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.location-card:hover {
  border-color: #e6b325;
}

.location-card.selected {
  border-color: #e6b325;
  background-color: #fff9e6;
}

.location-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.location-header h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.location-details p {
  margin: 4px 0;
  color: #555;
}

.location-details .address {
  font-weight: 500;
}

.location-details .hours {
  font-size: 0.9rem;
  color: #666;
}

.location-details .phone {
  font-weight: 500;
  color: #e6b325;
  margin-top: 8px;
}

/* Form Styles */
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
  background-color: white;
}

.form-input:focus {
  outline: none;
  border-color: #e6b325;
}

.error-message {
  display: block;
  color: #ff4444;
  font-size: 0.85rem;
  margin-top: 4px;
}

.progress-indicators {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 32px 0 24px;
}

.progress-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #e0e0e0;
}

.progress-dot.active {
  background-color: #e6b325;
}

.modal-actions {
  display: flex;
  justify-content: space-between;
}

.btn-cancel {
  padding: 12px 24px;
  border: 2px solid #e0e0e0;
  background-color: white;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #666;
}

.btn-cancel:hover {
  border-color: #ccc;
  background-color: #f5f5f5;
}

.btn-next {
  padding: 12px 24px;
  background-color: #e6b325;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-next:hover:not(:disabled) {
  background-color: #d4a21f;
}

.btn-next:disabled {
  background-color: #e0e0e0;
  cursor: not-allowed;
}

/* SweetAlert Custom Styles */
:deep(.sweet-alert-popup) {
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}

:deep(.sweet-alert-title) {
  color: #333;
  font-size: 1.5rem;
  font-weight: 600;
}

:deep(.sweet-alert-confirm-btn) {
  background-color: #e6b325 !important;
  border-radius: 6px;
  font-weight: 600;
  padding: 10px 24px;
}

:deep(.sweet-alert-confirm-btn:hover) {
  background-color: #d4a21f !important;
}

@media (max-width: 768px) {
  .hero .container {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 2rem;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
  
  .carousel-container {
    max-width: 100%;
  }
  
  .carousel {
    height: 300px;
  }
  
  .modal-content {
    width: 95%;
    margin: 20px;
  }
  
  .modal-body {
    padding: 20px;
  }
  
  .option-card, .location-card {
    padding: 16px;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .filter-tabs {
    width: 100%;
    justify-content: center;
  }
  
  .orders-list {
    grid-template-columns: 1fr;
  }
  
  .order-footer {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
  
  .order-header {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
  
  .order-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .order-date {
    text-align: left;
  }
  
  /* SweetAlert Mobile Adjustments */
  :deep(.swal2-popup) {
    width: 90% !important;
    margin: 20px !important;
  }
}
</style>
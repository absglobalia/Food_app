<template>
  <div v-if="showCheckout" class="checkout-overlay">
    <div class="checkout-container">
      <!-- Checkout Header -->
      <div class="checkout-header">
        <button class="back-btn" @click="$emit('close-checkout')">
          <i class="fas fa-arrow-left"></i>
          Back to Cart
        </button>
        <h2>Checkout</h2>
        <button class="close-btn" @click="$emit('close-checkout')">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- Checkout Progress -->
      <div class="checkout-progress">
        <div class="progress-steps">
          <div class="step active">
            <div class="step-number">1</div>
            <span>Order Details</span>
          </div>
          <div class="step" :class="{ active: currentStep >= 2 }">
            <div class="step-number">2</div>
            <span>Payment</span>
          </div>
          <div class="step" :class="{ active: currentStep >= 3 }">
            <div class="step-number">3</div>
            <span>Confirmation</span>
          </div>
        </div>
      </div>

      <!-- Step 1: Order Review -->
      <div v-if="currentStep === 1" class="checkout-step">
        <div class="order-summary">
          <h3>Order Summary</h3>
          <div class="order-items">
            <div 
              v-for="item in cartItems" 
              :key="item.uniqueId" 
              class="order-item"
            >
              <div class="item-image">
                <img :src="item.image" :alt="item.name" />
              </div>
              <div class="item-details">
                <h4>{{ item.name }}</h4>
                <p class="item-size">{{ item.size.name }}</p>
                <p v-if="item.instructions" class="item-instructions">
                  {{ item.instructions }}
                </p>
              </div>
              <div class="item-price">
                <div class="quantity">Qty: {{ item.quantity }}</div>
                <div class="price">₹{{ (item.price * item.quantity).toFixed(2) }}</div>
              </div>
            </div>
          </div>

          <div class="order-totals">
            <div class="total-row">
              <span>Subtotal</span>
              <span>₹{{ cartSubtotal.toFixed(2) }}</span>
            </div>
            <div class="total-row">
              <span>Delivery Charge</span>
              <span>₹{{ deliveryCharge.toFixed(2) }}</span>
            </div>
            <div class="total-row">
              <span>Tax (8.25%)</span>
              <span>₹{{ estimatedTax.toFixed(2) }}</span>
            </div>
            <div class="total-row grand-total">
              <span>Total</span>
              <span>₹{{ estimatedTotal.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- Customer Information -->
        <div class="customer-info">
          <h3>Contact Information</h3>
          <div class="form-grid">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                v-model="customerInfo.firstName"
                placeholder="Enter your first name"
                required
              />
            </div>
            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                v-model="customerInfo.lastName"
                placeholder="Enter your last name"
                required
              />
            </div>
            <div class="form-group">
              <label for="email">Email Address</label>
              <input
                type="email"
                id="email"
                v-model="customerInfo.email"
                placeholder="your@email.com"
                required
              />
            </div>
            <div class="form-group">
              <label for="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                v-model="customerInfo.phone"
                placeholder="+91 98765 43210"
                required
              />
            </div>
          </div>
        </div>

        <div class="checkout-actions">
          <button class="btn-secondary" @click="$emit('close-checkout')">
            <i class="fas fa-times"></i>
            Cancel
          </button>
          <button class="btn-primary" @click="proceedToPayment">
            <i class="fas fa-credit-card"></i>
            Continue to Payment
          </button>
        </div>
      </div>

      <!-- Step 2: Payment -->
      <div v-if="currentStep === 2" class="checkout-step">
        <div class="payment-methods">
          <h3>Select Payment Method</h3>
          
          <div class="payment-options">
            <div 
              class="payment-option"
              :class="{ selected: selectedPaymentMethod === 'card' }"
              @click="selectPaymentMethod('card')"
            >
              <div class="payment-icon">
                <i class="fas fa-credit-card"></i>
              </div>
              <div class="payment-info">
                <h4>Credit/Debit Card</h4>
                <p>Pay securely with your card</p>
              </div>
              <div class="radio-indicator">
                <div class="radio-circle" :class="{ active: selectedPaymentMethod === 'card' }"></div>
              </div>
            </div>

            <div 
              class="payment-option"
              :class="{ selected: selectedPaymentMethod === 'upi' }"
              @click="selectPaymentMethod('upi')"
            >
              <div class="payment-icon">
                <i class="fas fa-mobile-alt"></i>
              </div>
              <div class="payment-info">
                <h4>UPI Payment</h4>
                <p>Pay using UPI apps</p>
              </div>
              <div class="radio-indicator">
                <div class="radio-circle" :class="{ active: selectedPaymentMethod === 'upi' }"></div>
              </div>
            </div>

            <div 
              class="payment-option"
              :class="{ selected: selectedPaymentMethod === 'demo' }"
              @click="selectPaymentMethod('demo')"
            >
              <div class="payment-icon">
                <i class="fas fa-bolt"></i>
              </div>
              <div class="payment-info">
                <h4>Demo Payment</h4>
                <p>Quick test without real payment</p>
              </div>
              <div class="radio-indicator">
                <div class="radio-circle" :class="{ active: selectedPaymentMethod === 'demo' }"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stripe Card Element -->
        <div v-if="selectedPaymentMethod === 'card'" class="stripe-card-element">
          <div class="demo-card-info">
            <h4>💳 Test Card Details:</h4>
            <p><strong>Card:</strong> 4242 4242 4242 4242</p>
            <p><strong>Expiry:</strong> Any future date</p>
            <p><strong>CVC:</strong> Any 3 digits</p>
            <p><strong>ZIP:</strong> Any 5 digits</p>
          </div>
          <div class="card-element-container">
            <div id="card-element"></div>
          </div>
          <div v-if="stripeError" class="stripe-error">
            {{ stripeError }}
          </div>
          <div class="card-logos">
            <i class="fab fa-cc-visa"></i>
            <i class="fab fa-cc-mastercard"></i>
            <i class="fab fa-cc-amex"></i>
            <i class="fab fa-cc-discover"></i>
          </div>
        </div>

        <!-- UPI Payment -->
        <div v-if="selectedPaymentMethod === 'upi'" class="upi-payment">
          <div class="upi-info">
            <p>You'll be redirected to your UPI app to complete the payment</p>
            <div class="upi-apps">
              <i class="fab fa-google-pay"></i>
              <i class="fab fa-amazon-pay"></i>
              <i class="fas fa-mobile-alt"></i>
            </div>
          </div>
        </div>

        <!-- Demo Payment -->
        <div v-if="selectedPaymentMethod === 'demo'" class="demo-payment">
          <div class="demo-info">
            <h4>🚀 Demo Payment Mode</h4>
            <p>This will simulate a successful payment without any real transaction.</p>
            <p>Perfect for testing the checkout flow!</p>
          </div>
        </div>

        <div class="checkout-actions">
          <button class="btn-secondary" @click="currentStep = 1">
            <i class="fas fa-arrow-left"></i>
            Back
          </button>
          <button 
            class="btn-primary" 
            @click="processPayment"
            :disabled="processingPayment"
          >
            <span v-if="processingPayment">
              <i class="fas fa-spinner fa-spin"></i>
              Processing...
            </span>
            <span v-else>
              <i class="fas fa-lock"></i>
              Pay ₹{{ estimatedTotal.toFixed(2) }}
            </span>
          </button>
        </div>
      </div>

      <!-- Step 3: Confirmation -->
      <div v-if="currentStep === 3" class="checkout-step confirmation">
        <div class="confirmation-content">
          <div class="success-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <h3>Payment Successful!</h3>
          <p class="confirmation-message">
            Thank you for your order. Your payment has been processed successfully.
          </p>
          
          <div class="order-details">
            <div class="detail-item">
              <span>Order ID:</span>
              <span class="order-id">{{ orderId }}</span>
            </div>
            <div class="detail-item">
              <span>Customer:</span>
              <span>{{ customerInfo.firstName }} {{ customerInfo.lastName }}</span>
            </div>
            <div class="detail-item">
              <span>Email:</span>
              <span>{{ customerInfo.email }}</span>
            </div>
            <div class="detail-item">
              <span>Amount Paid:</span>
              <span>₹{{ estimatedTotal.toFixed(2) }}</span>
            </div>
            <div class="detail-item">
              <span>Payment Method:</span>
              <span>{{ getPaymentMethodDisplay() }}</span>
            </div>
          </div>

          <div class="confirmation-actions">
            <button class="btn-primary" @click="completeOrder">
              <i class="fas fa-shopping-bag"></i>
              Continue Shopping
            </button>
            <button class="btn-secondary" @click="printReceipt">
              <i class="fas fa-print"></i>
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Payment Processing Modal -->
    <div v-if="showPaymentModal" class="modal-overlay">
      <div class="modal-content payment-modal">
        <div class="payment-processing">
          <div class="spinner"></div>
          <h3>Processing Payment</h3>
          <p>Please wait while we process your payment...</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { loadStripe } from '@stripe/stripe-js'

export default {
  name: 'CheckoutSection',
  props: {
    cartItems: {
      type: Array,
      default: () => []
    },
    showCheckout: {
      type: Boolean,
      default: false
    }
  },
  emits: ['close-checkout', 'clear-cart'],
  data() {
    return {
      currentStep: 1,
      selectedPaymentMethod: 'demo', // Default to demo mode
      processingPayment: false,
      showPaymentModal: false,
      orderId: null,
      customerInfo: {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      },
      stripe: null,
      elements: null,
      cardElement: null,
      stripeError: null
    }
  },
  computed: {
    cartSubtotal() {
      return this.cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
    },
    deliveryCharge() {
      return this.cartSubtotal > 50 ? 0 : 5.99
    },
    estimatedTax() {
      return this.cartSubtotal * 0.0825
    },
    estimatedTotal() {
      return this.cartSubtotal + this.deliveryCharge + this.estimatedTax
    },
    currentDate() {
      return new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    currentTime() {
      return new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    }
  },
  async mounted() {
    await this.initializeStripe()
  },
  methods: {
    async initializeStripe() {
      try {
        // Use test key for development
        this.stripe = await loadStripe('pk_test_51P8p...') // Replace with your actual test key
        
        if (!this.stripe) {
          console.warn('Stripe failed to load, using demo mode')
          return
        }

        this.elements = this.stripe.elements()
        this.cardElement = this.elements.create('card', {
          style: {
            base: {
              fontSize: '16px',
              color: '#32325d',
              fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
              '::placeholder': {
                color: '#aab7c4'
              }
            },
            invalid: {
              color: '#fa755a',
            }
          }
        })

        // Listen for card errors
        this.cardElement.on('change', (event) => {
          this.stripeError = event.error ? event.error.message : null
        })

      } catch (error) {
        console.error('Error initializing Stripe:', error)
        // Continue with demo mode even if Stripe fails
      }
    },

    proceedToPayment() {
      // Validate required fields
      const requiredFields = ['firstName', 'lastName', 'email', 'phone']
      const missingFields = requiredFields.filter(field => !this.customerInfo[field])
      
      if (missingFields.length > 0) {
        this.showError('Please fill in all required fields')
        return
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(this.customerInfo.email)) {
        this.showError('Please enter a valid email address')
        return
      }

      // Validate phone format
      const phoneRegex = /^[+]?[1-9][\d]{0,15}$/
      const cleanPhone = this.customerInfo.phone.replace(/[-s()]/g, '')
      if (!phoneRegex.test(cleanPhone)) {
        this.showError('Please enter a valid phone number')
        return
      }
      
      this.currentStep = 2
      
      // Mount Stripe card element after DOM update
      this.$nextTick(() => {
        if (this.cardElement) {
          const cardElementContainer = document.getElementById('card-element')
          if (cardElementContainer && cardElementContainer.children.length === 0) {
            this.cardElement.mount('#card-element')
          }
        }
      })
    },

    selectPaymentMethod(method) {
      this.selectedPaymentMethod = method
      this.stripeError = null
    },

    async processPayment() {
      if (this.processingPayment) return

      // Validate card if card payment is selected
      if (this.selectedPaymentMethod === 'card' && this.stripeError) {
        this.showError('Please fix card errors before proceeding')
        return
      }

      this.processingPayment = true
      this.showPaymentModal = true
      this.stripeError = null

      try {
        if (this.selectedPaymentMethod === 'card') {
          await this.processCardPayment()
        } else if (this.selectedPaymentMethod === 'upi') {
          await this.processUPIPayment()
        } else if (this.selectedPaymentMethod === 'demo') {
          await this.processDemoPayment()
        }
      } catch (error) {
        console.error('Payment error:', error)
        this.showError('Payment failed: ' + error.message)
      } finally {
        this.processingPayment = false
        this.showPaymentModal = false
      }
    },

    async processCardPayment() {
      if (!this.stripe) {
        throw new Error('Payment system not available. Please use demo mode.')
      }

      // Create payment intent on your server
      const paymentIntent = await this.createPaymentIntent()
      
      // Confirm card payment
      const { error, paymentIntent: confirmedPayment } = await this.stripe.confirmCardPayment(
        paymentIntent.client_secret,
        {
          payment_method: {
            card: this.cardElement,
            billing_details: {
              email: this.customerInfo.email,
              phone: this.customerInfo.phone,
              name: `${this.customerInfo.firstName} ${this.customerInfo.lastName}`,
            },
          },
        }
      )

      if (error) {
        throw new Error(error.message)
      }

      if (confirmedPayment.status === 'succeeded') {
        // Send success to backend
        await this.handlePaymentSuccess(confirmedPayment)
        this.orderId = `ORD-${Date.now()}`
        this.currentStep = 3
      } else {
        throw new Error(`Payment status: ${confirmedPayment.status}`)
      }
    },

    async processUPIPayment() {
      // For UPI, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 3000))
      
      // Create a mock payment for UPI
      const mockPayment = {
        id: `upi_${Date.now()}`,
        status: 'succeeded',
        amount: Math.round(this.estimatedTotal * 100),
        currency: 'inr'
      }

      await this.handlePaymentSuccess(mockPayment)
      this.orderId = `ORD-${Date.now()}`
      this.currentStep = 3
    },

    async processDemoPayment() {
      // Simple demo payment - no real transaction
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Create demo payment data
      const demoPayment = {
        id: `demo_${Date.now()}`,
        status: 'succeeded',
        amount: Math.round(this.estimatedTotal * 100),
        currency: 'inr'
      }

      await this.handlePaymentSuccess(demoPayment)
      this.orderId = `ORD-${Date.now()}`
      this.currentStep = 3
    },

    async createPaymentIntent() {
      try {
        const response = await fetch('http://localhost:8000/api/stripe/create-payment-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(this.estimatedTotal * 100),
            currency: 'inr',
            items: this.cartItems.map(item => ({
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              size: item.size.name
            }))
          })
        })

        // Check if response is HTML (error page)
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('text/html')) {
          throw new Error('Backend server error. Please use demo mode.')
        }

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to create payment intent')
        }

        if (!data.success) {
          throw new Error(data.error || 'Payment intent creation failed')
        }

        return data
      } catch (error) {
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
          throw new Error('Cannot connect to payment server. Please use demo mode.')
        }
        throw error
      }
    },

    async handlePaymentSuccess(paymentData) {
      try {
        const response = await fetch('http://localhost:8000/api/stripe/payment-success', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            paymentIntent: {
              id: paymentData.id,
              amount: paymentData.amount,
              currency: paymentData.currency,
              status: paymentData.status
            },
            order: {
              items: this.cartItems,
              customer: this.customerInfo,
              total: this.estimatedTotal,
              subtotal: this.cartSubtotal,
              tax: this.estimatedTax,
              delivery: this.deliveryCharge
            }
          })
        })

        // Don't throw error if backend recording fails
        if (response.ok) {
          const data = await response.json()
          console.log('Payment recorded:', data)
        }
      } catch (error) {
        console.warn('Failed to record payment success:', error)
        // Don't throw error - payment was successful
      }
    },

    getPaymentMethodDisplay() {
      const methods = {
        'card': 'Credit/Debit Card',
        'upi': 'UPI Payment',
        'demo': 'Demo Payment'
      }
      return methods[this.selectedPaymentMethod] || this.selectedPaymentMethod
    },

    completeOrder() {
      // Clear cart and close checkout
      this.$emit('clear-cart')
      this.$emit('close-checkout')
      this.resetCheckout()
    },

    printReceipt() {
      // Create receipt HTML content
      const receiptHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Receipt - ${this.orderId}</title>
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              line-height: 1.6;
              color: #333;
              background: #fff;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            .receipt-container {
              background: white;
              border: 2px solid #e9ecef;
              border-radius: 12px;
              padding: 30px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            }
            .receipt-header {
              text-align: center;
              border-bottom: 3px solid #667eea;
              padding-bottom: 20px;
              margin-bottom: 25px;
            }
            .company-logo h1 {
              color: #667eea;
              font-size: 28px;
              margin-bottom: 10px;
              font-weight: 700;
            }
            .receipt-title {
              font-size: 22px;
              font-weight: 700;
              color: #2c3e50;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .receipt-subtitle {
              color: #666;
              font-size: 14px;
              margin-top: 5px;
            }
            .receipt-info {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 25px;
              margin-bottom: 25px;
            }
            .info-section {
              background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
              padding: 20px;
              border-radius: 10px;
              border: 1px solid #e6eeff;
            }
            .info-section h3 {
              color: #667eea;
              margin-bottom: 15px;
              font-size: 16px;
              border-bottom: 1px solid #e6eeff;
              padding-bottom: 8px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
              padding-bottom: 8px;
              border-bottom: 1px dashed #e9ecef;
            }
            .info-row:last-child {
              border-bottom: none;
              margin-bottom: 0;
            }
            .info-label {
              font-weight: 600;
              color: #2c3e50;
              min-width: 120px;
            }
            .info-value {
              color: #667eea;
              font-weight: 500;
              text-align: right;
            }
            .order-id {
              font-weight: 700;
              color: #e74c3c;
            }
            .receipt-items {
              margin-bottom: 25px;
            }
            .receipt-items h3 {
              color: #2c3e50;
              margin-bottom: 15px;
              padding-bottom: 10px;
              border-bottom: 2px solid #667eea;
              font-size: 18px;
            }
            .items-table {
              width: 100%;
              border-collapse: collapse;
              background: white;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            }
            .items-table th {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 15px 12px;
              text-align: left;
              font-weight: 600;
              font-size: 14px;
            }
            .items-table td {
              padding: 12px;
              border-bottom: 1px solid #e9ecef;
            }
            .items-table tr:nth-child(even) {
              background: #f8f9ff;
            }
            .items-table tr:hover {
              background: #f0f4ff;
            }
            .item-name {
              font-weight: 600;
              color: #2c3e50;
            }
            .item-size {
              color: #666;
              font-size: 13px;
            }
            .item-qty, .item-price, .item-total {
              text-align: center;
              font-weight: 500;
            }
            .receipt-totals {
              background: linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%);
              padding: 25px;
              border-radius: 10px;
              border: 1px solid #e6eeff;
              margin-bottom: 25px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;
              padding-bottom: 8px;
              border-bottom: 1px dashed #e9ecef;
              font-size: 16px;
            }
            .total-row:last-child {
              border-bottom: none;
            }
            .grand-total {
              font-size: 20px;
              font-weight: 700;
              color: #2c3e50;
              border-top: 2px solid #667eea;
              padding-top: 12px;
              margin-top: 8px;
            }
            .receipt-footer {
              text-align: center;
              border-top: 3px solid #667eea;
              padding-top: 25px;
            }
            .payment-method {
              font-size: 16px;
              margin-bottom: 15px;
              color: #2c3e50;
              font-weight: 600;
            }
            .thank-you {
              margin: 20px 0;
              font-style: italic;
              color: #666;
              font-size: 15px;
            }
            .contact-info {
              font-size: 13px;
              color: #999;
              margin-top: 20px;
              line-height: 1.8;
            }
            .stamp {
              margin-top: 20px;
              text-align: center;
            }
            .stamp-content {
              display: inline-block;
              padding: 10px 20px;
              border: 2px dashed #27ae60;
              color: #27ae60;
              font-weight: 700;
              border-radius: 5px;
              background: #f8fff9;
            }
            @media print {
              body {
                padding: 0;
                margin: 0;
              }
              .receipt-container {
                border: none;
                box-shadow: none;
                padding: 15px;
              }
              .no-print { display: none; }
            }
            @media (max-width: 768px) {
              body {
                padding: 10px;
              }
              .receipt-container {
                padding: 20px;
              }
              .receipt-info {
                grid-template-columns: 1fr;
                gap: 15px;
              }
              .items-table {
                font-size: 12px;
              }
              .items-table th,
              .items-table td {
                padding: 8px 6px;
              }
            }
          </style>
        </head>
        <body>
          <div class="receipt-container">
            <div class="receipt-header">
              <div class="company-logo">
                <h1>🍱 𝕱𝖚𝖘𝖎𝖔𝖓𝕰𝖞𝖊 👁️‍🗨️</h1>
              </div>
              <div class="receipt-title">ORDER RECEIPT</div>
              <div class="receipt-subtitle">Delicious Food, Delivered with Love</div>
            </div>

            <div class="receipt-info">
              <div class="info-section">
                <h3>ORDER INFORMATION</h3>
                <div class="info-row">
                  <span class="info-label">Order ID:</span>
                  <span class="info-value order-id">${this.orderId}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Date:</span>
                  <span class="info-value">${this.currentDate}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Time:</span>
                  <span class="info-value">${this.currentTime}</span>
                </div>
              </div>

              <div class="info-section">
                <h3>CUSTOMER DETAILS</h3>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${this.customerInfo.firstName} ${this.customerInfo.lastName}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email:</span>
                  <span class="info-value">${this.customerInfo.email}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Phone:</span>
                  <span class="info-value">${this.customerInfo.phone}</span>
                </div>
              </div>
            </div>

            <div class="receipt-items">
              <h3>ORDER ITEMS</h3>
              <table class="items-table">
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Size</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${this.cartItems.map(item => `
                    <tr>
                      <td class="item-name">${item.name}</td>
                      <td class="item-size">${item.size.name}</td>
                      <td class="item-qty">${item.quantity}</td>
                      <td class="item-price">₹${item.price.toFixed(2)}</td>
                      <td class="item-total">₹${(item.price * item.quantity).toFixed(2)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>

            <div class="receipt-totals">
              <div class="total-row">
                <span>Subtotal:</span>
                <span>₹${this.cartSubtotal.toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Delivery Charge:</span>
                <span>₹${this.deliveryCharge.toFixed(2)}</span>
              </div>
              <div class="total-row">
                <span>Tax (8.25%):</span>
                <span>₹${this.estimatedTax.toFixed(2)}</span>
              </div>
              <div class="total-row grand-total">
                <span>Total Amount:</span>
                <span>₹${this.estimatedTotal.toFixed(2)}</span>
              </div>
            </div>

            <div class="receipt-footer">
              <div class="payment-method">
                <strong>Payment Method:</strong> ${this.getPaymentMethodDisplay()}
              </div>
              <div class="thank-you">
                <p>Thank you for choosing BonZai Catering!</p>
                <p>We appreciate your business and hope to serve you again soon.</p>
              </div>
              <div class="contact-info">
                <p>📞 +91 98765 43210 | 📧 info@fusioneye.com</p>
                <p>📍 123 Food Street, Culinary City, 400001</p>
                <p>🕒 Mon-Sun: 9:00 AM - 11:00 PM</p>
              </div>
              <div class="stamp">
                <div class="stamp-content">PAID</div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Create a new window for printing
      const printWindow = window.open('', '_self');
      printWindow.document.write(receiptHTML);
      printWindow.document.close();
      
      // Wait for content to load then trigger print
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
        }, 500);
      };
    },

    resetCheckout() {
      this.currentStep = 1
      this.selectedPaymentMethod = 'demo'
      this.processingPayment = false
      this.showPaymentModal = false
      this.orderId = null
      this.stripeError = null
      this.customerInfo = {
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
      }
    },

    showError(message) {
      alert(message)
    }
  }
}
</script>

<style scoped>
/* Professional Button Styles */
.btn-primary, .btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 28px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  position: relative;
  overflow: hidden;
  text-decoration: none;
  min-width: 140px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.btn-primary:hover::before {
  left: 100%;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  background: linear-gradient(135deg, #5a6fd8 0%, #6a42a0 100%);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  background: linear-gradient(135deg, #cccccc 0%, #999999 100%);
  cursor: not-allowed;
  transform: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.btn-secondary {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  color: #495057;
  border: 2px solid #e9ecef;
}

.btn-secondary:hover {
  background: linear-gradient(135deg, #e9ecef 0%, #dee2e6 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
  color: #667eea;
}

.btn-secondary:active {
  transform: translateY(0);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

/* Button icons */
.btn-primary i, .btn-secondary i {
  font-size: 14px;
  transition: transform 0.3s ease;
}

.btn-primary:hover i, .btn-secondary:hover i {
  transform: scale(1.1);
}

/* Checkout Actions Layout */
.checkout-actions {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #e9ecef;
}

.confirmation-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  margin-top: 30px;
}

/* Rest of the existing styles remain exactly the same */
.demo-card-info {
  background: #e8f4fd;
  border: 1px solid #b3d9ff;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.demo-card-info h4 {
  margin: 0 0 0.5rem 0;
  color: #0066cc;
}

.demo-card-info p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
  color: #333;
}

.demo-payment {
  margin-top: 1.5rem;
  text-align: center;
  padding: 2rem;
  border: 2px dashed #28a745;
  border-radius: 8px;
  background: #f8fff9;
}

.demo-info h4 {
  color: #28a745;
  margin-bottom: 1rem;
}

.demo-info p {
  color: #666;
  margin-bottom: 0.5rem;
}

.stripe-error {
  color: #e74c3c;
  font-size: 0.9rem;
  margin: 1rem 0;
  padding: 0.5rem;
  background: #fdf2f2;
  border-radius: 4px;
  border-left: 4px solid #e74c3c;
}

.checkout-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
  padding: 20px;
}

.checkout-container {
  background: white;
  border-radius: 12px;
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.checkout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
  border-radius: 12px 12px 0 0;
}

.checkout-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.5rem;
}

.back-btn, .close-btn {
  background: none;
  border: none;
  cursor: pointer;
  color: #666;
  padding: 0.5rem;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
}

.back-btn:hover, .close-btn:hover {
  background: #e9ecef;
  color: #333;
}

.checkout-progress {
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.progress-steps {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 400px;
  margin: 0 auto;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  position: relative;
}

.step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 20px;
  right: -50%;
  width: 100%;
  height: 2px;
  background: #e9ecef;
  z-index: 1;
}

.step.active:not(:last-child)::after {
  background: #667eea;
}

.step-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #666;
  z-index: 2;
  position: relative;
}

.step.active .step-number {
  background: #667eea;
  color: white;
}

.step span {
  font-size: 0.8rem;
  color: #666;
  font-weight: 500;
}

.step.active span {
  color: #667eea;
  font-weight: 600;
}

.checkout-step {
  padding: 2rem;
}

.order-summary, .customer-info, .payment-methods {
  margin-bottom: 2rem;
}

.order-summary h3, .customer-info h3, .payment-methods h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
  font-size: 1.2rem;
}

.order-items {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 1.5rem;
}

.order-item {
  display: flex;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
  gap: 1rem;
}

.order-item:last-child {
  border-bottom: none;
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

.item-details {
  flex: 1;
}

.item-details h4 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.item-size {
  color: #666;
  font-size: 0.85rem;
  margin: 0 0 0.25rem 0;
}

.item-instructions {
  color: #999;
  font-size: 0.8rem;
  font-style: italic;
  margin: 0;
}

.item-price {
  text-align: right;
}

.quantity {
  color: #666;
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}

.price {
  font-weight: 600;
  color: #2c3e50;
}

.order-totals {
  border-top: 1px solid #e9ecef;
  padding-top: 1rem;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  color: #666;
}

.grand-total {
  font-weight: 700;
  font-size: 1.1rem;
  color: #2c3e50;
  border-top: 1px solid #e9ecef;
  padding-top: 0.75rem;
  margin-top: 0.75rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.payment-option {
  display: flex;
  align-items: center;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  gap: 1rem;
}

.payment-option:hover {
  border-color: #667eea;
}

.payment-option.selected {
  border-color: #667eea;
  background: #f8f9ff;
}

.payment-icon {
  width: 40px;
  height: 40px;
  background: #667eea;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.2rem;
}

.payment-info {
  flex: 1;
}

.payment-info h4 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
}

.payment-info p {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.radio-indicator {
  width: 20px;
  height: 20px;
  border: 2px solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-circle {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: transparent;
  transition: background 0.3s ease;
}

.radio-circle.active {
  background: #667eea;
}

.stripe-card-element {
  margin-top: 1.5rem;
}

.card-element-container {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-bottom: 1rem;
}

.card-logos {
  display: flex;
  gap: 1rem;
  justify-content: center;
  color: #666;
  font-size: 1.5rem;
}

.upi-payment {
  margin-top: 1.5rem;
  text-align: center;
  padding: 2rem;
  border: 2px dashed #ddd;
  border-radius: 8px;
}

.upi-info p {
  color: #666;
  margin-bottom: 1rem;
}

.upi-apps {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  font-size: 2rem;
  color: #667eea;
}

.confirmation {
  text-align: center;
}

.success-icon {
  font-size: 4rem;
  color: #27ae60;
  margin-bottom: 1rem;
}

.confirmation-message {
  color: #666;
  margin-bottom: 2rem;
  font-size: 1.1rem;
}

.order-details {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  margin-bottom: 2rem;
  text-align: left;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #e9ecef;
}

.detail-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.order-id {
  font-weight: 600;
  color: #667eea;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 3000;
}

.payment-modal {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  max-width: 400px;
}

.payment-processing h3 {
  margin: 1rem 0 0.5rem 0;
  color: #2c3e50;
}

.payment-processing p {
  color: #666;
  margin: 0;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .checkout-container {
    margin: 0;
    border-radius: 0;
    max-height: 100vh;
  }

  .checkout-step {
    padding: 1rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .order-item {
    flex-direction: column;
    text-align: center;
  }

  .item-price {
    text-align: center;
  }

  .checkout-actions {
    flex-direction: column;
  }

  .confirmation-actions {
    flex-direction: column;
  }

  .btn-primary, .btn-secondary {
    width: 100%;
    padding: 16px 24px;
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .checkout-header {
    padding: 1rem;
  }

  .checkout-step {
    padding: 0.75rem;
  }

  .progress-steps {
    gap: 0.5rem;
  }

  .step span {
    font-size: 0.7rem;
  }

  .step-number {
    width: 32px;
    height: 32px;
    font-size: 0.8rem;
  }
}
</style>
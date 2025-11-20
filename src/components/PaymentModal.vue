<template>
  <div v-if="show" class="payment-modal-overlay">
    <div class="payment-modal">
      <div class="modal-header">
        <h3>Complete Your Payment</h3>
        <button class="close-btn" @click="$emit('close')">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="payment-amount">
          <span class="amount-label">Total Amount</span>
          <span class="amount">₹{{ amount }}</span>
        </div>
        
        <div class="payment-options">
          <button 
            v-for="option in paymentOptions" 
            :key="option.id"
            class="payment-option"
            :class="{ active: selectedOption === option.id }"
            @click="selectOption(option.id)"
          >
            <i :class="option.icon"></i>
            <span>{{ option.name }}</span>
          </button>
        </div>
        
        <div v-if="selectedOption === 'card'" class="stripe-section">
          <div id="stripe-card-element"></div>
          <div class="card-support">
            <i class="fab fa-cc-visa"></i>
            <i class="fab fa-cc-mastercard"></i>
            <i class="fab fa-cc-amex"></i>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button 
          class="btn-pay" 
          @click="processPayment"
          :disabled="processing"
        >
          <span v-if="processing">
            <i class="fas fa-spinner fa-spin"></i>
            Processing...
          </span>
          <span v-else>
            Pay ₹{{ amount }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { loadStripe } from '@stripe/stripe-js'

export default {
  name: 'PaymentModal',
  props: {
    show: Boolean,
    amount: Number,
    orderDetails: Object
  },
  emits: ['close', 'success', 'error'],
  data() {
    return {
      selectedOption: 'card',
      processing: false,
      stripe: null,
      cardElement: null,
      paymentOptions: [
        { id: 'card', name: 'Credit/Debit Card', icon: 'fas fa-credit-card' },
        { id: 'upi', name: 'UPI', icon: 'fas fa-mobile-alt' },
        { id: 'netbanking', name: 'Net Banking', icon: 'fas fa-university' }
      ]
    }
  },
  async mounted() {
    await this.initializeStripe()
  },
  methods: {
    async initializeStripe() {
      this.stripe = await loadStripe('pk_test_your_publishable_key_here')
      if (this.stripe) {
        const elements = this.stripe.elements()
        this.cardElement = elements.create('card', {
          style: {
            base: {
              fontSize: '16px',
              color: '#424770',
              '::placeholder': {
                color: '#aab7c4',
              },
            },
          },
        })
      }
    },
    
    selectOption(optionId) {
      this.selectedOption = optionId
    },
    
    async processPayment() {
      this.processing = true
      
      try {
        if (this.selectedOption === 'card') {
          await this.processCardPayment()
        } else {
          await this.processAlternativePayment()
        }
      } catch (error) {
        this.$emit('error', error.message)
      } finally {
        this.processing = false
      }
    },
    
    async processCardPayment() {
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(
        '{{CLIENT_SECRET}}', // You'll get this from your backend
        {
          payment_method: {
            card: this.cardElement,
          },
        }
      )
      
      if (error) {
        throw new Error(error.message)
      } else if (paymentIntent.status === 'succeeded') {
        this.$emit('success', paymentIntent)
      }
    },
    
    async processAlternativePayment() {
      // Implement other payment methods
      await new Promise(resolve => setTimeout(resolve, 2000))
      this.$emit('success', { id: 'mock_payment_id' })
    }
  }
}
</script>

<style scoped>
.payment-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.payment-modal {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #666;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #f8f9fa;
  color: #333;
}

.modal-body {
  padding: 1.5rem;
}

.payment-amount {
  text-align: center;
  margin-bottom: 2rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.amount-label {
  display: block;
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.amount {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
}

.payment-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.payment-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  transition: all 0.3s ease;
}

.payment-option:hover {
  border-color: #667eea;
}

.payment-option.active {
  border-color: #667eea;
  background: #f8f9ff;
}

.payment-option i {
  font-size: 1.5rem;
  color: #667eea;
}

.payment-option span {
  font-size: 0.8rem;
  font-weight: 500;
  color: #2c3e50;
}

.stripe-section {
  margin-top: 1rem;
}

#stripe-card-element {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  margin-bottom: 1rem;
}

.card-support {
  display: flex;
  justify-content: center;
  gap: 1rem;
  color: #666;
  font-size: 1.5rem;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
}

.btn-cancel, .btn-pay {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: #f8f9fa;
  color: #666;
  border: 1px solid #ddd;
}

.btn-cancel:hover {
  background: #e9ecef;
}

.btn-pay {
  background: #667eea;
  color: white;
}

.btn-pay:hover:not(:disabled) {
  background: #5a6fd8;
  transform: translateY(-1px);
}

.btn-pay:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

@media (max-width: 768px) {
  .payment-modal {
    width: 95%;
    margin: 1rem;
  }
  
  .payment-options {
    grid-template-columns: 1fr;
  }
  
  .modal-footer {
    flex-direction: column;
  }
}
</style>
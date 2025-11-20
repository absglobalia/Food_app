import { loadStripe } from '@stripe/stripe-js'

const API_BASE_URL = 'http://localhost:8000/api'

// Replace with your actual Stripe publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51S8DIWFx98QdpmJ0nVrmOmYmAbhgqXmODjCYmm02RgaUqiQRgJFQbx6JSH2rHGbCdkx6XsH6wDC0zi77Z0BJ7R9g00D59L7y2k'

class StripeService {
  constructor() {
    this.stripe = null
    this.elements = null
  }

  async initialize() {
    if (!this.stripe) {
      this.stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY)
      if (this.stripe) {
        this.elements = this.stripe.elements()
      }
    }
    return { stripe: this.stripe, elements: this.elements }
  }

  async createPaymentIntent(amount, currency = 'inr', metadata = {}) {
    const response = await fetch(`${API_BASE_URL}/stripe/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency,
        metadata,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Failed to create payment intent')
    }

    return await response.json()
  }

  async handlePaymentSuccess(paymentData) {
    const response = await fetch(`${API_BASE_URL}/stripe/payment-success`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(paymentData),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Failed to process payment success')
    }

    return await response.json()
  }

  async getPaymentStatus(paymentIntentId) {
    const response = await fetch(`${API_BASE_URL}/stripe/payment-status/${paymentIntentId}`)
    
    if (!response.ok) {
      throw new Error('Failed to get payment status')
    }

    return await response.json()
  }

  createCardElement(options = {}) {
    if (!this.elements) {
      throw new Error('Stripe elements not initialized')
    }

    const cardElement = this.elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#32325d',
          fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
          '::placeholder': {
            color: '#aab7c4',
          },
        },
        invalid: {
          color: '#fa755a',
          iconColor: '#fa755a',
        },
      },
      ...options,
    })

    return cardElement
  }

  async confirmCardPayment(clientSecret, cardElement, paymentMethodData = {}) {
    if (!this.stripe) {
      throw new Error('Stripe not initialized')
    }

    const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        ...paymentMethodData,
      },
    })

    if (error) {
      throw new Error(error.message)
    }

    return paymentIntent
  }

  formatAmount(amount, currency = 'inr') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }
}

export default new StripeService()
import { loadStripe } from '@stripe/stripe-js'

// Replace with your Stripe publishable key
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51S8DIWFx98QdpmJ0YdJbelaSh61PfczoXzhbJWKZBvSAc6qOOCEq6J9fEuHRCkvaGF11km6IMkmeX0Msg5qne1Je00I5cBnXXG'

export function useStripePayment() {
  let stripe = null
  let elements = null

  const initializeStripe = async () => {
    stripe = await loadStripe(STRIPE_PUBLISHABLE_KEY)
    if (stripe) {
      elements = stripe.elements()
    }
    return { stripe, elements }
  }

  const createCardElement = (options = {}) => {
    if (!elements) {
      throw new Error('Stripe elements not initialized')
    }

    const cardElement = elements.create('card', {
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

  const createPaymentIntent = async (amount, currency = 'inr', metadata = {}) => {
    const response = await fetch('http://localhost:8000/api/stripe/create-payment-intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100), // Convert to cents/paisa
        currency,
        metadata,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to create payment intent')
    }

    return await response.json()
  }

  const confirmCardPayment = async (clientSecret, cardElement, paymentMethodData = {}) => {
    if (!stripe) {
      throw new Error('Stripe not initialized')
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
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

  const handlePaymentSuccess = async (paymentIntent, orderData) => {
    // Send payment success to your backend
    const response = await fetch('http://localhost:8000/api/stripe/payment-success', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentIntent,
        order: orderData,
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to record payment')
    }

    return await response.json()
  }

  const validateCard = (cardElement) => {
    return new Promise((resolve, reject) => {
      cardElement.on('change', (event) => {
        if (event.complete) {
          resolve()
        } else if (event.error) {
          reject(new Error(event.error.message))
        }
      })
    })
  }

  return {
    initializeStripe,
    createCardElement,
    createPaymentIntent,
    confirmCardPayment,
    handlePaymentSuccess,
    validateCard,
  }
}
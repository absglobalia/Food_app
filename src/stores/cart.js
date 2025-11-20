import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref([])
  const showCartSidebar = ref(false)
  const showCheckoutPage = ref(false)

  // Computed
  const cartSubtotal = computed(() => {
    return cartItems.value.reduce((total, item) => total + item.price * item.quantity, 0)
  })

  const deliveryCharge = computed(() => {
    return cartSubtotal.value > 50 ? 0 : 5.99
  })

  const estimatedTax = computed(() => {
    return cartSubtotal.value * 0.0825
  })

  const estimatedTotal = computed(() => {
    return cartSubtotal.value + deliveryCharge.value + estimatedTax.value
  })

  const cartItemCount = computed(() => {
    return cartItems.value.reduce((total, item) => total + item.quantity, 0)
  })

  // Actions
  const loadCartFromLocalStorage = () => {
    const savedCart = localStorage.getItem('cartItems')
    if (savedCart) {
      try {
        cartItems.value = JSON.parse(savedCart)
      } catch (error) {
        console.error('Error loading cart from localStorage:', error)
        cartItems.value = []
      }
    }
  }

  const saveCartToLocalStorage = () => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems.value))
  }

  const addToCart = (item) => {
    cartItems.value.push(item)
    saveCartToLocalStorage()
  }

  const removeFromCart = (index) => {
    cartItems.value.splice(index, 1)
    saveCartToLocalStorage()
  }

  const increaseQuantity = (index) => {
    cartItems.value[index].quantity++
    saveCartToLocalStorage()
  }

  const decreaseQuantity = (index) => {
    if (cartItems.value[index].quantity > 1) {
      cartItems.value[index].quantity--
      saveCartToLocalStorage()
    }
  }

  const clearCart = () => {
    cartItems.value = []
    localStorage.removeItem('cartItems')
  }

  const toggleCartSidebar = () => {
    showCartSidebar.value = !showCartSidebar.value
  }

  const openCheckout = () => {
    showCartSidebar.value = false
    showCheckoutPage.value = true
  }

  const closeCheckout = () => {
    showCheckoutPage.value = false
  }

  // Initialize cart from localStorage
  loadCartFromLocalStorage()

  return {
    // State
    cartItems,
    showCartSidebar,
    showCheckoutPage,
    
    // Computed
    cartSubtotal,
    deliveryCharge,
    estimatedTax,
    estimatedTotal,
    cartItemCount,
    
    // Actions
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    toggleCartSidebar,
    openCheckout,
    closeCheckout,
    saveCartToLocalStorage
  }
})
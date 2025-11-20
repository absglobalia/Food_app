<template>
  <div class="home">
    <HeaderSection @show-orders-history="showOrdersHistorySection" />
    <HeroSection />
    <MenuSection 
      @show-checkout="showCheckout = true"
      @show-orders="showOrdersHistorySection"
    />
    
    <!-- Checkout Section -->
    <CheckoutSection
      v-if="showCheckout"
      :show-checkout="showCheckout"
      :cart-items="cartItems"
      @close-checkout="showCheckout = false"
      @clear-cart="clearCart"
      @show-orders="showOrdersHistorySection"
    />
    
    <!-- Orders History Section -->
    <OrdersHistory 
      v-if="showOrdersHistory" 
      :key="ordersHistoryKey"
      @hide-orders="hideOrdersHistory"
    />
    
    <AboutSection v-if="!showOrdersHistory && !showCheckout" />
    <FooterSection />
  </div>
</template>

<script>
import HeaderSection from '../components/HeaderSection.vue'
import HeroSection from '../components/HeroSection.vue'
import MenuSection from '../components/MenuSection.vue'
import CheckoutSection from '../components/CheckoutSection.vue'
import OrdersHistory from '../components/OrdersHistory.vue'
import AboutSection from '../components/AboutSection.vue'
import FooterSection from '../components/FooterSection.vue'
import { useCartStore } from '../stores/cart.js'

export default {
  name: 'HomeView',
  components: {
    HeaderSection,
    HeroSection,
    MenuSection,
    CheckoutSection,
    OrdersHistory,
    AboutSection,
    FooterSection
  },
  setup() {
    const cartStore = useCartStore()
    return { cartStore }
  },
  data() {
    return {
      showCheckout: false,
      showOrdersHistory: false,
      ordersHistoryKey: 0
    }
  },
  computed: {
    cartItems() {
      return this.cartStore.cartItems
    }
  },
  methods: {
    showOrdersHistorySection() {
      this.showOrdersHistory = true
      this.showCheckout = false
      this.ordersHistoryKey += 1
      
      console.log('🏠 HomeView: Showing orders history section')
      
      setTimeout(() => {
        const ordersSection = document.getElementById('orders-history')
        if (ordersSection) {
          ordersSection.scrollIntoView({ behavior: 'smooth' })
        }
      }, 100)
    },
    hideOrdersHistory() {
      this.showOrdersHistory = false
      console.log('🏠 HomeView: Hiding orders history section')
    },
    clearCart() {
      this.cartStore.clearCart()
    }
  }
}
</script>
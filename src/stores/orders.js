import { ref, computed } from 'vue'

const confirmedOrders = ref([])

// Load orders from localStorage
const loadOrdersFromLocalStorage = () => {
  const savedOrders = localStorage.getItem('fusioneye_orders')
  if (savedOrders) {
    try {
      confirmedOrders.value = JSON.parse(savedOrders)
      console.log('📦 Loaded orders from localStorage:', confirmedOrders.value.length)
    } catch (error) {
      console.error('Error loading orders from localStorage:', error)
      confirmedOrders.value = []
    }
  }
}

// Save orders to localStorage
const saveOrdersToLocalStorage = () => {
  localStorage.setItem('fusioneye_orders', JSON.stringify(confirmedOrders.value))
  console.log('💾 Saved orders to localStorage:', confirmedOrders.value.length)
}

// Add new order with complete data
const addOrder = (orderData) => {
  const order = {
    id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
    ...orderData,
    orderDate: new Date().toISOString(),
    status: 'confirmed',
    paymentStatus: 'paid',
    createdAt: new Date().toISOString()
  }
  
  confirmedOrders.value.unshift(order) // Add to beginning of array
  saveOrdersToLocalStorage()
  
  console.log('✅ New order saved:', {
    id: order.id,
    customer: `${order.customerInfo.firstName} ${order.customerInfo.lastName}`,
    items: order.items.length,
    total: order.payment.total
  })
  
  return order
}

// Get order by ID
const getOrderById = (orderId) => {
  return confirmedOrders.value.find(order => order.id === orderId)
}

// Get all orders (sorted by date, newest first)
const getAllOrders = computed(() => {
  return confirmedOrders.value.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))
})

// Get orders count
const getOrdersCount = computed(() => confirmedOrders.value.length)

// Filter orders by status
const getOrdersByStatus = (status) => {
  return confirmedOrders.value.filter(order => order.status === status)
}

// Get orders by payment status
const getOrdersByPaymentStatus = (paymentStatus) => {
  return confirmedOrders.value.filter(order => order.paymentStatus === paymentStatus)
}

// Delete order
const deleteOrder = (orderId) => {
  const index = confirmedOrders.value.findIndex(order => order.id === orderId)
  if (index > -1) {
    confirmedOrders.value.splice(index, 1)
    saveOrdersToLocalStorage()
    return true
  }
  return false
}

// Update order status
const updateOrderStatus = (orderId, status) => {
  const order = getOrderById(orderId)
  if (order) {
    order.status = status
    order.updatedAt = new Date().toISOString()
    saveOrdersToLocalStorage()
    return true
  }
  return false
}

// Update payment status
const updatePaymentStatus = (orderId, paymentStatus) => {
  const order = getOrderById(orderId)
  if (order) {
    order.paymentStatus = paymentStatus
    order.updatedAt = new Date().toISOString()
    saveOrdersToLocalStorage()
    return true
  }
  return false
}

// Get total revenue
const getTotalRevenue = computed(() => {
  return confirmedOrders.value.reduce((total, order) => {
    return total + (order.payment?.total || 0)
  }, 0)
})

// Get recent orders (last 30 days)
const getRecentOrders = computed(() => {
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  
  return confirmedOrders.value.filter(order => 
    new Date(order.orderDate) >= thirtyDaysAgo
  )
})

// Initialize
loadOrdersFromLocalStorage()

// Debug: Log current orders count
console.log('🛒 Current orders in store:', getOrdersCount.value)

export const useOrdersStore = () => {
  return {
    // State
    confirmedOrders,
    
    // Computed
    getAllOrders,
    getOrdersCount,
    getOrdersByStatus,
    getOrdersByPaymentStatus,
    getTotalRevenue,
    getRecentOrders,
    
    // Actions
    addOrder,
    getOrderById,
    deleteOrder,
    updateOrderStatus,
    updatePaymentStatus
  }
}
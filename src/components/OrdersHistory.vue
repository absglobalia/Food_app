<template>
  <section class="orders-history" id="orders-history">
    <div class="container">
      <!-- Back to Home Button -->
      <div class="back-to-home">
        <button class="back-btn" @click="goBackToHome">
          <i class="fas fa-arrow-left"></i>
          Back to Home
        </button>
      </div>

      <!-- Header -->
      <div class="section-header">
        <h2 class="section-title">My Orders</h2>
        <p class="section-subtitle">All your catering orders in one place</p>
        <div class="divider"></div>
      </div>

      <!-- Statistics -->
      <div class="orders-stats" v-if="ordersStore.getOrdersCount > 0">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-shopping-bag"></i>
          </div>
          <div class="stat-info">
            <h3>{{ ordersStore.getOrdersCount }}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-check-circle"></i>
          </div>
          <div class="stat-info">
            <h3>{{ confirmedOrdersCount }}</h3>
            <p>Confirmed</p>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-rupee-sign"></i>
          </div>
          <div class="stat-info">
            <h3>₹{{ totalRevenue }}</h3>
            <p>Total Spent</p>
          </div>
        </div>
      </div>

      <!-- Orders List -->
      <div class="orders-list">
        <!-- Empty State -->
        <div v-if="ordersStore.getOrdersCount === 0" class="empty-orders">
          <div class="empty-icon">
            <i class="fas fa-clipboard-list"></i>
          </div>
          <h3>No Orders Yet</h3>
          <p>You haven't placed any orders yet. Start ordering to see your order history here.</p>
          <button class="btn-primary" @click="goToMenu">
            <i class="fas fa-utensils"></i>
            Start Ordering
          </button>
        </div>

        <!-- Orders Grid -->
        <div v-else class="orders-grid">
          <div 
            v-for="order in ordersStore.getAllOrders" 
            :key="order.id" 
            class="order-card"
            :class="`status-${order.status}`"
          >
            <!-- Order Header -->
            <div class="order-header">
              <div class="order-info">
                <h3 class="order-id">Order #{{ order.id }}</h3>
                <span class="order-date">{{ formatDateTime(order.orderDate) }}</span>
              </div>
              <div class="order-meta">
                <div class="order-status" :class="order.status">
                  {{ getStatusText(order.status) }}
                </div>
                <div class="payment-status" :class="order.paymentStatus">
                  {{ order.paymentStatus }}
                </div>
              </div>
            </div>

            <!-- Customer Information -->
            <div class="customer-section">
              <h4>Customer Details</h4>
              <div class="customer-details">
                <div class="customer-row">
                  <span class="label">Name:</span>
                  <span class="value">{{ order.customerInfo.firstName }} {{ order.customerInfo.lastName }}</span>
                </div>
                <div class="customer-row">
                  <span class="label">Email:</span>
                  <span class="value">{{ order.customerInfo.email }}</span>
                </div>
                <div class="customer-row">
                  <span class="label">Phone:</span>
                  <span class="value">{{ order.customerInfo.phone }}</span>
                </div>
              </div>
            </div>

            <!-- Order Summary -->
            <div class="order-summary-section">
              <h4>Order Summary</h4>
              <div class="summary-grid">
                <div class="summary-item">
                  <span class="label">Delivery Type:</span>
                  <span class="value">{{ order.deliveryType || 'Delivery' }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Scheduled For:</span>
                  <span class="value">{{ order.orderDetails.date }} at {{ order.orderDetails.time }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Number of Guests:</span>
                  <span class="value">{{ order.orderDetails.guests }} people</span>
                </div>
                <div class="summary-item">
                  <span class="label">Payment Method:</span>
                  <span class="value">{{ order.payment.method }}</span>
                </div>
              </div>
            </div>

            <!-- Order Items -->
            <div class="order-items-section">
              <h4>Order Items ({{ order.items.length }})</h4>
              <div class="items-grid">
                <div 
                  v-for="(item, index) in order.items" 
                  :key="index" 
                  class="order-item-card"
                >
                  <div class="item-image">
                    <img :src="item.image" :alt="item.name" />
                  </div>
                  <div class="item-details">
                    <h5 class="item-name">{{ item.name }}</h5>
                    <div class="item-meta">
                      <span class="item-size">{{ item.size.name }}</span>
                      <span class="item-quantity">Qty: {{ item.quantity }}</span>
                      <span class="item-price">₹{{ item.price }}/each</span>
                    </div>
                    <div v-if="item.instructions" class="item-instructions">
                      <strong>Instructions:</strong> {{ item.instructions }}
                    </div>
                    <div class="item-total">
                      <strong>Item Total: ₹{{ (item.price * item.quantity).toFixed(2) }}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Payment Summary -->
            <div class="payment-summary">
              <h4>Payment Summary</h4>
              <div class="payment-details">
                <div class="payment-row">
                  <span class="label">Subtotal:</span>
                  <span class="value">₹{{ order.payment.subtotal.toFixed(2) }}</span>
                </div>
                <div class="payment-row">
                  <span class="label">Delivery Charge:</span>
                  <span class="value">₹{{ order.payment.deliveryCharge.toFixed(2) }}</span>
                </div>
                <div class="payment-row">
                  <span class="label">Tax (8.25%):</span>
                  <span class="value">₹{{ order.payment.tax.toFixed(2) }}</span>
                </div>
                <div class="payment-row grand-total">
                  <span class="label">Total Amount:</span>
                  <span class="value">₹{{ order.payment.total.toFixed(2) }}</span>
                </div>
                <div class="payment-row">
                  <span class="label">Transaction ID:</span>
                  <span class="value">{{ order.payment.transactionId }}</span>
                </div>
              </div>
            </div>

            <!-- Order Actions -->
            <div class="order-actions">
              <button class="btn-action" @click="viewOrderDetails(order)">
                <i class="fas fa-eye"></i>
                View Full Details
              </button>
              <button class="btn-action" @click="printOrder(order)">
                <i class="fas fa-print"></i>
                Print Receipt
              </button>
              <button class="btn-action" @click="reorderItems(order)">
                <i class="fas fa-redo"></i>
                Reorder
              </button>
              <button 
                v-if="order.status === 'confirmed' || order.status === 'preparing'" 
                class="btn-cancel"
                @click="cancelOrder(order.id)"
              >
                <i class="fas fa-times"></i>
                Cancel Order
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Load More (if needed) -->
      <div v-if="ordersStore.getAllOrders.length > 5" class="load-more">
        <button class="btn-load-more" @click="loadMoreOrders">
          <i class="fas fa-chevron-down"></i>
          Load More Orders
        </button>
      </div>
    </div>

    <!-- Order Details Modal -->
    <div v-if="selectedOrder" class="modal-overlay" @click="closeModal">
      <div class="modal-content large-modal" @click.stop>
        <div class="modal-header">
          <h3>Order Details - #{{ selectedOrder.id }}</h3>
          <button class="close-btn" @click="closeModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <OrderDetails :order="selectedOrder" />
        </div>
      </div>
    </div>
  </section>
</template>

<script>
import { useOrdersStore } from '../stores/orders.js'

export default {
  name: 'OrdersHistory',
  components: {
    OrderDetails: () => import('./OrderDetails.vue')
  },
  setup() {
    const ordersStore = useOrdersStore()
    return { ordersStore }
  },
  data() {
    return {
      selectedOrder: null,
      visibleOrders: 10
    }
  },
  computed: {
    confirmedOrdersCount() {
      return this.ordersStore.getOrdersByStatus('confirmed').length
    },
    totalRevenue() {
      return this.ordersStore.getTotalRevenue.toFixed(2)
    }
  },
  mounted() {
    console.log('📋 OrdersHistory mounted - Total orders:', this.ordersStore.getOrdersCount)
    console.log('📦 All orders:', this.ordersStore.getAllOrders)
  },
  methods: {
    formatDateTime(dateString) {
      if (!dateString) return 'N/A'
      return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    getStatusText(status) {
      const statusMap = {
        'confirmed': 'Confirmed',
        'preparing': 'Preparing',
        'ready': 'Ready for Pickup',
        'delivered': 'Delivered',
        'cancelled': 'Cancelled'
      }
      return statusMap[status] || status
    },
    viewOrderDetails(order) {
      this.selectedOrder = order
      console.log('👀 Viewing order details:', order)
    },
    closeModal() {
      this.selectedOrder = null
    },
    printOrder(order) {
      const printWindow = window.open('', '_blank')
      const orderDetails = this.generateReceiptHTML(order)
      printWindow.document.write(orderDetails)
      printWindow.document.close()
      printWindow.print()
    },
    generateReceiptHTML(order) {
      return `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Order Receipt - ${order.id}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.6;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 20px;
            }
            .order-info { 
              margin-bottom: 20px; 
              background: #f9f9f9;
              padding: 15px;
              border-radius: 5px;
            }
            .items-table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 20px 0; 
            }
            .items-table th, .items-table td { 
              border: 1px solid #ddd; 
              padding: 12px; 
              text-align: left; 
            }
            .items-table th {
              background: #333;
              color: white;
            }
            .totals { 
              margin-top: 20px; 
              text-align: right; 
              font-size: 1.1em;
            }
            .customer-info {
              background: #f0f8ff;
              padding: 15px;
              border-radius: 5px;
              margin: 15px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>FusionEye Catering</h1>
            <h2>Order Receipt</h2>
            <h3>#${order.id}</h3>
          </div>
          
          <div class="customer-info">
            <h3>Customer Information</h3>
            <p><strong>Name:</strong> ${order.customerInfo.firstName} ${order.customerInfo.lastName}</p>
            <p><strong>Email:</strong> ${order.customerInfo.email}</p>
            <p><strong>Phone:</strong> ${order.customerInfo.phone}</p>
            <p><strong>Order Date:</strong> ${this.formatDateTime(order.orderDate)}</p>
          </div>

          <div class="order-info">
            <h3>Order Details</h3>
            <p><strong>Status:</strong> ${this.getStatusText(order.status)}</p>
            <p><strong>Payment Method:</strong> ${order.payment.method}</p>
            <p><strong>Scheduled For:</strong> ${order.orderDetails.date} at ${order.orderDetails.time}</p>
            <p><strong>Guests:</strong> ${order.orderDetails.guests} people</p>
          </div>

          <h3>Order Items</h3>
          <table class="items-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td>${item.size.name}</td>
                  <td>${item.quantity}</td>
                  <td>₹${item.price.toFixed(2)}</td>
                  <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
                ${item.instructions ? `<tr><td colspan="5"><strong>Instructions:</strong> ${item.instructions}</td></tr>` : ''}
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <p><strong>Subtotal:</strong> ₹${order.payment.subtotal.toFixed(2)}</p>
            <p><strong>Delivery Charge:</strong> ₹${order.payment.deliveryCharge.toFixed(2)}</p>
            <p><strong>Tax (8.25%):</strong> ₹${order.payment.tax.toFixed(2)}</p>
            <p><strong style="font-size: 1.2em;">Total Amount:</strong> ₹${order.payment.total.toFixed(2)}</p>
          </div>

          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p>Thank you for choosing FusionEye Catering!</p>
            <p>📍 123 Food Street, Culinary City | 📞 +91 98765 43210</p>
          </div>
        </body>
        </html>
      `
    },
    cancelOrder(orderId) {
      if (confirm('Are you sure you want to cancel this order?')) {
        this.ordersStore.updateOrderStatus(orderId, 'cancelled')
      }
    },
    reorderItems(order) {
      console.log('🔄 Reordering items:', order.items)
      // You can implement reorder functionality here
      alert('Reorder functionality would be implemented here!')
    },
    goToMenu() {
      this.$emit('hide-orders')
      setTimeout(() => {
        window.location.hash = '#menu'
      }, 100)
    },
    goBackToHome() {
      this.$emit('hide-orders')
    },
    loadMoreOrders() {
      this.visibleOrders += 5
    }
  },
  emits: ['hide-orders']
}
</script>

<style scoped>
.orders-history {
  padding: 100px 0;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  min-height: 100vh;
}

/* Back to Home Button */
.back-to-home {
  margin-bottom: 2rem;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  color: #495057;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
}

.back-btn:hover {
  background: #e9ecef;
  color: #667eea;
  border-color: #667eea;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-bottom: 1rem;
}

.section-subtitle {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 1.5rem;
}

.divider {
  width: 80px;
  height: 4px;
  background: linear-gradient(to right, #667eea, #764ba2);
  margin: 0 auto;
  border-radius: 2px;
}

/* Statistics */
.orders-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
}

.stat-info h3 {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  margin: 0;
}

.stat-info p {
  color: #666;
  margin: 0;
}

/* Order Card */
.order-card {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #667eea;
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.order-card.status-confirmed {
  border-left-color: #28a745;
}

.order-card.status-preparing {
  border-left-color: #ffc107;
}

.order-card.status-ready {
  border-left-color: #17a2b8;
}

.order-card.status-delivered {
  border-left-color: #6f42c1;
}

.order-card.status-cancelled {
  border-left-color: #dc3545;
  opacity: 0.7;
}

/* Order Header */
.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.order-info h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.3rem;
}

.order-date {
  color: #666;
  font-size: 0.9rem;
}

.order-meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-end;
}

.order-status, .payment-status {
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.order-status.confirmed {
  background: #d4edda;
  color: #155724;
}

.order-status.preparing {
  background: #fff3cd;
  color: #856404;
}

.order-status.ready {
  background: #d1ecf1;
  color: #0c5460;
}

.order-status.delivered {
  background: #e2e3e5;
  color: #383d41;
}

.order-status.cancelled {
  background: #f8d7da;
  color: #721c24;
}

.payment-status.paid {
  background: #d4edda;
  color: #155724;
}

.payment-status.pending {
  background: #fff3cd;
  color: #856404;
}

/* Customer Section */
.customer-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.customer-section h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.customer-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.customer-row {
  display: flex;
  justify-content: space-between;
}

.customer-row .label {
  font-weight: 600;
  color: #495057;
}

.customer-row .value {
  color: #2c3e50;
}

/* Order Summary Section */
.order-summary-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.order-summary-section h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px dashed #dee2e6;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item .label {
  font-weight: 600;
  color: #495057;
}

.summary-item .value {
  color: #2c3e50;
}

/* Order Items Section */
.order-items-section {
  margin-bottom: 1.5rem;
}

.order-items-section h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.items-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-item-card {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.order-item-card:hover {
  border-color: #667eea;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.1);
}

.item-image {
  width: 80px;
  height: 80px;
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

.item-name {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.item-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.5rem;
  flex-wrap: wrap;
}

.item-size, .item-quantity, .item-price {
  font-size: 0.9rem;
  color: #666;
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.item-instructions {
  font-size: 0.85rem;
  color: #666;
  font-style: italic;
  margin: 0.5rem 0;
  padding: 0.5rem;
  background: #fff3cd;
  border-radius: 4px;
  border-left: 3px solid #ffc107;
}

.item-total {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px dashed #dee2e6;
  color: #28a745;
  font-size: 0.95rem;
}

/* Payment Summary */
.payment-summary {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.payment-summary h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.payment-details {
  max-width: 400px;
}

.payment-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px dashed #dee2e6;
}

.payment-row:last-child {
  border-bottom: none;
}

.payment-row.grand-total {
  font-weight: 700;
  font-size: 1.1rem;
  color: #2c3e50;
  border-top: 2px solid #667eea;
  margin-top: 0.5rem;
  padding-top: 1rem;
}

.payment-row .label {
  color: #495057;
}

.payment-row .value {
  color: #2c3e50;
  font-weight: 500;
}

/* Order Actions */
.order-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.btn-action, .btn-cancel {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-action {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
}

.btn-action:hover {
  background: #e9ecef;
  color: #667eea;
  border-color: #667eea;
}

.btn-cancel {
  background: #fff5f5;
  color: #e53e3e;
  border: 1px solid #fed7d7;
}

.btn-cancel:hover {
  background: #fed7d7;
}

/* Empty State */
.empty-orders {
  text-align: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 4rem;
  color: #bdc3c7;
  margin-bottom: 1.5rem;
}

.empty-orders h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.empty-orders p {
  color: #666;
  margin-bottom: 2rem;
  font-size: 1.1rem;
  line-height: 1.6;
}

/* Load More */
.load-more {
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

/* Modal */
.modal-overlay {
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
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 12px;
  max-width: 800px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.large-modal {
  max-width: 1000px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  position: sticky;
  top: 0;
  background: white;
  z-index: 10;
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

/* Responsive */
@media (max-width: 768px) {
  .orders-history {
    padding: 80px 0;
  }

  .section-title {
    font-size: 2rem;
  }

  .orders-stats {
    grid-template-columns: 1fr;
  }

  .order-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .order-meta {
    flex-direction: row;
    align-items: center;
    width: 100%;
    justify-content: space-between;
  }

  .customer-details,
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .order-item-card {
    flex-direction: column;
    text-align: center;
  }

  .item-image {
    width: 100%;
    height: 150px;
    margin: 0 auto;
  }

  .item-meta {
    justify-content: center;
  }

  .order-actions {
    justify-content: center;
  }

  .modal-content {
    margin: 20px;
  }
}
</style>
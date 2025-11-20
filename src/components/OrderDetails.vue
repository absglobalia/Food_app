<template>
  <div class="order-details-component">
    <!-- Order Summary -->
    <div class="detail-section">
      <h4>Order Summary</h4>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Order ID:</span>
          <span class="value">{{ order.id }}</span>
        </div>
        <div class="detail-item">
          <span class="label">Order Date:</span>
          <span class="value">{{ formatDate(order.orderDate) }}</span>
        </div>
        <div class="detail-item">
          <span class="label">Status:</span>
          <span class="value status-badge" :class="order.status">
            {{ getStatusText(order.status) }}
          </span>
        </div>
        <div class="detail-item">
          <span class="label">Payment Method:</span>
          <span class="value">{{ order.payment?.method || 'Credit Card' }}</span>
        </div>
      </div>
    </div>

    <!-- Customer Information -->
    <div class="detail-section">
      <h4>Customer Information</h4>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Name:</span>
          <span class="value">{{ order.customerInfo?.firstName }} {{ order.customerInfo?.lastName }}</span>
        </div>
        <div class="detail-item">
          <span class="label">Email:</span>
          <span class="value">{{ order.customerInfo?.email }}</span>
        </div>
        <div class="detail-item">
          <span class="label">Phone:</span>
          <span class="value">{{ order.customerInfo?.phone }}</span>
        </div>
      </div>
    </div>

    <!-- Delivery Information -->
    <div class="detail-section">
      <h4>Delivery Information</h4>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="label">Type:</span>
          <span class="value">{{ order.deliveryType || 'Pickup' }}</span>
        </div>
        <div v-if="order.deliveryType === 'delivery'" class="detail-item full-width">
          <span class="label">Address:</span>
          <span class="value">
            {{ order.deliveryAddress?.streetAddress }}, 
            {{ order.deliveryAddress?.city }}, 
            {{ order.deliveryAddress?.state }} - {{ order.deliveryAddress?.zipCode }}
          </span>
        </div>
        <div v-else class="detail-item">
          <span class="label">Pickup Location:</span>
          <span class="value">{{ order.location || 'Main Restaurant' }}</span>
        </div>
        <div class="detail-item">
          <span class="label">Scheduled For:</span>
          <span class="value">
            {{ formatDate(order.orderDetails?.date) }} at {{ formatTime(order.orderDetails?.time) }}
          </span>
        </div>
        <div class="detail-item">
          <span class="label">Number of Guests:</span>
          <span class="value">{{ order.orderDetails?.guests }} people</span>
        </div>
      </div>
    </div>

    <!-- Order Items -->
    <div class="detail-section">
      <h4>Order Items ({{ order.items?.length || 0 }})</h4>
      <div class="items-table">
        <div class="table-header">
          <span>Item</span>
          <span>Size</span>
          <span>Quantity</span>
          <span>Price</span>
          <span>Total</span>
        </div>
        <div 
          v-for="(item, index) in order.items" 
          :key="index" 
          class="table-row"
        >
          <div class="item-info">
            <img :src="item.image" :alt="item.name" class="item-img" />
            <div class="item-details">
              <h6>{{ item.name }}</h6>
              <p v-if="item.instructions" class="item-instructions">
                {{ item.instructions }}
              </p>
            </div>
          </div>
          <span class="item-size">{{ item.size?.name }}</span>
          <span class="item-quantity">{{ item.quantity }}</span>
          <span class="item-price">₹{{ item.price?.toFixed(2) }}</span>
          <span class="item-total">₹{{ (item.price * item.quantity).toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <!-- Order Totals -->
    <div class="detail-section">
      <h4>Payment Summary</h4>
      <div class="totals-grid">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>₹{{ order.payment?.subtotal?.toFixed(2) || '0.00' }}</span>
        </div>
        <div class="total-row">
          <span>Delivery Charge:</span>
          <span>₹{{ order.payment?.deliveryCharge?.toFixed(2) || '0.00' }}</span>
        </div>
        <div class="total-row">
          <span>Tax (8.25%):</span>
          <span>₹{{ order.payment?.tax?.toFixed(2) || '0.00' }}</span>
        </div>
        <div class="total-row grand-total">
          <span>Total Amount:</span>
          <span>₹{{ order.payment?.total?.toFixed(2) || '0.00' }}</span>
        </div>
      </div>
    </div>

    <!-- Order Actions -->
    <div class="detail-section actions-section">
      <div class="action-buttons">
        <button class="btn-primary" @click="printReceipt">
          <i class="fas fa-print"></i>
          Print Receipt
        </button>
        <button class="btn-secondary" @click="reorder">
          <i class="fas fa-redo"></i>
          Reorder
        </button>
        <button 
          v-if="order.status === 'confirmed' || order.status === 'preparing'" 
          class="btn-cancel"
          @click="cancelOrder"
        >
          <i class="fas fa-times"></i>
          Cancel Order
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'OrderDetails',
  props: {
    order: {
      type: Object,
      required: true
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return 'N/A'
      return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    formatTime(timeString) {
      if (!timeString) return 'N/A'
      const [hours, minutes] = timeString.split(':')
      const hour = parseInt(hours)
      const ampm = hour >= 12 ? 'PM' : 'AM'
      const formattedHour = hour % 12 || 12
      return `${formattedHour}:${minutes} ${ampm}`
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
    printReceipt() {
      window.print()
    },
    reorder() {
      // Implement reorder functionality
      this.$emit('reorder', this.order)
    },
    cancelOrder() {
      this.$emit('cancel', this.order.id)
    }
  }
}
</script>

<style scoped>
.order-details-component {
  padding: 1rem;
}

.detail-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.detail-section h4 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
  border-bottom: 2px solid #667eea;
  padding-bottom: 0.5rem;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item.full-width {
  grid-column: 1 / -1;
}

.detail-item .label {
  font-weight: 600;
  color: #495057;
  font-size: 0.9rem;
}

.detail-item .value {
  color: #2c3e50;
  font-size: 1rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  display: inline-block;
  width: fit-content;
}

.status-badge.confirmed {
  background: #d4edda;
  color: #155724;
}

.status-badge.preparing {
  background: #fff3cd;
  color: #856404;
}

.status-badge.ready {
  background: #d1ecf1;
  color: #0c5460;
}

.status-badge.delivered {
  background: #e2e3e5;
  color: #383d41;
}

.status-badge.cancelled {
  background: #f8d7da;
  color: #721c24;
}

/* Items Table */
.items-table {
  border: 1px solid #dee2e6;
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 1rem;
  padding: 1rem;
  background: #667eea;
  color: white;
  font-weight: 600;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid #dee2e6;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.item-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.item-img {
  width: 50px;
  height: 50px;
  border-radius: 6px;
  object-fit: cover;
}

.item-details h6 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
  font-size: 0.9rem;
}

.item-instructions {
  font-size: 0.8rem;
  color: #666;
  font-style: italic;
  margin: 0;
}

.item-size, .item-quantity, .item-price, .item-total {
  text-align: center;
}

.item-total {
  font-weight: 600;
  color: #28a745;
}

/* Totals */
.totals-grid {
  max-width: 400px;
  margin-left: auto;
}

.total-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #dee2e6;
}

.grand-total {
  font-weight: 700;
  font-size: 1.1rem;
  color: #2c3e50;
  border-top: 2px solid #667eea;
  margin-top: 0.5rem;
  padding-top: 1rem;
}

/* Actions */
.actions-section {
  background: white;
  border: 2px solid #e9ecef;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.btn-primary, .btn-secondary, .btn-cancel {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background: #667eea;
  color: white;
}

.btn-primary:hover {
  background: #5a6fd8;
}

.btn-secondary {
  background: #f8f9fa;
  color: #495057;
  border: 1px solid #dee2e6;
}

.btn-secondary:hover {
  background: #e9ecef;
}

.btn-cancel {
  background: #fff5f5;
  color: #e53e3e;
  border: 1px solid #fed7d7;
}

.btn-cancel:hover {
  background: #fed7d7;
}

/* Responsive */
@media (max-width: 768px) {
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .table-header span {
    display: none;
  }

  .action-buttons {
    flex-direction: column;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media print {
  .actions-section {
    display: none;
  }
  
  .detail-section {
    break-inside: avoid;
  }
}
</style>
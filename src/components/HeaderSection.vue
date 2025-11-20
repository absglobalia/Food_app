<template>
  <header class="header">
    <div class="container">
      <nav class="nav">
        <!-- Logo -->
        <div class="">
          <h1 class="">𝕱𝖚𝖘𝖎𝖔𝖓𝕰𝖞𝖊 👁️‍🗨️</h1>
        </div>

        <!-- Desktop Links -->
        <ul class="nav-links" :class="{ 'active': menuOpen }">
          <li v-for="link in links" :key="link.text" class="nav-item slide-up">
            <a :href="link.href" @click="handleNavClick(link)">{{ link.text }}</a>
          </li>

          <li class="nav-item slide-up">
            <!-- <a href="#orders-history" class="nav-order-link" @click="showOrdersHistory">
              <i class="fas fa-clipboard-list"></i>
              My Orders
              <span v-if="ordersCount > 0" class="orders-badge">{{ ordersCount }}</span>
            </a> -->
          </li>
          <li class="nav-item slide-up">
            <a href="#order" class="btn-primary" @click="closeMenu">Order Now</a>
          </li>
        </ul>

        <div class="menu-btn" @click="toggleMenu">
          <span :class="{ 'open': menuOpen }"></span>
          <span :class="{ 'open': menuOpen }"></span>
          <span :class="{ 'open': menuOpen }"></span>
        </div>
      </nav>
    </div>
  </header>
</template>

<script>
import { useOrdersStore } from '../stores/orders.js'

export default {
  name: "HeaderSection",
  setup() {
    const ordersStore = useOrdersStore()
    return { ordersStore }
  },
  data() {
    return {
      menuOpen: false,
      links: [
        { text: "Home", href: "#home" },
        { text: "Catering", href: "#catering" },
        { text: "Our Values", href: "#values" },
        { text: "FAQ", href: "#faq" },
        { text: "Locations", href: "#locations" },
        { text: "Contact", href: "#contact" },
      ],
    };
  },
  computed: {
    ordersCount() {
      const count = this.ordersStore.getOrdersCount
      console.log('📊 Orders count in header:', count)
      return count
    }
  },
  methods: {
    toggleMenu() {
      this.menuOpen = !this.menuOpen;
    },
    closeMenu() {
      this.menuOpen = false;
    },
    handleNavClick(link) {
      this.closeMenu();
      if (link.text === 'My Orders') {
        this.showOrdersHistory();
      }
    },
    showOrdersHistory() {
      this.closeMenu();
      console.log('📋 Showing orders history from header')
      
      // Emit event to parent to show orders history
      this.$emit('show-orders-history');
      
      // Also scroll to orders section if it exists
      setTimeout(() => {
        const ordersSection = document.getElementById('orders-history');
        if (ordersSection) {
          ordersSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  },
  emits: ['show-orders-history']
};
</script>


<style scoped>
/* ======= Base Header Styles ======= */
.header {
  background: white;
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
  position: fixed;
  width: 100%;
  top: 0;
  z-index: 1000;
  transition: all 0.3s ease;
}

.container {
  width: 90%;
  margin: auto;
}

.nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
}

.logo h1 {
  color: #2c3e50;
  font-size: 1.8rem;
  font-weight: 700;
  letter-spacing: 1px;
  background: linear-gradient(45deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.logo h1:hover {
  transform: scale(1.05);
}

/* ======= Navigation Links ======= */
.nav-links {
  display: flex;
  align-items: center;
  gap: 2rem;
  list-style: none;
  transition: transform 0.3s ease;
}

.nav-links a {
  text-decoration: none;
  color: #333;
  font-weight: 500;
  position: relative;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-links a::after {
  content: "";
  position: absolute;
  width: 0%;
  height: 2px;
  bottom: -5px;
  left: 0;
  background: #667eea;
  transition: width 0.3s ease;
}

/* Remove underline for Order Now button */
.nav-links .btn-primary::after {
  display: none;
}

.nav-links a:hover::after {
  width: 100%;
}

.nav-links a:hover {
  color: #667eea;
}

/* My Orders Link Styles */
.nav-order-link {
  position: relative;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.nav-order-link:hover {
  background: #f8f9ff;
  color: #667eea;
}

.orders-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #e74c3c;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 600;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

/* ======= Button ======= */
.btn-primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white !important;
  padding: 8px 18px;
  border-radius: 25px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 10px rgba(102, 126, 234, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(102, 126, 234, 0.5);
}
          
/* ======= Mobile Menu ======= */
.menu-btn {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  z-index: 1001;
}

.menu-btn span {
  width: 25px;
  height: 3px;
  background: #333;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.menu-btn span.open:nth-child(1) {
  transform: rotate(45deg) translate(5px, 5px);
}

.menu-btn span.open:nth-child(2) {
  opacity: 0;
}

.menu-btn span.open:nth-child(3) {
  transform: rotate(-45deg) translate(5px, -5px);
}

/* ======= Responsive ======= */
@media (max-width: 900px) {
  .menu-btn {
    display: flex;
  }

  .nav-links {
    position: fixed;
    top: 0;
    right: -100%;
    height: 100vh;
    width: 70%;
    flex-direction: column;
    background: white;
    justify-content: center;
    align-items: center;
    gap: 2rem;
    box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
    transition: right 0.4s ease;
  }

  .nav-links.active {
    right: 0;
  }

  .nav-order-link {
    padding: 1rem 2rem;
    border: 1px solid #e9ecef;
    border-radius: 8px;
    width: 200px;
    justify-content: center;
  }

  .orders-badge {
    top: 8px;
    right: 8px;
  }
}

/* ======= Animations ======= */
.fade-in {
  animation: fadeIn 0.8s ease-in-out;
}

.slide-up {
  animation: slideUp 0.8s ease forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
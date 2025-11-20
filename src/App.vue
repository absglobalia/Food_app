<template>
  <div id="app">
    <HeaderSection />
    <HeroSection />
    <MenuSection />
    <FooterSection />
  </div>
</template>

<script>
import HeaderSection from './components/HeaderSection.vue'
import FooterSection from './components/FooterSection.vue'
import HeroSection from './components/HeroSection.vue'
import MenuSection from './components/MenuSection.vue'

export default {
  name: 'App',
  components: {
    HeaderSection,
    FooterSection,
    HeroSection,
    MenuSection
    
  }
}
</script>

<style>
/* ============================
   GLOBAL RESET & BASE STYLE
============================ */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Poppins', sans-serif;
  line-height: 1.6;
  color: #333;
  background-color: #fff8f2; /* soft warm background */
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* ============================
   BUTTON STYLES
============================ */

/* 🔸 Primary Button – Orange Gradient */
.btn-primary {
  background: linear-gradient(135deg, #ff7b00 0%, #ff9500 100%);
  color: white;
  padding: 12px 30px;
  border: none;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
  box-shadow: 0 4px 12px rgba(255, 123, 0, 0.3);
}

.btn-primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(255, 123, 0, 0.45);
}

/* 🔹 Secondary Button – Outline Orange */
.btn-secondary {
  background: transparent;
  color: #ff7b00;
  padding: 12px 30px;
  border: 2px solid #ff7b00;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
}

.btn-secondary:hover {
  background: #ff7b00;
  color: white;
  box-shadow: 0 4px 12px rgba(255, 123, 0, 0.3);
}

/* ============================
   HEADER LINKS COLOR THEME FIX
============================ */
a {
  color: #ff7b00;
  text-decoration: none;
}

a:hover {
  color: #ff9500;
}

/* Optional global utility classes */
.text-orange {
  color: #ff7b00;
}

.bg-orange {
  background-color: #ff9500;
  color: white;
}

/* Scroll behavior for smooth anchor jumps */
html {
  scroll-behavior: smooth;
}
</style>

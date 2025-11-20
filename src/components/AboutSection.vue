<template>
  <section class="about" id="values">
    <div class="container">
      <div class="about-content">
        <div class="about-text">
          <h2>Our Values</h2>
          <p>We believe in fresh ingredients, authentic recipes, and exceptional service for every catering event.</p>
        </div>
        <div class="values-grid">
          <div class="value-item">
            <h3>Fresh Ingredients</h3>
            <p>Daily sourced local and Mediterranean ingredients</p>
          </div>
          <div class="value-item">
            <h3>Authentic Recipes</h3>
            <p>Traditional recipes passed down through generations</p>
          </div>
          <div class="value-item">
            <h3>Quality Service</h3>
            <p>Professional catering for events of all sizes</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'AboutSection'
}
</script>

<style scoped>
.about {
  padding: 80px 0;
  background: white;
}

.about-text {
  text-align: center;
  margin-bottom: 3rem;
}

.about-text h2 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.about-text p {
  font-size: 1.2rem;
  color: #666;
  max-width: 600px;
  margin: 0 auto;
}

.values-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.value-item {
  text-align: center;
  padding: 2rem;
  background: #f8f9fa;
  border-radius: 10px;
  transition: transform 0.3s ease;
}

.value-item:hover {
  transform: translateY(-5px);
}

.value-item h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
  font-size: 1.3rem;
}

.value-item p {
  color: #666;
  line-height: 1.6;
}
</style>
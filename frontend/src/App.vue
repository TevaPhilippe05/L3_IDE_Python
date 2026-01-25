<script setup>
import { ref } from 'vue'

const message = ref('Bienvenue sur mon premier site Vue.js ! Test')
const counter = ref(0)

function increment() {
  counter.value++
}
</script>

<template>
  <div class="app">
    <header>
      <h1>🎯 {{ message }}</h1>
      <p>Un mini-site simple et fonctionnel</p>
    </header>

    <main>
      <section class="card">
        <h2>📊 Compteur Interactif</h2>
        <div class="counter-box">
          <p class="counter-value">{{ counter }}</p>
          <button @click="increment" class="btn">Cliquez-moi !</button>
        </div>
      </section>

      <section class="card">
        <h2>✨ Fonctionnalités</h2>
        <div class="features">
          <div class="feature">
            <span class="icon">⚡</span>
            <h3>Rapide</h3>
            <p>Construit avec Vue.js et Vite</p>
          </div>
          <div class="feature">
            <span class="icon">🎨</span>
            <h3>Moderne</h3>
            <p>Design responsive et élégant</p>
          </div>
          <div class="feature">
            <span class="icon">🚀</span>
            <h3>Performant</h3>
            <p>Optimisé pour la production</p>
          </div>
        </div>
      </section>

      <section class="card info">
        <h2>ℹ️ À propos</h2>
        <p>Ce mini-site démontre les capacités de Vue.js. Vous pouvez le personnaliser et l'étendre selon vos besoins.</p>
      </section>
    </main>

    <footer>
      <p>Créé avec ❤️ et Vue.js | {{ new Date().getFullYear() }}</p>
    </footer>
  </div>
</template>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

header {
  text-align: center;
  padding: 80px 20px 40px;
  animation: fadeIn 1s ease-in;
}

header h1 {
  font-size: 2.5rem;
  margin-bottom: 15px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

header p {
  font-size: 1.2rem;
  opacity: 0.9;
}

main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 60px;
}

.card {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  margin-bottom: 30px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideUp 0.6s ease-out;
}

.card h2 {
  margin-bottom: 25px;
  font-size: 1.8rem;
}

.counter-box {
  text-align: center;
  padding: 30px;
}

.counter-value {
  font-size: 5rem;
  font-weight: bold;
  margin-bottom: 20px;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.3);
}

.btn {
  background: rgba(255, 255, 255, 0.9);
  color: #667eea;
  border: none;
  padding: 15px 40px;
  border-radius: 50px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.btn:hover {
  background: white;
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.btn:active {
  transform: translateY(-1px);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 25px;
}

.feature {
  background: rgba(255, 255, 255, 0.1);
  padding: 30px;
  border-radius: 15px;
  text-align: center;
  transition: transform 0.3s ease, background 0.3s ease;
}

.feature:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.15);
}

.feature .icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 15px;
}

.feature h3 {
  margin-bottom: 10px;
  font-size: 1.3rem;
}

.feature p {
  opacity: 0.9;
  font-size: 0.95rem;
}

.info {
  text-align: center;
}

.info p {
  font-size: 1.1rem;
  line-height: 1.6;
  opacity: 0.95;
}

footer {
  text-align: center;
  padding: 30px;
  background: rgba(0, 0, 0, 0.2);
  font-size: 0.95rem;
  opacity: 0.9;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  header h1 {
    font-size: 2rem;
  }
  
  .card {
    padding: 25px;
  }
  
  .counter-value {
    font-size: 3.5rem;
  }
}
</style>
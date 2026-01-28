<template>
    <header>
       
      <button  :style="{ visibility: showButton ? 'visible' : 'hidden' }" id="button_file" class="icone_button"  @click="actionSidebar">
        <img src="/rss/file_icone.png"/>
      </button>

      <div  :style="{ visibility: showButton ? 'visible' : 'hidden' }" class="menu_wrapper">
      <button @click="menuOuvert = !menuOuvert" class="icone_button">
        <img src="/rss/menu_icone.png"/>
      </button>

      <div v-if="menuOuvert" class="menu">
        <ul>
          <li>Sauvegarder</li>
          <li>Importer</li>
          <li>Exporter</li>
        </ul>
      </div>
    </div>
     
      <nav class="nav_centre">
        <RouterLink to="/">Editeur</RouterLink>
        <RouterLink to="/documentation">Documentation</RouterLink>
        <RouterLink to="/inscription">Inscription Groupe</RouterLink>
      </nav>
        
      <nav class="nav_droite">
        <button>Thème</button>
        <button>Déconnexion</button>
      </nav>

    </header>

    <div class="sidebar">
       <div :class="['sidebar_content', { open: menuFileOpen }]">
        <ul>
          <li>Fichier 1</li>
          <li>Fichier 2</li>
        </ul>
      </div>

      </div>

</template>

<script setup>
import { ref, defineProps, defineEmits, computed } from "vue";
import { useRoute } from 'vue-router';

const props = defineProps({
  menuFileOpen: Boolean
});

const menuOuvert = ref(false);
const menuFileOpen = ref(false);

const emit = defineEmits(['menu_sidebar'])

const actionSidebar = () => {
  menuFileOpen.value = !menuFileOpen.value
  emit('menu_sidebar', menuFileOpen.value)
}


const route = useRoute();
const showButton = computed(() => route.path === '/'); // Pour cacher ou non les boutons menu du code

</script>

<style>
header {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  gap: 20px;
  background-color: rgb(227, 226, 226);  
  height: 32px;
}

.icone_button {
  width: 32px;
  height: 32px;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
}

.nav_centre {
  display: flex;
  gap: 20px;
  margin: 0 auto;
}

.nav_droite {
  display: flex;
  gap: 12px;
}

/* bouton menu importer/exporter */

.menu_wrapper {
  position: relative;
}

.menu {
  position: absolute;
  top : 0;
  left:100%;
  background: #eee;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  border-radius: 6px;
  z-index: 1000;
}

ul {
  list-style : none;
  padding-left: 20px;
  padding-right: 20px;
  padding-top: 10px;
  padding-bottom: 10px;
  margin : auto;  
}

li {
  margin-bottom: 6px;
}


/*Sidebar pour les fichiers */

.sidebar {
  position: fixed;
  top: 45px;
  left: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sidebar_content {
  position: fixed;
  top: 52px;
  left: -150px;
  width: 100px;
  height: 100vh;
  padding: 20px;
  background-color: rgb(227, 226, 226);

}

.sidebar_content.open {
  left: 0;
}

</style>
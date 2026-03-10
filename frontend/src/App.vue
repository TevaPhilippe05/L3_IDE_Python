<template>
  <div id="app">
    <Login v-if="!isLoggedIn"/>
    
    <template v-else>

      <Header 
        :menuFileOpen="menuFileOpen" 
        @menu_sidebar="menuFileOpen = $event" >
        </Header>


      <div 
        :class="['main_content', { shifted: menuFileOpen }]" 
        :style="layoutStyle"  
      >
      <RouterView/>
      </div>
    </template>
  </div>
</template>

<script setup>
import Header from "./composant/Header.vue"
import Login from "./composant/Login.vue"
import { ref, computed } from "vue"
import { isLoggedIn } from "./utils/auth"
import { sidebarWidth } from "./utils/folderUtils";

const menuFileOpen = ref(false)

// calcule la largeur de l'éditeur
const layoutStyle = computed(() => ({
  "--sidebar-width": sidebarWidth.value + 10 + "px"
}))

</script>

<style>

.main_content {
  flex : 1;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
   padding-bottom: 5px;
}

.main_content.shifted {
  margin-left: var(--sidebar-width);
  width: calc(100vw - var(--sidebar-width));
}


</style>
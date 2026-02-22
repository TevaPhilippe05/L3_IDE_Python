<template>
  <div id="app">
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
    
  </div>
</template>

<script setup>
import Header from "./composant/Header.vue"
import { ref, computed } from "vue"
import { sidebarWidth } from "./utils/folderUtils";

const menuFileOpen = ref(false)

// calcule la largeur de l'éditeur
const layoutStyle = computed(() => ({
  "--sidebar-width": sidebarWidth.value + 10 + "px"
}))

</script>

<style>

.main_content {
  overflow-x: hidden;
}

.main_content.shifted {
  margin-left: var(--sidebar-width);
  width: calc(100vw - var(--sidebar-width));
}


</style>
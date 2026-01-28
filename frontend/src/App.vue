<template>
  <div id="app">
    <Header 
      :menuFileOpen="menuFileOpen" 
      @menu_sidebar="menuFileOpen = $event" >
      </Header>


    <div :class="['main_content', { shifted: menuFileOpen }]" >
    <RouterView/>
    </div>
    
  </div>
</template>

<script setup>
import Header from "./Header.vue"
import { ref } from "vue"

const menuFileOpen = ref(false)

</script>

<style>

.main_content {
  overflow-x: hidden;
}

.main_content.shifted {
  margin-left: 150px; 
  width: calc(100vw - 150px);
}


</style>
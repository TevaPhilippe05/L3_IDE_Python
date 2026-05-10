<template>
    <button
        @mouseenter="showTooltip" 
        @mouseleave="hideTooltip"
        @click="hideTooltip"
        class="tooltipText-wrapper"
        ref="buttonRef"
    >
        <img :src="props.srcImg" draggable="false" />
        <Teleport to="body">
          <span 
              v-if="tooltipVisible"
              class="tooltipText"
              :style="{ top: tooltipTop + 'px', left: tooltipLeft + 'px' }"
          >
              {{ props.message }}
          </span>
        </Teleport>
    </button>

</template>

<script setup>
import { ref, nextTick } from 'vue'

const props = defineProps({
  srcImg: String,
  message: String,
});

//const { srcImg, message } = props;

const tooltipVisible = ref(false)
const buttonRef = ref(null)
const tooltipLeft = ref(0)
const tooltipTop = ref(0)
let timeout = null

defineExpose({ 
    getButtonDom: () => buttonRef.value
 })

// Montre la bulle explicative
const showTooltip = () => {
  timeout = setTimeout(async () => {
    tooltipVisible.value = true

    await nextTick()
    const rect = buttonRef.value.getBoundingClientRect()
    
    tooltipTop.value = rect.bottom + 4
    tooltipLeft.value = rect.left + rect.width / 2  // centré d'abord

    await nextTick() // attendre que le tooltip se place au bon endroit
    
    const tooltip = document.querySelector('.tooltipText')
    if (tooltip) {
      const tooltipRect = tooltip.getBoundingClientRect()
      
      if (tooltipRect.left < 0) {
        tooltipLeft.value -= tooltipRect.left
      }
      
      if (tooltipRect.right > window.innerWidth) {
        tooltipLeft.value -= tooltipRect.right - window.innerWidth
      }
    }

  }, 500) 
}

// cache la bulle explicative
const hideTooltip = () => {
  clearTimeout(timeout)
  tooltipVisible.value = false
}

</script>

<style>

.tooltipText-wrapper {
  position: relative;
  display: inline-block;

  background-color: transparent;
  border-radius: 4px ;
  transition: background-color 0.2s;
}

.tooltipText-wrapper:hover {
  background-color: var(--color-hover);
}

.tooltipText {
  position: fixed;
  top: 100%; 
  left: 50%;
  transform: translateX(-50%);
  margin-top: 0px;
  
  background-color: var(--color-tooltip-background);
  color: var(--color-tooltip-text);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  white-space: nowrap;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;


  opacity: 1;
  transition: opacity 0.2s;
  z-index: 1500;
  pointer-events: none;
}

button {
  border : none;
}

</style>
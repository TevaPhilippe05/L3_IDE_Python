<template>
    <button
        @mouseenter="showTooltip" 
        @mouseleave="hideTooltip"
        @click="hideTooltip"
        class="tooltipText-wrapper"
        ref="buttonRef"
    >
        <img :src="props.srcImg" />
        <span 
            v-if="tooltipVisible"
            class="tooltipText"
            :style="{ left: tooltipLeft + 'px' }"
        >
            {{ props.message }}
        </span>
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
let timeout = null

defineExpose({ 
    getButtonDom: () => buttonRef.value
 })

// Montre la bulle explicative
const showTooltip = () => {
  timeout = setTimeout(async () => {
    tooltipVisible.value = true

    await nextTick() // attendre que le tooltip soit rendu
    const tooltip = buttonRef.value.querySelector('.tooltipText')
    if (!tooltip) return

    const rect = tooltip.getBoundingClientRect()
    let left = buttonRef.value.offsetWidth / 2

    // ajuster si le tooltip dépasse le bord droit
    const overflowRight = rect.right - window.innerWidth
    if (overflowRight > 0) left -= overflowRight

    // ajuster si le tooltip dépasse le bord gauche
    const overflowLeft = rect.left
    if (overflowLeft < 0) left -= overflowLeft

    tooltipLeft.value = left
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
  position: absolute;
  top: 100%; 
  left: 50%;
  transform: translateX(-50%);
  margin-top: 0px;
  
  background-color: var(--color-tooltip-background);
  color: var(--color-tooltip-text);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  font-size: 10px;

  opacity: 1;
  transition: opacity 0.2s;
  z-index: 100;
  pointer-events: none;
}

button {
  border : none;
}

</style>
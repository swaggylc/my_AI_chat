<script setup lang="ts">
import { ref } from 'vue'
import { Welcome } from 'vue-element-plus-x'
import type { WelcomeProps } from 'vue-element-plus-x/types/Welcome'

const bgColor = ref('linear-gradient(97deg, rgba(90,196,255,0.12) 0%, rgba(174,136,255,0.12) 100%)')
const value = ref<WelcomeProps['direction']>('ltr')
</script>

<template>
  <Welcome :direction="value" title="欢迎来到 Element Plus X 🦋" :style="{ background: bgColor }" />
</template>

<style scoped></style>

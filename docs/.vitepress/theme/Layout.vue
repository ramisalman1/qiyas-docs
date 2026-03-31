<script setup>
import DefaultTheme from 'vitepress/theme'
import { onMounted } from 'vue'

const { Layout } = DefaultTheme

onMounted(() => {
  // Set lang but keep dir as LTR for layout (CSS handles RTL text)
  document.documentElement.setAttribute('lang', 'ar')
  document.body.classList.add('rtl-layout')
})
</script>

<template>
  <Layout />
</template>

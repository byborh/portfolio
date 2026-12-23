<script setup>
import { RouterView, useRoute } from 'vue-router'
import Dock from './components/Dock.vue'
import Footer from './components/Footer.vue'

const route = useRoute()
</script>

<template>
  <RouterView />
  <!-- The home page is one fixed screen: the contact lines live in the dock there. -->
  <Footer v-if="route.name !== 'home'" />
  <Dock />
</template>

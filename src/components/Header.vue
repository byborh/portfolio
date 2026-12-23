<script setup>
import { RouterLink } from 'vue-router'
import { profile } from '../data/profile.js'
</script>

<template>
  <header class="top col">
    <RouterLink to="/" class="top-name">{{ profile.name }}</RouterLink>
    <nav class="top-nav" aria-label="Main">
      <RouterLink to="/">Work</RouterLink>
      <RouterLink to="/films">Films</RouterLink>
      <RouterLink to="/life">Life</RouterLink>
      <!-- The contact lines sit in the footer of every page. -->
      <RouterLink :to="{ hash: '#contact' }">Contact</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 24px;
  padding-top: 28px;
}
.top-name {
  font-weight: 500;
}
.top-nav {
  display: flex;
  gap: 18px;
  color: var(--dim);
}
.top-nav a:hover,
.top-nav a.router-link-exact-active:not([href*='#']) {
  color: var(--fg);
  text-decoration: none;
}
</style>

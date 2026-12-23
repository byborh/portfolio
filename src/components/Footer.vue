<script setup>
import { profile, socials } from '../data/profile.js'

const year = new Date().getFullYear()
</script>

<template>
  <footer id="contact" class="foot col part">
    <h2 class="label">Contact</h2>
    <ul class="rows">
      <li class="row">
        <a :href="`mailto:${profile.email}`" class="foot-mail">{{ profile.email }}</a>
        <span class="row-end">Email</span>
      </li>
      <li v-for="s in socials" :key="s.url" class="row">
        <a :href="s.url" target="_blank" rel="noopener">{{ s.url.replace('https://', '').replace('www.', '').replace(/\/$/, '') }}</a>
        <span class="row-end">{{ s.label }}</span>
      </li>
    </ul>
    <p class="foot-end muted">© {{ year }} {{ profile.name }}</p>
  </footer>
</template>

<style scoped>
.foot-mail {
  overflow-wrap: anywhere;
}
.foot-end {
  font-size: 13px;
  padding-block: 56px 40px;
}
</style>

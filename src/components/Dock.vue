<script setup>
import { RouterLink } from 'vue-router'
import { profile, socials } from '../data/profile.js'

const pages = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/work', label: 'Work', icon: 'work' },
  { to: '/films', label: 'Films', icon: 'film' },
  { to: '/life', label: 'Life', icon: 'life' },
]
const github = socials.find((s) => s.label === 'GitHub')
const linkedin = socials.find((s) => s.label === 'LinkedIn')
if (!github || !linkedin) throw new Error('Dock: profile.js must list GitHub and LinkedIn')
</script>

<template>
  <nav class="dock" aria-label="Main">
    <RouterLink v-for="p in pages" :key="p.to" :to="p.to" class="dock-item" :aria-label="p.label" :data-tip="p.label">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path v-if="p.icon === 'home'" d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />
        <path v-else-if="p.icon === 'work'" d="M4 6h16v12H4zM4 10h16M8 20h8" />
        <path v-else-if="p.icon === 'film'" d="M4 5h16v14H4zM10 9v6l5-3z" />
        <path v-else d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </svg>
    </RouterLink>
    <span class="dock-rule" aria-hidden="true"></span>
    <a :href="github.url" target="_blank" rel="noopener" class="dock-item" aria-label="GitHub" data-tip="GitHub">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M15 7l5 5-5 5" /></svg>
    </a>
    <a :href="linkedin.url" target="_blank" rel="noopener" class="dock-item dock-text" aria-label="LinkedIn" data-tip="LinkedIn">in</a>
    <a :href="`mailto:${profile.email}`" class="dock-item" aria-label="Email" data-tip="Email">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6" /></svg>
    </a>
  </nav>
</template>

<style scoped>
.dock {
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  border-radius: 999px;
  background: var(--bg);
  border: 1px solid var(--rule);
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.25);
  transform: translateX(-50%);
}
.dock-item {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--well);
  color: var(--dim);
  transition: transform 0.25s var(--ease), color 0.2s;
}
.dock-item:hover,
.dock-item:focus-visible {
  color: var(--fg);
  text-decoration: none;
  transform: translateY(-4px) scale(1.08);
}
.dock-item svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.dock-text {
  font-weight: 700;
  font-size: 15px;
}
/* The dot marks the page you are on. */
.dock-item.router-link-exact-active {
  color: var(--fg);
}
.dock-item.router-link-exact-active::after {
  content: '';
  position: absolute;
  bottom: -6px;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--fg);
}
.dock-item::before {
  content: attr(data-tip);
  position: absolute;
  bottom: 52px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--fg);
  color: var(--bg);
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 400;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}
.dock-item:hover::before,
.dock-item:focus-visible::before {
  opacity: 1;
}
.dock-rule {
  width: 1px;
  height: 24px;
  background: var(--rule);
}
@media (max-width: 400px) {
  .dock {
    gap: 4px;
    padding: 6px;
  }
  .dock-item {
    width: 36px;
    height: 36px;
  }
}
</style>

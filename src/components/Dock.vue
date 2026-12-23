<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { profile, socials } from '../data/profile.js'
import { prefersReducedMotion } from '../composables/useVisible.js'

const github = socials.find((s) => s.label === 'GitHub')
const linkedin = socials.find((s) => s.label === 'LinkedIn')
if (!github || !linkedin) throw new Error('Dock: profile.js must list GitHub and LinkedIn')

// `to` is a page of the site, `href` leaves it. `rule` draws the divider before the item.
const items = [
  { label: 'Home', icon: 'home', to: '/' },
  { label: 'Work', icon: 'work', to: '/work' },
  { label: 'Films', icon: 'film', to: '/films' },
  { label: 'Life', icon: 'life', to: '/life' },
  { label: 'GitHub', icon: 'code', href: github.url, rule: true },
  { label: 'LinkedIn', icon: 'in', href: linkedin.url },
  { label: 'Email', icon: 'mail', href: `mailto:${profile.email}` },
]
const ICONS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  work: 'M4 6h16v12H4zM4 10h16M8 20h8',
  film: 'M4 5h16v14H4zM10 9v6l5-3z',
  life: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  code: 'M9 7 4 12l5 5M15 7l5 5-5 5',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
}

// Magnification: an item grows as the pointer gets near, and its neighbours grow less.
const MAX_GROWTH = 0.7
const REACH_PX = 110
const els = ref([])
const scales = ref(items.map(() => 1))
const bouncing = ref(-1)

function magnify(e) {
  if (prefersReducedMotion()) return
  scales.value = els.value.map((el) => {
    const box = el.getBoundingClientRect()
    const distance = Math.abs(e.clientX - (box.left + box.width / 2))
    return 1 + MAX_GROWTH * Math.max(0, 1 - distance / REACH_PX)
  })
}
function rest() {
  scales.value = items.map(() => 1)
}
function bounce(i) {
  if (prefersReducedMotion()) return
  bouncing.value = i
}
</script>

<template>
  <nav class="dock" aria-label="Main" @mousemove="magnify" @mouseleave="rest">
    <template v-for="(item, i) in items" :key="item.label">
      <span v-if="item.rule" class="dock-rule" aria-hidden="true"></span>
      <span :ref="(el) => (els[i] = el)" class="dock-slot" :style="{ '--k': scales[i] }">
        <component
          :is="item.to ? RouterLink : 'a'"
          v-bind="item.to ? { to: item.to } : { href: item.href, target: item.href.startsWith('mailto:') ? null : '_blank', rel: 'noopener' }"
          class="dock-item"
          :class="{ bounce: bouncing === i }"
          :aria-label="item.label"
          :data-tip="item.label"
          @click="bounce(i)"
          @animationend="bouncing = -1"
        >
          <span v-if="item.icon === 'in'" class="dock-text">in</span>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path :d="ICONS[item.icon]" /></svg>
        </component>
      </span>
    </template>
  </nav>
</template>

<style scoped>
.dock {
  --base: 40px;
  position: fixed;
  left: 50%;
  bottom: 20px;
  z-index: 10;
  display: flex;
  /* The bar keeps its height: a magnified item grows out of the top, like a desktop dock. */
  align-items: flex-end;
  height: calc(var(--base) + 18px);
  gap: 8px;
  padding: 8px;
  border-radius: 20px;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--rule);
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.25);
  transform: translateX(-50%);
}
.dock-slot {
  flex: none;
  width: calc(var(--base) * var(--k));
  height: calc(var(--base) * var(--k));
  transition: width 0.12s ease-out, height 0.12s ease-out;
}
.dock-item {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  border-radius: 28%;
  background: var(--well);
  color: var(--dim);
  transition: color 0.2s;
}
.dock-item:hover,
.dock-item:focus-visible {
  color: var(--fg);
  text-decoration: none;
}
.dock-item svg {
  width: 50%;
  height: 50%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.dock-text {
  font-weight: 700;
  font-size: calc(15px * var(--k));
}

/* One jump when the item is clicked, like an app that starts. */
.dock-item.bounce {
  animation: bounce 0.55s var(--ease);
}
@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  35% {
    transform: translateY(-18px);
  }
  70% {
    transform: translateY(-5px);
  }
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
  bottom: calc(100% + 12px);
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
  align-self: center;
  width: 1px;
  height: 24px;
  background: var(--rule);
}
@media (max-width: 400px) {
  .dock {
    --base: 36px;
    gap: 4px;
    padding: 6px;
    height: calc(var(--base) + 14px);
  }
}
</style>

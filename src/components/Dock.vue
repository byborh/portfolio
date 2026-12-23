<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { theme, toggleTheme } from '../lib/theme.js'
import { profile, socials } from '../data/profile.js'
import { prefersReducedMotion } from '../composables/useVisible.js'

const github = socials.find((s) => s.label === 'GitHub')
const linkedin = socials.find((s) => s.label === 'LinkedIn')
if (!github || !linkedin) throw new Error('Dock: profile.js must list GitHub and LinkedIn')

// `to` is a page of the site, `href` leaves it, `action` runs here. `rule` draws the divider before the item.
// `key` is the keyboard shortcut of a page.
// `only` limits an item to one dock: the wide dock shows each contact link, the narrow dock groups them in a menu.
const menuOpen = ref(false)
const items = [
  { label: 'Home', icon: 'home', to: '/', key: '1' },
  { label: 'Work', icon: 'work', to: '/work', key: '2' },
  { label: 'Films', icon: 'film', to: '/films', key: '3' },
  { label: 'Life', icon: 'life', to: '/life', key: '4' },
  { label: 'GitHub', icon: 'github', href: github.url, rule: true, only: 'wide' },
  { label: 'LinkedIn', icon: 'in', href: linkedin.url, only: 'wide' },
  { label: 'Email', icon: 'mail', href: `mailto:${profile.email}`, only: 'wide' },
  { label: 'Contact', icon: 'mail', action: () => (menuOpen.value = !menuOpen.value), rule: true, only: 'narrow', menu: true },
  { label: 'Light or dark', icon: 'theme', action: toggleTheme, rule: true },
]
// These drawings are filled shapes. The others are lines.
const FILLED = ['github']
const contacts = items.filter((item) => item.only === 'wide')
const onlyClass = (item) => (item.only ? `only-${item.only}` : null)
const ICONS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z',
  work: 'M4 6h16v12H4zM4 10h16M8 20h8',
  film: 'M4 5h16v14H4zM10 9v6l5-3z',
  life: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  // A sun in the light theme, a moon in the dark one.
  light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  dark: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
}

// Magnification: an item grows as the pointer gets near, and its neighbours grow less.
const MAX_GROWTH = 0.7
const REACH_PX = 110
const els = ref([])
const scales = ref(items.map(() => 1))
const bouncing = ref(-1)

function magnify(e) {
  // A tap also sends a move event, and no leave event follows it: the item would stay large.
  if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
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
const iconOf = (item) => (item.icon === 'theme' ? theme.value : item.icon)
const tipOf = (item) => (item.key ? `${item.label}  ${item.key}` : item.label)
function linkProps(item) {
  if (item.to) return { to: item.to }
  if (item.action) return { type: 'button' }
  return { href: item.href, target: item.href.startsWith('mailto:') ? null : '_blank', rel: 'noopener' }
}
function onClick(item, i) {
  bounce(i)
  if (item.action) item.action()
}

// Number keys change page. A key typed in a field, or with a modifier, belongs to something else.
const router = useRouter()
function onKey(e) {
  if (e.key === 'Escape') menuOpen.value = false
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable]')) return
  const i = items.findIndex((item) => item.key === e.key)
  if (i === -1) return
  bounce(i)
  router.push(items[i].to)
}
// A press outside the menu closes it. The Contact item is excluded: its own click toggles the menu.
function onPress(e) {
  if (!e.target.closest('.dock-menu, [aria-expanded]')) menuOpen.value = false
}
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointerdown', onPress)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('pointerdown', onPress)
})
</script>

<template>
  <nav class="dock" aria-label="Main" @pointermove="magnify" @pointerleave="rest">
    <template v-for="(item, i) in items" :key="item.label">
      <span v-if="item.rule" class="dock-rule" :class="onlyClass(item)" aria-hidden="true"></span>
      <span :ref="(el) => (els[i] = el)" class="dock-slot" :class="onlyClass(item)" :style="{ '--k': scales[i] }">
        <component
          :is="item.to ? RouterLink : item.action ? 'button' : 'a'"
          v-bind="linkProps(item)"
          class="dock-item"
          :class="{ bounce: bouncing === i }"
          :aria-label="item.label"
          :aria-keyshortcuts="item.key"
          :aria-expanded="item.menu ? menuOpen : null"
          :data-tip="tipOf(item)"
          @click="onClick(item, i)"
          @animationend="bouncing = -1"
        >
          <span v-if="item.icon === 'in'" class="dock-text">in</span>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true" :class="{ filled: FILLED.includes(item.icon) }"><path :d="ICONS[iconOf(item)]" /></svg>
        </component>
      </span>
    </template>
    <div v-if="menuOpen" class="dock-menu only-narrow">
      <a v-for="item in contacts" :key="item.label" v-bind="linkProps(item)" @click="menuOpen = false">{{ item.label }}</a>
    </div>
  </nav>
</template>

<style scoped>
.dock {
  --base: 48px;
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
  border-radius: 22px;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--rule);
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.25);
  transform: translateX(-50%);
  /* The dock stays still while the page under it changes. */
  view-transition-name: dock;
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
  border: 0;
  padding: 0;
  cursor: pointer;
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
.dock-item svg.filled {
  fill: currentColor;
  stroke: none;
}
.dock-text {
  font-weight: 700;
  font-size: calc(var(--base) * 0.375 * var(--k));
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
  white-space: pre;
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
  height: 28px;
  background: var(--rule);
}
/* The blur behind the bar is redrawn on every frame of a drag: a phone drops it. */
@media (pointer: coarse) {
  .dock {
    background: var(--bg);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
.dock-menu {
  position: absolute;
  right: 0;
  bottom: calc(100% + 10px);
  display: grid;
  min-width: 160px;
  padding: 6px;
  border-radius: 14px;
  background: var(--bg);
  border: 1px solid var(--rule);
  box-shadow: 0 10px 30px -12px rgb(0 0 0 / 0.25);
}
.dock-menu a {
  /* 44 px is the touch target size of the Apple guidelines. */
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 9px;
  color: var(--fg);
}
.dock-menu a:hover,
.dock-menu a:focus-visible {
  background: var(--well);
  text-decoration: none;
}
.only-narrow {
  display: none;
}
/* Eight items of 48 px do not fit a phone: the narrow dock has six items of 44 px. */
@media (max-width: 520px) {
  .dock {
    --base: 44px;
    gap: 6px;
    padding: 6px;
    height: calc(var(--base) + 14px);
  }
  .only-wide {
    display: none;
  }
  .dock-slot.only-narrow {
    display: block;
  }
  .dock-rule.only-narrow {
    display: block;
  }
  .dock-menu.only-narrow {
    display: grid;
  }
}
@media (max-width: 340px) {
  .dock {
    --base: 40px;
  }
}
</style>

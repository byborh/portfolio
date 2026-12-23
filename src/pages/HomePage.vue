<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import ChessBoard from '../components/chess/ChessBoard.vue'
import { replay } from '../lib/chess.js'
import { profile } from '../data/profile.js'
import { prefersReducedMotion } from '../composables/useVisible.js'
import { about, work, camera, stills, offHours } from '../data/site.js'

// Each tile lies on the plane and leads to one part of the site. x, y, w are in plane pixels.
const tiles = [
  { to: '/work', label: 'Work', src: work[0].media.src, ratio: '16 / 10', x: 470, y: 60, w: 330 },
  { to: '/films', label: 'Films', src: camera.films[0].poster, ratio: '16 / 9', x: 30, y: 190, w: 300 },
  { to: '/life', label: 'Photos', src: stills[0].src, ratio: '3 / 4', x: 980, y: 230, w: 190 },
  { to: '/work', label: 'Projects', src: work[4].media.src, ratio: '16 / 10', x: 700, y: 840, w: 320 },
]

// The board shows 1. h4, the first move of the lesson.
const first = offHours.chess.lines[0].moves[0]
const position = replay([first])[1]

const [firstName] = profile.name.split(' ')
const rows = [firstName.slice(0, 3).toUpperCase(), firstName.slice(3).toUpperCase()]

const size = ref('')
// CSS cannot divide a length by a length, so the fit of the plane is computed here.
const scale = ref(1)
function measure() {
  size.value = `${window.innerWidth}x${window.innerHeight}`
  scale.value = Math.min(1, window.innerWidth / 1000, window.innerHeight / 760)
}
// The plane turns a few degrees toward the pointer.
const TILT_X_DEG = 5
const TILT_Z_DEG = 8
const tilt = ref({ x: 0, z: 0 })
function lean(e) {
  if (prefersReducedMotion()) return
  tilt.value = {
    x: (0.5 - e.clientY / window.innerHeight) * TILT_X_DEG,
    z: (e.clientX / window.innerWidth - 0.5) * TILT_Z_DEG,
  }
}
function level() {
  tilt.value = { x: 0, z: 0 }
}

onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
})
onBeforeUnmount(() => window.removeEventListener('resize', measure))
</script>

<template>
  <main class="stage" @mousemove="lean" @mouseleave="level">
    <h1 class="sr">{{ about.intro }}</h1>

    <div class="plane" :style="{ '--s': scale, '--tx': `${tilt.x}deg`, '--tz': `${tilt.z}deg` }">
      <p class="name" aria-hidden="true">
        <span v-for="(r, i) in rows" :key="r" class="name-row" :class="`r${i}`">{{ r }}</span>
      </p>

      <RouterLink
        v-for="t in tiles"
        :key="t.label"
        :to="t.to"
        class="tile"
        :style="{ left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px` }"
      >
        <img :src="t.src" alt="" :style="{ aspectRatio: t.ratio }" />
        <span class="tile-label">{{ t.label }}</span>
      </RouterLink>

      <RouterLink to="/chess" class="tile" style="left: 170px; top: 800px; width: 230px">
        <ChessBoard :pieces="position" :move="first" label="Chess board after 1. h4" />
        <span class="tile-label">Chess</span>
      </RouterLink>
    </div>

    <p class="corner left">{{ size }}</p>
    <p class="corner right">{{ profile.role }}, {{ profile.location }}</p>
  </main>
</template>

<style scoped>
.stage {
  position: relative;
  height: 100svh;
  overflow: hidden;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* The plane is 1200 px wide and lies flat: rotateZ turns it, rotateX tips it away. No perspective,
   so the lines stay parallel. --s (set in the script) fits it to the screen. */
.plane {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 1200px;
  height: 1200px;
  transform: translate(-50%, -50%) scale(var(--s)) rotateX(calc(55deg + var(--tx))) rotateZ(calc(30deg + var(--tz)));
  transform-style: preserve-3d;
  transition: transform 0.5s var(--ease);
}
/* The grid fades at the edges. It sits on its own layer so the fade does not touch the tiles. */
.plane::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--rule) 1px, transparent 1px) 0 0 / 60px 60px,
    linear-gradient(90deg, var(--rule) 1px, transparent 1px) 0 0 / 60px 60px;
  -webkit-mask-image: radial-gradient(closest-side, #000 55%, transparent);
  mask-image: radial-gradient(closest-side, #000 55%, transparent);
}

.name {
  position: absolute;
  left: 330px;
  top: 400px;
  font-family: 'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-weight: 900;
  font-size: 170px;
  line-height: 0.9;
  letter-spacing: -0.04em;
}
.name-row {
  display: block;
}
.name-row.r1 {
  margin-left: 70px;
}

.tile {
  position: absolute;
  display: block;
  background: var(--well);
  box-shadow: -18px 22px 30px -10px rgb(0 0 0 / 0.28);
  transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
}
.tile:hover,
.tile:focus-visible {
  text-decoration: none;
  transform: translateZ(26px);
  box-shadow: -34px 40px 44px -12px rgb(0 0 0 / 0.26);
}
.tile img {
  width: 100%;
  object-fit: cover;
}
.tile-label {
  position: absolute;
  left: 0;
  top: calc(100% + 8px);
  font-family: var(--mono);
  font-size: 15px;
  color: var(--dim);
}

.corner {
  position: absolute;
  bottom: 30px;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--dim);
}
.corner.left {
  left: 32px;
}
.corner.right {
  right: 32px;
}
/* The dock takes the bottom of a narrow screen. */
@media (max-width: 860px) {
  .corner {
    bottom: auto;
    top: 20px;
  }
  .corner.left {
    left: 20px;
  }
  .corner.right {
    right: 20px;
  }
}
</style>

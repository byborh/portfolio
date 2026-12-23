<script setup>
import { ref, computed, onMounted, onBeforeUnmount, defineAsyncComponent } from 'vue'
import { RouterLink } from 'vue-router'
import ChessBoard from '../components/chess/ChessBoard.vue'
import NameMark from '../components/home/NameMark.vue'
import { replay } from '../lib/chess.js'
import { profile } from '../data/profile.js'
import { prefersReducedMotion } from '../composables/useVisible.js'
import { about, work, camera, stills, offHours, travel } from '../data/site.js'

// The map data (about 70 KB gzipped) loads in its own chunk, after the first paint.
const TravelMap = defineAsyncComponent(() => import('../components/travel/TravelMap.vue'))

// ---- The plane ----
// Everything lies on a plane of 2400 x 2000 px. The name sits in the middle. x, y, w are plane pixels.
const PLANE = { w: 2400, h: 2000 }
const [studio, gen, slicer, microSud, akjol] = work
const [berlin, morocco, vlog, short] = camera.films
// A tile shows the small black and white copy made by scripts/build-tiles.sh, not the full file.
const thumb = (src) => `/media/tiles/${src.split('/').pop().replace(/\.\w+$/, '.webp')}`
// A phone gets a lighter plane: see the `pointer: coarse` rules in the style block too.
const phone = window.matchMedia('(pointer: coarse)').matches
const project = (p, x, y, w) => ({ key: p.title, to: '/work', label: p.title, kind: 'img', src: thumb(p.media.src), ratio: p.media.ratio, x, y, w })
const film = (f, x, y, w) => ({ key: f.id, to: '/films', label: f.title, kind: 'film', src: thumb(f.poster), ratio: f.format === 'tall' ? '9 / 16' : '16 / 9', film: f, x, y, w })
const photo = (s, x, y) => ({ key: s.src, to: { path: '/life', hash: '#photos' }, label: s.place, kind: 'img', src: thumb(s.src), ratio: s.ratio, x, y, w: s.ratio === '4 / 3' ? 240 : 170 })
const allTiles = [
  project(studio, 1000, 480, 330),
  film(berlin, 560, 560, 300),
  photo(stills[0], 1500, 560),
  { key: 'chess', to: '/chess', label: 'Chess', kind: 'chess', x: 520, y: 1000, w: 230 },
  project(akjol, 1250, 1290, 320),
  { key: 'map', to: { path: '/life', hash: '#travel' }, label: `${travel.visited.length} countries`, kind: 'map', ratio: '721 / 380', x: 1700, y: 950, w: 360 },
  project(gen, 1420, 180, 300),
  project(slicer, 1800, 420, 300),
  project(microSud, 820, 1340, 300),
  film(morocco, 180, 800, 300),
  film(vlog, 640, 200, 300),
  film(short, 260, 1150, 150),
  photo(stills[1], 1010, 130),
  photo(stills[2], 290, 440),
  photo(stills[3], 2120, 700),
  photo(stills[4], 1700, 1330),
  photo(stills[5], 1960, 1300),
  photo(stills[6], 480, 1420),
  photo(stills[7], 1180, 1580),
]
// The map is 89 shapes and a 70 KB chunk: too much for a phone to move with the plane.
const tiles = phone ? allTiles.filter((t) => t.kind !== 'map') : allTiles
// Letter thickness: many thin layers on a computer, a few thick ones on a phone.
const relief = phone ? { layers: 5, gap: 6 } : { layers: 16, gap: 2 }

const [firstName] = profile.name.split(' ')
const rows = [firstName.slice(0, 3).toUpperCase(), firstName.slice(3).toUpperCase()]

// ---- Fit, pan and tilt ----
// A phone keeps the plane large and lets the finger move it.
const MIN_SCALE = 0.55
const size = ref('')
const scale = ref(1)
function measure() {
  size.value = `${window.innerWidth}x${window.innerHeight}`
  scale.value = Math.max(MIN_SCALE, Math.min(1, window.innerWidth / 1250, window.innerHeight / 760))
}

// A finger shakes more than a mouse: a tap must not count as a drag.
const DRAG_START_PX = { mouse: 6, touch: 14, pen: 8 }
const pan = ref({ x: 0, y: 0 })
const dragging = ref(false)
let press = null
function clampPan(x, y) {
  const maxX = PLANE.w * scale.value * 0.4
  const maxY = PLANE.h * scale.value * 0.28
  return { x: Math.min(maxX, Math.max(-maxX, x)), y: Math.min(maxY, Math.max(-maxY, y)) }
}
function onDown(e) {
  if (e.button !== 0) return
  press = { x: e.clientX, y: e.clientY, panX: pan.value.x, panY: pan.value.y }
}
function onMove(e) {
  if (!press) return lean(e)
  const dx = e.clientX - press.x
  const dy = e.clientY - press.y
  if (!dragging.value && Math.hypot(dx, dy) < DRAG_START_PX[e.pointerType]) return
  if (!dragging.value) {
    dragging.value = true
    // From here the stage owns the pointer: the drag goes on outside the window.
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  // One style write per frame, however many move events the frame receives.
  nextPan = clampPan(press.panX + dx, press.panY + dy)
  if (!panFrame) panFrame = requestAnimationFrame(applyPan)
}
let nextPan = null
let panFrame = 0
function applyPan() {
  panFrame = 0
  pan.value = nextPan
}
function onUp() {
  press = null
  // The click that ends a drag comes after pointerup: keep the flag until the next task.
  setTimeout(() => (dragging.value = false))
}
function onTile(e) {
  if (dragging.value) return e.preventDefault()
  // The clicked tile grows into the next page (see the view transition in the router).
  // A phone keeps the plain fade: the morph of a tilted tile costs it too much.
  if (!phone) e.currentTarget.style.viewTransitionName = 'page'
}

// The plane turns a few degrees toward the pointer.
const TILT_X_DEG = 5
const TILT_Z_DEG = 8
const tilt = ref({ x: 0, z: 0 })
function lean(e) {
  if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
  tilt.value = {
    x: (0.5 - e.clientY / window.innerHeight) * TILT_X_DEG,
    z: (e.clientX / window.innerWidth - 0.5) * TILT_Z_DEG,
  }
}
function level() {
  tilt.value = { x: 0, z: 0 }
}
const planeStyle = computed(() => ({
  '--s': scale.value,
  '--px': `${pan.value.x}px`,
  '--py': `${pan.value.y}px`,
  '--tx': `${tilt.value.x}deg`,
  '--tz': `${tilt.value.z}deg`,
}))

// ---- Live tiles ----
// The board plays the first line of the lesson in a loop.
const CHESS_STEP_MS = 1500
const line = offHours.chess.lines[0].moves
const positions = replay(line)
const ply = ref(1)

// A film tile plays a muted preview after the pointer rests on it. Mouse only: a finger has no hover.
const PREVIEW_DELAY_MS = 500
const preview = ref('')
let previewTimer = 0
function onEnter(tile, e) {
  if (tile.kind !== 'film' || e.pointerType !== 'mouse') return
  previewTimer = setTimeout(() => (preview.value = tile.key), PREVIEW_DELAY_MS)
}
function onLeave() {
  clearTimeout(previewTimer)
  preview.value = ''
}
const previewSrc = (id) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1&rel=0`

const mapActive = ref('')

// ---- Clock ----
const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: profile.timeZone })
const time = ref(clock.format(new Date()))

let chessTimer = 0
let clockTimer = 0
onMounted(() => {
  measure()
  window.addEventListener('resize', measure)
  clockTimer = setInterval(() => (time.value = clock.format(new Date())), 10_000)
  if (!prefersReducedMotion()) chessTimer = setInterval(() => (ply.value = (ply.value % line.length) + 1), CHESS_STEP_MS)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  clearInterval(clockTimer)
  clearInterval(chessTimer)
  clearTimeout(previewTimer)
  cancelAnimationFrame(panFrame)
})
</script>

<template>
  <main
    class="stage"
    :class="{ dragging }"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @pointerleave="level"
  >
    <h1 class="sr">{{ about.intro }}</h1>

    <div class="plane" :style="planeStyle">
      <div class="grid"></div>
      <NameMark class="name" :rows="rows" :layers="relief.layers" :gap="relief.gap" />

      <RouterLink
        v-for="(t, i) in tiles"
        :key="t.key"
        :to="t.to"
        class="tile"
        draggable="false"
        :style="{ left: `${t.x}px`, top: `${t.y}px`, width: `${t.w}px`, '--i': i }"
        @click="onTile"
        @pointerenter="onEnter(t, $event)"
        @pointerleave="onLeave"
      >
        <span class="tile-face" :style="{ aspectRatio: t.ratio }">
          <ChessBoard v-if="t.kind === 'chess'" :pieces="positions[ply]" :move="line[ply - 1]" label="A chess board that plays the Kádas Opening" />
          <TravelMap v-else-if="t.kind === 'map'" :visited="travel.visited" :markers="travel.markers" :active="mapActive" @hover="mapActive = $event" />
          <img v-else :src="t.src" alt="" draggable="false" decoding="async" />
          <iframe v-if="preview === t.key" :src="previewSrc(t.film.id)" :title="`Preview of ${t.label}`" tabindex="-1" allow="autoplay"></iframe>
        </span>
        <span class="tile-label">{{ t.label }}</span>
      </RouterLink>
    </div>

    <p class="corner top left">{{ profile.location }} {{ time }}</p>
    <p class="corner top right">Drag to explore</p>
    <p class="corner bottom left">{{ size }}</p>
    <p class="corner bottom right">{{ profile.name }}, {{ profile.role }}</p>
  </main>
</template>

<style scoped>
.stage {
  position: relative;
  height: 100svh;
  overflow: hidden;
  cursor: grab;
  /* The finger moves the plane, not the page. */
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.stage.dragging {
  cursor: grabbing;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

/* The plane lies flat: rotateZ turns it, rotateX tips it away. No perspective, so the lines stay
   parallel. The script sets the fit (--s), the pan (--px, --py) and the tilt (--tx, --tz). */
.plane {
  position: absolute;
  left: 50%;
  top: 46%;
  width: 2400px;
  height: 2000px;
  transform: translate(calc(-50% + var(--px)), calc(-50% + var(--py))) scale(var(--s))
    rotateX(calc(55deg + var(--tx))) rotateZ(calc(30deg + var(--tz)));
  transform-style: preserve-3d;
  transition: transform 0.5s var(--ease);
  will-change: transform;
}
/* The plane follows the hand at once while it is dragged. */
.dragging .plane {
  transition: none;
}
/* The grid fades at the edges. It has its own layer so the fade does not touch the tiles. */
.grid {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(var(--rule) 1px, transparent 1px) 0 0 / 60px 60px,
    linear-gradient(90deg, var(--rule) 1px, transparent 1px) 0 0 / 60px 60px;
  -webkit-mask-image: radial-gradient(closest-side, #000 60%, transparent);
  mask-image: radial-gradient(closest-side, #000 60%, transparent);
}

.name {
  position: absolute;
  left: 850px;
  top: 830px;
}

.tile {
  position: absolute;
  display: block;
  transform-style: preserve-3d;
  transition: transform 0.35s var(--ease);
  /* Each tile lands in turn. `translate` carries the entry so `transform` stays free for the hover. */
  animation: land 0.8s var(--ease) backwards;
  animation-delay: calc(0.15s + var(--i) * 0.05s);
}
.tile:hover,
.tile:focus-visible {
  text-decoration: none;
  transform: translateZ(26px);
}
.tile-face {
  position: relative;
  display: block;
  background: var(--well);
  box-shadow: -18px 22px 30px -10px var(--shade);
  transition: box-shadow 0.35s var(--ease);
}
.tile:hover .tile-face,
.tile:focus-visible .tile-face {
  box-shadow: -34px 40px 44px -12px var(--shade);
}
.tile-face img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* The file is already black and white: a filter would cost one more layer per tile. */
  filter: none;
}
.tile-face iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  filter: grayscale(1);
  pointer-events: none;
}
.tile-label {
  position: absolute;
  left: 0;
  top: calc(100% + 8px);
  font-family: var(--mono);
  font-size: 15px;
  color: var(--dim);
  white-space: nowrap;
}

.corner {
  position: absolute;
  font-family: var(--mono);
  font-size: 12px;
  color: var(--dim);
  /* A tile can pass under a corner text: the page colour keeps it readable. */
  background: var(--bg);
  padding: 1px 6px;
  pointer-events: none;
}
.corner.top {
  top: 28px;
}
.corner.bottom {
  bottom: 30px;
}
.corner.left {
  left: 32px;
}
.corner.right {
  right: 32px;
}
/* A phone moves the plane with less graphics power: no blurred shadow, no fade on the grid. */
@media (pointer: coarse) {
  .tile-face,
  .tile:hover .tile-face {
    box-shadow: none;
    outline: 1px solid var(--rule);
  }
  .grid {
    inset: 300px;
    -webkit-mask-image: none;
    mask-image: none;
  }
}
/* The dock takes the bottom of a narrow screen. */
@media (max-width: 860px) {
  .corner.bottom.left {
    display: none;
  }
  .corner.bottom.right {
    bottom: 92px;
    left: 18px;
    text-align: center;
  }
  .corner.top {
    top: 18px;
  }
  .corner.left {
    left: 18px;
  }
  .corner.right {
    right: 18px;
  }
}
</style>

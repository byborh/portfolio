<script setup>
import { ref, defineAsyncComponent } from 'vue'
import { RouterLink } from 'vue-router'
import { aboutMe, path, travel, offHours, stills } from '../data/site.js'

// The map data (about 70 KB gzipped) loads in its own chunk.
const TravelMap = defineAsyncComponent(() => import('../components/travel/TravelMap.vue'))

const active = ref('')
const mapOpen = ref(false)
const steps = [...path.life].reverse()
const { chess, triathlon } = offHours

// Photo viewer: a native dialog, so Escape and the focus trap come from the browser.
const viewer = ref(null)
const shown = ref(0)
function openPhoto(i) {
  shown.value = i
  viewer.value.showModal()
}
function step(n) {
  shown.value = (shown.value + n + stills.length) % stills.length
}
function onViewerKey(e) {
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
</script>

<template>
  <main class="col page">
    <section>
      <h1>Life</h1>
      <p v-for="l in aboutMe.lines" :key="l" class="muted">{{ l }}</p>
    </section>

    <section id="travel" class="part">
      <h2 class="label">Travel</h2>
      <details @toggle="mapOpen = $event.target.open">
        <summary class="row">
          <span class="row-title">{{ travel.visited.length }} countries</span>
          <span class="row-end">Map</span>
        </summary>
        <div class="detail">
          <TravelMap v-if="mapOpen" :visited="travel.visited" :markers="travel.markers" :active="active" @hover="active = $event" />
        </div>
      </details>
      <p class="row muted">{{ travel.visited.map((c) => c.name).join(', ') }}</p>
    </section>

    <section id="sport" class="part">
      <h2 class="label">Triathlon, one hour each</h2>
      <ul class="rows">
        <li v-for="t in triathlon" :key="t.sport" class="row">
          <span>{{ t.sport }}</span>
          <span class="row-end">{{ t.km }} km</span>
        </li>
      </ul>
    </section>

    <section id="chess" class="part">
      <h2 class="label">Chess</h2>
      <RouterLink to="/chess" class="row">
        <span>{{ chess.opening }} <span class="muted">A lesson in {{ chess.lines.length }} lines</span></span>
        <span class="row-end">{{ chess.elo }} Elo</span>
      </RouterLink>
    </section>

    <section id="photos" class="part">
      <h2 class="label">Photos</h2>
      <ul class="photos">
        <li v-for="(s, i) in stills" :key="s.src">
          <button type="button" class="photo" :aria-label="`Open the photo: ${s.place}`" @click="openPhoto(i)">
            <img :src="s.src" :alt="s.alt" loading="lazy" decoding="async" />
          </button>
          <span class="muted">{{ s.place }}</span>
        </li>
      </ul>

      <!-- A click on the backdrop lands on the dialog itself: it closes the viewer. -->
      <dialog ref="viewer" class="viewer" aria-label="Photo viewer" @keydown="onViewerKey" @click.self="viewer.close()">
        <img :src="stills[shown].src" :alt="stills[shown].alt" />
        <p class="viewer-bar">
          <button type="button" @click="step(-1)">Previous</button>
          <span>{{ stills[shown].place }}, {{ shown + 1 }} / {{ stills.length }}</span>
          <button type="button" @click="step(1)">Next</button>
          <button type="button" @click="viewer.close()">Close</button>
        </p>
      </dialog>
    </section>

    <section id="life" class="part">
      <h2 class="label">Off the clock</h2>
      <ul class="rows">
        <li v-for="s in steps" :key="s.year + s.what" class="row">
          <span>{{ s.what }} <span class="muted">{{ s.where }}</span></span>
          <span class="row-end">{{ s.year }}</span>
        </li>
      </ul>
    </section>
  </main>
</template>

<style scoped>
.photos {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px 10px;
  padding-top: 10px;
  border-top: 1px solid var(--rule);
}
.photo {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  cursor: zoom-in;
}
.viewer {
  margin: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: #ededed;
  max-width: 94vw;
}
.viewer::backdrop {
  background: rgb(0 0 0 / 0.92);
}
.viewer img {
  max-width: 94vw;
  max-height: 82vh;
  margin-inline: auto;
}
.viewer-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 20px;
  padding-block: 14px;
  font-family: var(--mono);
  font-size: 13px;
}
.viewer-bar button {
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.photos img {
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
}
.photos span {
  display: block;
  font-size: 13px;
  margin-top: 6px;
}
@media (max-width: 560px) {
  .photos {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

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
        <li v-for="s in stills" :key="s.src">
          <img :src="s.src" :alt="s.alt" loading="lazy" decoding="async" />
          <span class="muted">{{ s.place }}</span>
        </li>
      </ul>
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

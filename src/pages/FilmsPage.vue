<script setup>
import YouTubeFilm from '../components/camera/YouTubeFilm.vue'
import { camera } from '../data/site.js'
</script>

<template>
  <main class="col page">
    <section>
      <h1>Films</h1>
      <p class="muted">I film what I see. The player loads only when you start a film.</p>
    </section>

    <section class="part">
      <h2 class="label">{{ camera.films.length }} films</h2>
      <details v-for="f in camera.films" :key="f.id">
        <summary class="row">
          <span><span class="row-title">{{ f.title }}</span> <span class="muted">{{ f.line }}</span></span>
          <span class="row-end">{{ f.year }}</span>
        </summary>
        <div class="detail" :class="f.format">
          <YouTubeFilm :film="f" />
        </div>
      </details>
      <p class="row"><a :href="camera.channel" target="_blank" rel="noopener">youtube.com/@kazakh_rh</a><span class="row-end">Channel</span></p>
    </section>
  </main>
</template>

<style scoped>
.detail {
  padding-top: 8px;
}
/* A 9:16 film at full column width is taller than the screen. */
.detail.tall {
  max-width: 280px;
}
</style>

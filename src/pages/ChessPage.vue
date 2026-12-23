<script setup>
import { RouterLink } from 'vue-router'
import ChessLesson from '../components/chess/ChessLesson.vue'
import { offHours } from '../data/site.js'

const { chess } = offHours
</script>

<template>
  <main class="col page">
    <section>
      <h1>{{ chess.opening }}</h1>
      <p class="muted">
        1. h4 is one of the rarest first moves in chess. {{ chess.lines.length }} lines from published theory, every move
        explained. Press play, or use the arrow keys.
      </p>
      <p class="muted">{{ chess.elo }} Elo. <RouterLink to="/life" class="back">Back to Life</RouterLink></p>
    </section>
    <section class="part">
      <ChessLesson :lines="chess.lines" />
    </section>
  </main>
</template>

<style scoped>
.back {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>

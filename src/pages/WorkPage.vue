<script setup>
import { ref } from 'vue'
import Media from '../components/Media.vue'
import { about, work, more, path, skills } from '../data/site.js'

const projects = [...work, ...more]
// The data runs oldest first. A reader looks for the current job first.
const steps = [...path.pro].reverse()
const host = (url) => new URL(url).host.replace('www.', '')

// A closed project shows its screenshot next to the mouse pointer.
const peek = ref(null)
function onPeek(p, e) {
  if (e.pointerType !== 'mouse' || !p.media || e.currentTarget.parentElement.open) return (peek.value = null)
  peek.value = { media: p.media, x: e.clientX, y: e.clientY }
}
</script>

<template>
  <main class="col page">
    <section>
      <h1>{{ about.intro }}</h1>
      <p v-for="l in about.lines" :key="l" class="muted">{{ l }}</p>
      <p class="muted">{{ about.open }}</p>
    </section>

    <section id="work" class="part">
      <h2 class="label">Work</h2>
      <details v-for="p in projects" :key="p.title">
        <summary class="row" @pointermove="onPeek(p, $event)" @pointerleave="peek = null" @click="peek = null">
          <span><span class="row-title">{{ p.title }}</span> <span class="muted">{{ p.role }}</span></span>
          <span class="row-end">{{ p.year }}</span>
        </summary>
        <div class="detail">
          <p v-for="d in p.did" :key="d">{{ d }}</p>
          <p class="muted">{{ p.stack.join(', ') }}</p>
          <p><a :href="p.url" target="_blank" rel="noopener" class="visit">{{ host(p.url) }}</a></p>
          <div v-if="p.media" class="shot" :style="{ aspectRatio: p.media.ratio }"><Media :media="p.media" /></div>
        </div>
      </details>
    </section>

    <section id="path" class="part">
      <h2 class="label">Path</h2>
      <ul class="rows">
        <li v-for="s in steps" :key="s.year + s.what" class="row">
          <span>{{ s.what }} <span class="muted">{{ s.where }}</span></span>
          <span class="row-end">{{ s.year }}</span>
        </li>
      </ul>
    </section>

    <section id="stack" class="part">
      <h2 class="label">Stack</h2>
      <dl>
        <div v-for="s in skills" :key="s.area" class="row skill">
          <dt class="muted">{{ s.area }}</dt>
          <dd>{{ s.items.join(', ') }}</dd>
        </div>
      </dl>
    </section>
    <img
      v-if="peek"
      class="peek"
      :src="peek.media.src"
      alt=""
      :style="{ left: `${peek.x + 24}px`, top: `${peek.y + 20}px`, aspectRatio: peek.media.ratio }"
    />
  </main>
</template>

<style scoped>
.visit {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.shot {
  margin-top: 18px;
  border: 1px solid var(--rule);
}
.peek {
  position: fixed;
  z-index: 5;
  width: 300px;
  object-fit: cover;
  border: 1px solid var(--rule);
  box-shadow: 0 18px 40px -18px var(--shade);
  pointer-events: none;
}
.skill {
  justify-content: flex-start;
}
.skill dt {
  flex: none;
  width: 110px;
}
</style>

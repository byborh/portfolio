<script setup>
defineProps({
  // Rows of capital letters, for example ['BEI', 'BARYS'].
  rows: { type: Array, required: true },
  // The drawing is stacked this many times, `gap` px apart: the lower copies make the thickness.
  layers: { type: Number, required: true },
  gap: { type: Number, required: true },
})

// Hand-drawn capitals on a 140-unit height: a solid shape, then thin slits cut in the page colour.
const LETTERS = {
  B: { w: 90, shape: 'M0 0H55A35 35 0 0 1 55 70A35 35 0 0 1 55 140H0Z', slits: ['M30 36H56', 'M30 104H56'] },
  E: { w: 84, shape: 'M0 0H84V140H0Z', slits: ['M34 47H90', 'M34 93H90'] },
  I: { w: 38, shape: 'M0 0H38V140H0Z', slits: [] },
  A: { w: 100, shape: 'M0 140V50A50 50 0 0 1 100 50V140Z', slits: ['M50 146V98', 'M38 56H62'] },
  R: { w: 100, shape: 'M0 0H58A40 40 0 0 1 72 78L100 140H0Z', slits: ['M30 40H58', 'M48 146L60 104'] },
  Y: { w: 100, shape: 'M0 0H100L68 86V140H32V86Z', slits: ['M50 -6V46'] },
  S: {
    w: 92,
    shape: 'M30 0H62A30 30 0 0 1 92 30V110A30 30 0 0 1 62 140H30A30 30 0 0 1 0 110V30A30 30 0 0 1 30 0Z',
    slits: ['M36 47H98', 'M-6 93H56'],
  },
}
function letter(ch) {
  const l = LETTERS[ch]
  if (!l) throw new Error(`NameMark: no drawing for the letter "${ch}"`)
  return l
}
</script>

<template>
  <div class="mark" aria-hidden="true">
    <div
      v-for="n in layers"
      :key="n"
      class="layer"
      :class="{ top: n === layers }"
      :style="{ transform: `translateZ(${(n - 1) * gap}px)` }"
    >
      <div v-for="(row, r) in rows" :key="row" class="line" :class="`r${r}`">
        <svg v-for="(ch, i) in row" :key="i" :viewBox="`0 0 ${letter(ch).w} 140`" :style="{ width: `${(letter(ch).w * 170) / 140}px` }">
          <path :d="letter(ch).shape" class="shape" />
          <path v-for="s in letter(ch).slits" :key="s" :d="s" class="slit" />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mark {
  position: relative;
  transform-style: preserve-3d;
}
.layer {
  color: var(--side);
  /* The entry runs on each layer: an animation on the parent would flatten the stack. */
  animation: land 0.9s var(--ease) backwards;
}
.layer:not(:first-child) {
  position: absolute;
  inset: 0;
}
.layer.top {
  color: var(--fg);
}
.line {
  display: flex;
  gap: 14px;
  margin-bottom: 36px;
}
.line.r1 {
  margin-left: 70px;
}
svg {
  display: block;
  height: 170px;
  overflow: hidden;
}
.shape {
  fill: currentColor;
}
.slit {
  fill: none;
  stroke: var(--bg);
  stroke-width: 9;
  stroke-linecap: round;
}
</style>

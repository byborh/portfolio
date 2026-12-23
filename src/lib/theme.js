import { ref } from 'vue'

const KEY = 'theme'
const COLORS = { light: '#fbfbfb', dark: '#0e0e0e' }

export const theme = ref('light')

function apply(name) {
  theme.value = name
  document.documentElement.dataset.theme = name
  document.querySelector('meta[name="theme-color"]').setAttribute('content', COLORS[name])
}

// Light is the design. Dark shows only after the visitor picked it.
export function startTheme() {
  apply(localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light')
}

export function toggleTheme() {
  const next = theme.value === 'dark' ? 'light' : 'dark'
  localStorage.setItem(KEY, next)
  apply(next)
}

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import { startTheme } from './lib/theme.js'

startTheme()

createApp(App).use(router).mount('#app')

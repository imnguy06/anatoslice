import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import './components/pathology/pathology.css'
import './components/atlas.css'
import { change, useStudy } from './stores/study'
import { configureRenderer } from './lib/cornerstone/load'
import { software } from './lib/fast'
import { loadStored } from './lib/learning'
import { beginOffline } from './lib/offline'

const preference = loadStored<string>('renderer', 'auto')
const lite = preference === 'cpu' || (preference === 'auto' && software())
change({ low: lite, left: innerWidth > 1150, right: innerWidth > 960 })
configureRenderer(lite)
useStudy.subscribe((current, previous) => {
  if (current.low !== previous.low) configureRenderer(current.low)
})
createRoot(document.getElementById('root')!).render(<App />)
window.addEventListener('load', () => void beginOffline(), { once: true })

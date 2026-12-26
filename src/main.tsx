import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { change } from './stores/study'
import { software } from './lib/fast'
import { loadStored } from './lib/learning'
import { beginOffline } from './lib/offline'
import { connectReviewLinks } from './stores/faculty'

const preference = loadStored<string>('renderer', 'auto')
const lite = preference === 'cpu' || (preference === 'auto' && software())
change({ low: lite, left: innerWidth > 1150, right: innerWidth > 960 })
const disconnect = connectReviewLinks()
if (import.meta.hot) import.meta.hot.dispose(disconnect)
createRoot(document.getElementById('root')!).render(<App />)
window.addEventListener('load', () => void beginOffline(), { once: true })

import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './site.css'
import App from './App.jsx'

const root = document.getElementById('root')
// the production page arrives already written; the dev page starts empty
if (root.firstElementChild) hydrateRoot(root, <App />)
else createRoot(root).render(<App />)

import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { SITE, projects, contact, certifications } from './content.js'

export const html = () => renderToString(<App />)

export const jsonld = () => JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': SITE + '#site', url: SITE, name: 'Kenneth Rakentine', inLanguage: 'en', publisher: { '@id': SITE + '#me' } },
    { '@type': 'ProfilePage', '@id': SITE + '#page', url: SITE, name: 'Kenneth Rakentine, portfolio', isPartOf: { '@id': SITE + '#site' }, mainEntity: { '@id': SITE + '#me' } },
    {
      '@type': 'Person', '@id': SITE + '#me', name: 'Kenneth Rakentine', alternateName: 'Kenny Rakentine', url: SITE, image: SITE + 'og.jpg',
      jobTitle: 'Major Incident Manager', email: 'mailto:' + contact.email,
      address: { '@type': 'PostalAddress', addressLocality: 'Pittsburgh', addressRegion: 'PA', addressCountry: 'US' },
      knowsAbout: ['Major incident management', 'Cybersecurity', 'Embedded firmware', 'Digital signal processing', 'Audio synthesis', 'JavaScript', 'React'],
      hasCredential: certifications.map((name) => ({ '@type': 'EducationalOccupationalCredential', name })),
      sameAs: [contact.linkedin, contact.github, contact.credly],
    },
    {
      '@type': 'ItemList', name: 'Projects', numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: { '@type': 'CreativeWork', '@id': SITE + '#' + p.id, name: p.title, description: p.body, genre: p.kind, url: p.links[0]?.[1] ?? SITE + '#' + p.id, creator: { '@id': SITE + '#me' } },
      })),
    },
  ],
}).replace(/</g, '\\u003c')

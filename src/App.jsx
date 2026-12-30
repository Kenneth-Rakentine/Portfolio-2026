import React, { useEffect, useRef, useState } from 'react'
import { chapters, work, projects, certifications, contact } from './content.js'
import { startStage } from './engine/stage.js'
import Contact from './Contact.jsx'

const resume = `${import.meta.env.BASE_URL}files/Kenneth%20Rakentine%20Resume.pdf`
const paint = (c) => ({ '--c-ink': c.ink, '--c-accent': c.accent, '--c-ground': c.ground })
const out = { target: '_blank', rel: 'noopener' }

function Chapter({ item, level: H = 'h3' }) {
  // the longest line decides how large the title can be set
  const lines = item.title.length > 14 ? split(item.title) : [item.title]
  const longest = Math.max(...lines.map((l) => l.length))
  return (
    <article className="chapter" id={item.id} style={{ ...paint(item), '--len': longest }}>
      <div className="words">
        <H className="title" data-stretch>{lines.map((l, i) => <span key={l}>{l}{i < lines.length - 1 ? ' ' : ''}</span>)}</H>
        <p className="kind">{item.kind}</p>
        <p className="body">{item.body}</p>
        {item.note && <p className="body">{item.note}</p>}
        {item.links?.length > 0 && (
          <ul className="links">
            {item.links.map(([label, href], i) => <li key={href}><a className={i ? 'quiet' : 'main'} href={href} {...out} aria-label={`${label}: ${item.title}`}>{label}</a></li>)}
          </ul>
        )}
      </div>
    </article>
  )
}

function split(title) {
  const w = title.split(' '); let best = [title], size = 99
  for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')], n = Math.max(l[0].length, l[1].length); if (n < size) { size = n; best = l } }
  return best
}

export default function App() {
  const canvas = useRef(null), [at, setAt] = useState(0)
  useEffect(() => startStage(canvas.current, chapters, setAt), [])

  return (
    <>
      <canvas ref={canvas} className="stage" aria-hidden="true" />
      <a className="skip" href="#work">Skip to projects</a>
      <header className={at ? 'bar past' : 'bar'}>
        <a href="#top" className="name">Kenneth Rakentine</a>
        <nav aria-label="Main">
          <a href="#work">Work</a><a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="top" style={paint(chapters[0])}>
          <div>
            <h1 data-stretch><span>Kenneth </span><span>Rakentine</span></h1>
            <p>I manage major incidents for a living. I also build firmware, instruments and software.</p>
          </div>
        </section>

        <section id="work" aria-labelledby="work-h">
          <header className="opener" style={paint(work[0])}>
            <h2 id="work-h">Built on the job</h2>
            <p>I work in major incident management in financial services. These are tools I made for that role. They help the team resolve incidents faster and keep information organized. They are internal, so there is nothing to open here.</p>
          </header>
          {work.map((w) => <Chapter key={w.id} item={w} />)}
        </section>

        <section id="projects" aria-labelledby="projects-h">
          <header className="opener" style={paint(projects[0])}>
            <h2 id="projects-h">Built after hours</h2>
            <p>Firmware for commercial synthesizers, instruments of my own, and tools I wanted to exist. Most run in the browser, so you can try them now.</p>
          </header>
          {projects.map((p) => <Chapter key={p.id} item={p} />)}
        </section>

        <section className="about" id="about" aria-labelledby="about-h" style={paint(chapters[chapters.length - 1])}>
          <h2 id="about-h" data-stretch>About</h2>
          <div className="cols">
            <div>
              <p className="lead">I like finding out why something broke, and learning how a thing works well enough to change it.</p>
              <p>I coordinate major incidents in financial services from Pittsburgh. I also spent years in hotel operations, auditing, troubleshooting and automating the repetitive parts. I studied cybersecurity and information assurance at Western Governors University and software engineering at Per Scholas.</p>
              <div id="resume" className="links">
                <a className="main" href={resume} {...out}>Open résumé</a>
                <a className="quiet" href={resume} download="Kenneth_Rakentine_Resume.pdf">Download résumé</a>
              </div>
            </div>
            <dl>
              <dt>Certifications</dt><dd>{certifications.join(', ')}. <a href={contact.credly} {...out}>Verify on Credly</a></dd>
              <dt>Operations</dt><dd>Incident command, problem management, root cause follow-up, stakeholder updates</dd>
              <dt>Firmware and audio</dt><dd>Embedded C and C++, digital signal processing, reverse engineering, emulation, plugins</dd>
              <dt>Software</dt><dd>JavaScript, React, Node.js, Python, SQL, MongoDB, WebGL, WebAssembly</dd>
            </dl>
          </div>
          <div className="cols" id="contact">
            <h2>Contact</h2>
            <div>
              <Contact />
              <p className="reach">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
                <a href={contact.linkedin} target="_blank" rel="me noopener">LinkedIn</a>
                <a href={contact.github} target="_blank" rel="me noopener">GitHub</a>
              </p>
            </div>
          </div>
          <footer>
            <p>© 2027 Kenneth Rakentine</p>
            <p>The firmware here is unofficial and is not made or supported by the instruments’ manufacturers.</p>
          </footer>
        </section>
      </main>

      <nav className="dial" aria-label="Jump to a project">
        <ol>
          {chapters.map((c, i) => <li key={c.id}><a href={'#' + c.id} className={i === at ? 'on' : ''} aria-label={c.short} aria-current={i === at ? 'location' : undefined}><span>{c.short}</span></a></li>)}
        </ol>
      </nav>
    </>
  )
}

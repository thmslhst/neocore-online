'use client'
import { useEffect, useRef } from 'react'
import type { Home } from '@/lib/sanity/queries'
import { EmText } from './EmText'

function FooterLogo() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    fetch('/assets/neocore-logo.svg')
      .then((r) => r.text())
      .then((html) => { if (ref.current) ref.current.innerHTML = html })
      .catch(() => {})
  }, [])
  return <div className="f-logo" ref={ref} />
}

const isExternal = (href: string) => /^https?:\/\//.test(href)

export function Contact({ home }: { home: Home }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const msgRef = useRef<HTMLDivElement>(null)
  const news = home.newsletter

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const input = inputRef.current
    const msg = msgRef.current
    if (!input || !msg) return
    if (input.checkValidity()) {
      msg.style.color = ''
      msg.textContent = 'SIGNAL CAPTÉ — ' + input.value + ' ajouté au flux.'
      input.value = ''
    } else {
      msg.style.color = 'var(--primary)'
      msg.textContent = 'ADRESSE INVALIDE — réessayer.'
    }
  }

  return (
    <section className="panel" id="contact" data-prog="0.96" data-screen-label="Contact">
      <div className="wrap">
        <div className="contact-top reveal">
          <p className="rule-head"><span className="lbl">{home.contactLabel}</span><span className="idx">05</span></p>
          <h2 className="display h-lg"><EmText value={home.contactHeading} /></h2>
        </div>

        <div className="contact-grid">
          <div className="contact-channels reveal d1">
            {home.channels.map((c) => (
              <a
                key={c.label}
                className="channel"
                href={c.href}
                {...(isExternal(c.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <span className="c-label">{c.label}</span>
                <span className="c-value">{c.value}</span>
              </a>
            ))}
          </div>

          <form className="news reveal d2" onSubmit={handleSubmit}>
            <label htmlFor="news-mail">{news.label}</label>
            <div className="field">
              <input ref={inputRef} id="news-mail" type="email" placeholder={news.placeholder} required />
              <button type="submit">{news.button}</button>
            </div>
            <div className="news-msg" ref={msgRef} />
            <p className="note" style={{ margin: '8px 0 0' }}>{news.note}</p>
          </form>
        </div>

        <footer className="footer reveal">
          <FooterLogo />
        </footer>
      </div>
    </section>
  )
}

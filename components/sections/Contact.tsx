'use client'
import { useEffect, useRef } from 'react'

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

export function Contact() {
  const inputRef = useRef<HTMLInputElement>(null)
  const msgRef = useRef<HTMLDivElement>(null)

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
          <p className="rule-head"><span className="lbl">Contact</span><span className="idx">05</span></p>
          <h2 className="display h-lg">Nous <span className="em">écrire.</span></h2>
        </div>

        <div className="contact-grid">
          <div className="contact-channels reveal d1">
            <a className="channel" href="mailto:contact@neocore.org">
              <span className="c-label">Email</span>
              <span className="c-value">contact@neocore.org</span>
            </a>
            <a className="channel" href="https://instagram.com/neocore_online" target="_blank" rel="noopener noreferrer">
              <span className="c-label">Instagram</span>
              <span className="c-value">@neocore_online</span>
            </a>
            <a className="channel" href="#archive">
              <span className="c-label">Pro — dossier de presse</span>
              <span className="c-value">Télécharger le DP ↗</span>
            </a>
            <a className="channel" href="#archive">
              <span className="c-label">Pro — fiches techniques</span>
              <span className="c-value">Portfolio PDF ↗</span>
            </a>
          </div>

          <form className="news reveal d2" onSubmit={handleSubmit}>
            <label htmlFor="news-mail">NEWSLETTER</label>
            <div className="field">
              <input ref={inputRef} id="news-mail" type="email" placeholder="votre@email.fr" required />
              <button type="submit">S&apos;abonner</button>
            </div>
            <div className="news-msg" ref={msgRef} />
            <p className="note" style={{ margin: '8px 0 0' }}>EXPOSITIONS · WORKSHOPS · EVENTS</p>
          </form>
        </div>

        <footer className="footer reveal">
          <FooterLogo />
        </footer>
      </div>
    </section>
  )
}

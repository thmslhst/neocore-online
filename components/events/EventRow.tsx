import { formatEventDate, eventPlace, type EventEntry } from '@/lib/events'

/* Ligne partagée par la section Events de l'accueil et la page /events.
   .ev-body et .ev-meta sont de purs conteneurs de mise en page : le texte blend
   (.ev-date, .ev-title, .ev-detail, .ev-place, .ev-tag) doit rester feuille du
   contexte d'empilement racine — un mix-blend-mode sur le conteneur isolerait
   ses enfants du fond WebGL. */
export function EventRow({ event, delay = '' }: { event: EventEntry; delay?: string }) {
  const place = eventPlace(event)
  return (
    <li className={`ev-row reveal${delay ? ' ' + delay : ''}`}>
      <span className="ev-date">{formatEventDate(event)}</span>
      <span className="ev-body">
        <span className="ev-title">{event.title}</span>
        {event.detail && <span className="ev-detail">{event.detail}</span>}
      </span>
      <span className="ev-meta">
        {place && <span className="ev-place">{place}</span>}
        {event.partner && <span className="ev-tag">{event.partner}</span>}
      </span>
    </li>
  )
}

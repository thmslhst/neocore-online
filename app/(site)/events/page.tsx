import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { EventRow } from '@/components/events/EventRow'
import { eventsByYear, eventKey } from '@/lib/events'
import { getEvents } from '@/lib/sanity/queries'

export const metadata: Metadata = {
  title: 'Events',
  description:
    "Toutes les dates de neocore — soirées, festivals, expositions et scénographies, année par année.",
}

/* Next analyse cette valeur statiquement : littéral obligatoire. À garder
   alignée sur la constante du même nom dans lib/sanity/client.ts. */
export const revalidate = 60

export default async function EventsPage() {
  const { dated, loose } = await getEvents()
  const groups = eventsByYear(dated)
  const total = dated.length + loose.length

  return (
    <main className="flow">
      <Breadcrumb items={[{ label: 'Accueil', href: '/' }, { label: 'Events' }]} />

      <section className="panel flush pp-top" id="events" data-screen-label="Events">
        <div className="wrap">
          <div className="events-head reveal">
            <p className="rule-head"><span className="lbl">Events</span><span className="idx">04</span></p>
            <h2 className="display h-lg" style={{ marginTop: 16 }}>
              Le <span className="em">journal de bord.</span>
            </h2>
            <p className="lede archive-intro">
              {total} dates consignées — soirées, festivals, expositions et scénographies.
              Les jours et lieux encore à confirmer sont notés en pointillé.
            </p>
          </div>

          {groups.map((g) => (
            <section className="ev-group" key={g.year}>
              <p className="rule-head ev-year reveal">
                <span className="lbl">{g.year}</span>
                <span className="idx">{String(g.events.length).padStart(2, '0')}</span>
              </p>
              <ol className="ev-list">
                {g.events.map((e, i) => (
                  <EventRow key={eventKey(e, i)} event={e} delay={['', 'd1', 'd2'][i % 3]} />
                ))}
              </ol>
            </section>
          ))}

          <section className="ev-group">
            <div className="ev-loose-head reveal">
              <p className="rule-head">
                <span className="lbl">En vrac</span>
                <span className="idx">{String(loose.length).padStart(2, '0')}</span>
              </p>
              <p className="note">Premières années — dates non consignées</p>
            </div>
            <ol className="ev-list">
              {loose.map((e, i) => (
                <EventRow key={eventKey(e, i)} event={e} delay={['', 'd1', 'd2'][i % 3]} />
              ))}
            </ol>
          </section>
        </div>
      </section>
    </main>
  )
}

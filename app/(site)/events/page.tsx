import type { Metadata } from 'next'
import { Breadcrumb } from '@/components/Breadcrumb'
import { EventRow } from '@/components/events/EventRow'
import { EmText } from '@/components/sections/EmText'
import { eventsByYear, eventKey } from '@/lib/events'
import { pageMetadata } from '@/lib/metadata'
import { getEvents, getPage, getSettings } from '@/lib/sanity/queries'

/* Le nombre de dates ne peut pas être saisi dans le Studio sans se périmer au
   premier ajout : le chapô porte un jeton, remplacé au rendu. */
const withTotal = (lede: string, total: number) => lede.replaceAll('{total}', String(total))

async function eventsTotal() {
  const { dated, loose } = await getEvents()
  return dated.length + loose.length
}

export async function generateMetadata(): Promise<Metadata> {
  const [settings, page, total] = await Promise.all([getSettings(), getPage('eventsPage'), eventsTotal()])
  return pageMetadata(settings, { title: 'Events', description: withTotal(page.lede, total) })
}

export default async function EventsPage() {
  const [{ dated, loose }, page] = await Promise.all([getEvents(), getPage('eventsPage')])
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
              <EmText value={page.heading} />
            </h2>
            <p className="lede archive-intro">{withTotal(page.lede, total)}</p>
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

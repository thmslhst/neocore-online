import Link from 'next/link'
import { latestEvents, eventKey, type EventEntry } from '@/lib/events'
import type { Home } from '@/lib/sanity/queries'
import { EventRow } from '@/components/events/EventRow'
import { EmText } from './EmText'

export function Events({ home, events }: { home: Home; events: EventEntry[] }) {
  const latest = latestEvents(events, 6)

  return (
    <section className="panel" id="events" data-prog="0.85" data-screen-label="Events">
      <div className="wrap">
        <div className="events-head reveal">
          <p className="rule-head"><span className="lbl">{home.eventsLabel}</span><span className="idx">04</span></p>
          <h2 className="display h-lg" style={{ marginTop: 16 }}>
            <EmText value={home.eventsHeading} />
          </h2>
        </div>

        <ol className="ev-list">
          {latest.map((e, i) => (
            <EventRow key={eventKey(e, i)} event={e} delay={['', 'd1', 'd2'][i % 3]} />
          ))}
        </ol>

        <Link className="ghost-link reveal" href="/events">
          {home.eventsCta} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

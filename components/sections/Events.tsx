import Link from 'next/link'
import { latestEvents, eventKey } from '@/lib/events'
import { EventRow } from '@/components/events/EventRow'

export function Events() {
  const latest = latestEvents(6)

  return (
    <section className="panel" id="events" data-prog="0.85" data-screen-label="Events">
      <div className="wrap">
        <div className="events-head reveal">
          <p className="rule-head"><span className="lbl">Events</span><span className="idx">04</span></p>
          <h2 className="display h-lg" style={{ marginTop: 16 }}>
            Où nous <span className="em">trouver.</span>
          </h2>
        </div>

        <ol className="ev-list">
          {latest.map((e, i) => (
            <EventRow key={eventKey(e, i)} event={e} delay={['', 'd1', 'd2'][i % 3]} />
          ))}
        </ol>

        <Link className="ghost-link reveal" href="/events">
          Voir toutes les dates <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}

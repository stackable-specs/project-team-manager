import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { TeamEvent } from '../types/api';

export function EventsPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;
    api
      .get<TeamEvent[]>(`/teams/${teamId}/events`)
      .then(setEvents)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [teamId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  const upcoming = events.filter((e) => new Date(e.startsAt) >= new Date());
  const past = events.filter((e) => new Date(e.startsAt) < new Date());

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/teams/${teamId}`} className="btn btn-ghost btn-sm">← Back</Link>
        <h1 className="text-2xl font-bold">Schedule</h1>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="text-base-content/60">No upcoming events.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3">Past</h2>
          <div className="space-y-2">
            {past.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function EventCard({ event }: { event: TeamEvent }) {
  const start = new Date(event.startsAt);
  const typeColors = {
    game: 'badge-primary',
    practice: 'badge-secondary',
    meeting: 'badge-accent',
    other: 'badge-ghost',
  } as const;

  return (
    <div className="card bg-base-100 shadow">
      <div className="card-body py-3 flex-row items-center gap-4">
        <div className="text-center min-w-12">
          <div className="text-xs text-base-content/50">{start.toLocaleDateString('en', { month: 'short' })}</div>
          <div className="text-xl font-bold">{start.getDate()}</div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{event.title}</h3>
            <span className={`badge badge-sm ${typeColors[event.type]}`}>{event.type}</span>
          </div>
          <p className="text-sm text-base-content/60">
            {start.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
            {event.location && ` · ${event.location}`}
          </p>
        </div>
      </div>
    </div>
  );
}

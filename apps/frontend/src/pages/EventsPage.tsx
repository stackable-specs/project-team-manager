import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import type { Season, TeamEvent } from '../types/api';

// ─── helpers ─────────────────────────────────────────────────────────────────

function monthWindow(year: number, month: number): { from: string; to: string } {
  const from = new Date(year, month, 1, 0, 0, 0, 0);
  const to = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return { from: from.toISOString(), to: to.toISOString() };
}

function toDatetimeLocal(iso: string): string {
  // converts ISO → value compatible with <input type="datetime-local">
  return iso.slice(0, 16);
}

function fromDatetimeLocal(val: string): string {
  return val ? new Date(val).toISOString() : '';
}

const TYPE_COLORS = {
  game: 'badge-primary',
  practice: 'badge-secondary',
  meeting: 'badge-accent',
  other: 'badge-ghost',
} as const;

// ─── EventCard ────────────────────────────────────────────────────────────────

function EventCard({
  event,
  isCoach,
  onEdit,
}: {
  event: TeamEvent;
  isCoach: boolean;
  onEdit: (e: TeamEvent) => void;
}) {
  const start = new Date(event.startsAt);
  return (
    <div className="card bg-base-100 shadow">
      <div className="card-body py-3 flex-row items-center gap-4">
        <div className="text-center min-w-12">
          <div className="text-xs text-base-content/50">
            {start.toLocaleDateString('en', { month: 'short' })}
          </div>
          <div className="text-xl font-bold">{start.getDate()}</div>
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold">{event.title}</h3>
            <span className={`badge badge-sm ${TYPE_COLORS[event.type]}`}>{event.type}</span>
          </div>
          <p className="text-sm text-base-content/60">
            {start.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
            {event.location && ` · ${event.location}`}
          </p>
        </div>
        {isCoach && (
          <button
            className="btn btn-ghost btn-xs"
            onClick={() => onEdit(event)}
            aria-label="Edit event"
          >
            Edit
          </button>
        )}
      </div>
    </div>
  );
}

// ─── EventList ────────────────────────────────────────────────────────────────

function EventList({
  events,
  isCoach,
  onEdit,
}: {
  events: TeamEvent[];
  isCoach: boolean;
  onEdit: (e: TeamEvent) => void;
}) {
  const now = new Date();
  const upcoming = events.filter((e) => new Date(e.startsAt) >= now);
  const past = events.filter((e) => new Date(e.startsAt) < now);

  return (
    <div>
      <section className="mb-8">
        <h2 className="text-lg font-semibold mb-3">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="text-base-content/60">No upcoming events this month.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} isCoach={isCoach} onEdit={onEdit} />
            ))}
          </div>
        )}
      </section>
      {past.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3">Past</h2>
          <div className="space-y-2">
            {past.map((e) => (
              <EventCard key={e.id} event={e} isCoach={isCoach} onEdit={onEdit} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ─── TeamCalendar ─────────────────────────────────────────────────────────────

function TeamCalendar({
  year,
  month,
  events,
  isCoach,
  onEdit,
}: {
  year: number;
  month: number;
  events: TeamEvent[];
  isCoach: boolean;
  onEdit: (e: TeamEvent) => void;
}) {
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // group events by YYYY-MM-DD key
  const byDay = events.reduce<Record<string, TeamEvent[]>>((acc, e) => {
    const d = new Date(e.startsAt);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    (acc[key] ??= []).push(e);
    return acc;
  }, {});

  const cells: Array<number | null> = [
    ...Array.from<null>({ length: firstDay }).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const today = new Date();

  return (
    <div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-base-content/50 mb-1">
        {DAY_LABELS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 border-l border-t border-base-300">
        {cells.map((day, i) => {
          const key = day ? `${year}-${month}-${day}` : `empty-${i}`;
          const dayEvents = day ? (byDay[key] ?? []) : [];
          const isToday =
            day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

          return (
            <div key={key} className="border-r border-b border-base-300 min-h-20 p-1">
              {day && (
                <>
                  <span
                    className={`text-xs font-medium ${isToday ? 'badge badge-primary badge-sm' : 'text-base-content/70'}`}
                  >
                    {day}
                  </span>
                  <div className="mt-1 space-y-0.5">
                    {dayEvents.map((e) => (
                      <button
                        key={e.id}
                        className={`badge badge-sm w-full truncate cursor-pointer text-left ${TYPE_COLORS[e.type]}`}
                        onClick={() => isCoach && onEdit(e)}
                        title={e.title}
                      >
                        {e.title}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── EventForm ────────────────────────────────────────────────────────────────

interface EventFormProps {
  teamId: string;
  event: TeamEvent | null;
  seasons: Season[];
  onSaved: (event: TeamEvent) => void;
  onDeleted: (id: string) => void;
  onClose: () => void;
}

function EventForm({ teamId, event, seasons, onSaved, onDeleted, onClose }: EventFormProps) {
  const isEdit = event !== null;
  const [title, setTitle] = useState(event?.title ?? '');
  const [type, setType] = useState<TeamEvent['type']>(event?.type ?? 'practice');
  const [startsAt, setStartsAt] = useState(event ? toDatetimeLocal(event.startsAt) : '');
  const [endsAt, setEndsAt] = useState(event?.endsAt ? toDatetimeLocal(event.endsAt) : '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [notes, setNotes] = useState(event?.notes ?? '');
  const [seasonId, setSeasonId] = useState(event?.seasonId ?? seasons[0]?.id ?? '');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setWarnings([]);
    setLoading(true);
    try {
      const body = {
        title,
        type,
        startsAt: fromDatetimeLocal(startsAt),
        endsAt: endsAt ? fromDatetimeLocal(endsAt) : undefined,
        location: location || undefined,
        notes: notes || undefined,
        seasonId,
        ...(isEdit ? { version: event!.version ?? 1 } : {}),
      };

      const saved = isEdit
        ? await api.patch<TeamEvent>(`/teams/${teamId}/events/${event!.id}`, body)
        : await api.post<TeamEvent>(`/teams/${teamId}/events`, body);

      if (saved.warnings?.length) setWarnings(saved.warnings);
      onSaved(saved);
      if (!saved.warnings?.length) dialogRef.current?.close();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save event';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    setLoading(true);
    try {
      await api.delete(`/teams/${teamId}/events/${event!.id}`);
      onDeleted(event!.id);
      dialogRef.current?.close();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete event';
      setError(msg);
      setLoading(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="modal" onClose={onClose}>
      <div className="modal-box w-full max-w-lg">
        <h3 className="font-bold text-lg mb-4">{isEdit ? 'Edit Event' : 'New Event'}</h3>

        {warnings.map((w, i) => (
          <div key={i} role="alert" className="alert alert-warning mb-3 text-sm py-2">
            {w}
          </div>
        ))}
        {error && (
          <div role="alert" className="alert alert-error mb-3 text-sm py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="form-control">
            <label className="label label-text">Title *</label>
            <input
              className="input input-bordered w-full"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              required
            />
          </div>

          <div className="form-control">
            <label className="label label-text">Type *</label>
            <select
              className="select select-bordered w-full"
              value={type}
              onChange={(e) => setType(e.target.value as TeamEvent['type'])}
            >
              <option value="game">Game</option>
              <option value="practice">Practice</option>
              <option value="meeting">Meeting</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="form-control">
              <label className="label label-text">Starts *</label>
              <input
                type="datetime-local"
                className="input input-bordered w-full"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                required
              />
            </div>
            <div className="form-control">
              <label className="label label-text">Ends</label>
              <input
                type="datetime-local"
                className="input input-bordered w-full"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>
          </div>

          <div className="form-control">
            <label className="label label-text">Location</label>
            <input
              className="input input-bordered w-full"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={500}
            />
          </div>

          <div className="form-control">
            <label className="label label-text">Notes</label>
            <textarea
              className="textarea textarea-bordered w-full"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-control">
            <label className="label label-text">Season *</label>
            <select
              className="select select-bordered w-full"
              value={seasonId}
              onChange={(e) => setSeasonId(e.target.value)}
              required
            >
              {seasons.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-action gap-2 mt-4">
            {isEdit && !confirmDelete && (
              <button
                type="button"
                className="btn btn-error btn-outline btn-sm"
                onClick={() => setConfirmDelete(true)}
                disabled={loading}
              >
                Delete
              </button>
            )}
            {confirmDelete && (
              <>
                <span className="text-sm text-error self-center">Delete this event?</span>
                <button
                  type="button"
                  className="btn btn-error btn-sm"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </button>
              </>
            )}
            {!confirmDelete && (
              <>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => dialogRef.current?.close()}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  {loading ? <span className="loading loading-spinner loading-xs" /> : null}
                  {isEdit ? 'Save' : 'Create'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>close</button>
      </form>
    </dialog>
  );
}

// ─── EventsPage ───────────────────────────────────────────────────────────────

export function EventsPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const { user } = useAuth();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [events, setEvents] = useState<TeamEvent[]>([]);
  const [seasons, setSeasons] = useState<Season[]>([]);
  const [isCoach, setIsCoach] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<TeamEvent | null | undefined>(undefined);
  // undefined = form closed, null = creating new, TeamEvent = editing existing

  useEffect(() => {
    if (!teamId || !user) return;

    const { from, to } = monthWindow(year, month);
    setLoading(true);

    Promise.all([
      api.get<TeamEvent[]>(
        `/teams/${teamId}/events?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      ),
      api.get<Season[]>(`/teams/${teamId}/seasons`),
      api.get<{ memberships?: Array<{ userId: string; role: string }> }>(`/teams/${teamId}`),
    ])
      .then(([evts, szns, team]) => {
        setEvents(evts);
        setSeasons(szns);
        const myMembership = (team.memberships ?? []).find((m) => m.userId === user.id);
        setIsCoach(myMembership?.role === 'coach');
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [teamId, user, year, month]);

  function prevMonth() {
    if (month === 0) {
      setYear((y) => y - 1);
      setMonth(11);
    } else setMonth((m) => m - 1);
  }

  function nextMonth() {
    if (month === 11) {
      setYear((y) => y + 1);
      setMonth(0);
    } else setMonth((m) => m + 1);
  }

  function handleSaved(saved: TeamEvent) {
    setEvents((prev) => {
      const idx = prev.findIndex((e) => e.id === saved.id);
      return idx >= 0 ? prev.map((e) => (e.id === saved.id ? saved : e)) : [...prev, saved];
    });
    if (!saved.warnings?.length) setEditingEvent(undefined);
  }

  function handleDeleted(id: string) {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setEditingEvent(undefined);
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  const monthLabel = new Date(year, month, 1).toLocaleDateString('en', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <Link to={`/teams/${teamId}`} className="btn btn-ghost btn-sm">
          ← Back
        </Link>
        <h1 className="text-2xl font-bold flex-1">Schedule</h1>
        {isCoach && (
          <button className="btn btn-primary btn-sm" onClick={() => setEditingEvent(null)}>
            + Add Event
          </button>
        )}
      </div>

      {/* Month nav */}
      <div className="flex items-center gap-3 mb-4">
        <button className="btn btn-ghost btn-sm" onClick={prevMonth}>
          ‹
        </button>
        <span className="font-semibold text-base min-w-36 text-center">{monthLabel}</span>
        <button className="btn btn-ghost btn-sm" onClick={nextMonth}>
          ›
        </button>
        <div className="ml-auto flex gap-1">
          <button
            className={`btn btn-sm ${view === 'list' ? 'btn-neutral' : 'btn-ghost'}`}
            onClick={() => setView('list')}
          >
            List
          </button>
          <button
            className={`btn btn-sm ${view === 'calendar' ? 'btn-neutral' : 'btn-ghost'}`}
            onClick={() => setView('calendar')}
          >
            Calendar
          </button>
        </div>
      </div>

      {/* View */}
      {view === 'list' ? (
        <EventList events={events} isCoach={isCoach} onEdit={setEditingEvent} />
      ) : (
        <TeamCalendar
          year={year}
          month={month}
          events={events}
          isCoach={isCoach}
          onEdit={setEditingEvent}
        />
      )}

      {/* Form modal */}
      {editingEvent !== undefined && (
        <EventForm
          teamId={teamId!}
          event={editingEvent}
          seasons={seasons}
          onSaved={handleSaved}
          onDeleted={handleDeleted}
          onClose={() => setEditingEvent(undefined)}
        />
      )}
    </div>
  );
}

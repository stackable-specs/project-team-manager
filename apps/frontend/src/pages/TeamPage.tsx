import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Announcement, Team } from '../types/api';

export function TeamPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const [team, setTeam] = useState<Team | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;
    Promise.all([
      api.get<Team>(`/teams/${teamId}`),
      api.get<Announcement[]>(`/teams/${teamId}/announcements`),
    ])
      .then(([t, a]) => {
        setTeam(t);
        setAnnouncements(a);
      })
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

  if (!team) return <div className="alert alert-error">Team not found</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="btn btn-ghost btn-sm">← Back</Link>
        <h1 className="text-2xl font-bold">{team.name}</h1>
        {team.sport && <span className="badge badge-outline">{team.sport}</span>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <Link to={`/teams/${teamId}/events`} className="card bg-base-100 shadow hover:shadow-md transition-shadow">
          <div className="card-body items-center text-center">
            <span className="text-3xl">📅</span>
            <h2 className="card-title">Schedule</h2>
            <p className="text-sm text-base-content/60">View events & RSVP</p>
          </div>
        </Link>
        <Link to={`/teams/${teamId}/roster`} className="card bg-base-100 shadow hover:shadow-md transition-shadow">
          <div className="card-body items-center text-center">
            <span className="text-3xl">👥</span>
            <h2 className="card-title">Roster</h2>
            <p className="text-sm text-base-content/60">Manage team members</p>
          </div>
        </Link>
        <div className="card bg-base-100 shadow">
          <div className="card-body items-center text-center">
            <span className="text-3xl">📢</span>
            <h2 className="card-title">{announcements.length} Announcements</h2>
            <p className="text-sm text-base-content/60">Team updates</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="text-xl font-semibold mb-4">Announcements</h2>
        {announcements.length === 0 ? (
          <p className="text-base-content/60">No announcements yet.</p>
        ) : (
          <div className="space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className={`card bg-base-100 shadow ${a.urgent ? 'border border-error' : ''}`}>
                <div className="card-body py-3">
                  <div className="flex items-center gap-2">
                    {a.urgent && <span className="badge badge-error badge-sm">Urgent</span>}
                    <h3 className="font-semibold">{a.title}</h3>
                    <span className="badge badge-ghost badge-sm ml-auto">{a.audience}</span>
                  </div>
                  <p className="text-sm text-base-content/80">{a.body}</p>
                  <p className="text-xs text-base-content/40">
                    {new Date(a.publishedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

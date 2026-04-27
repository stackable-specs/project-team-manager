import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { Announcement, Role, Team } from '../types/api';

const ROLE_LABELS: Record<Role, string> = {
  coach: 'Head Coach',
  assistant_coach: 'Assistant Coach',
  team_manager: 'Team Manager',
  scorekeeper: 'Scorekeeper',
  player: 'Player',
  parent: 'Parent',
};

const STAFF_ROLES: Role[] = ['coach', 'assistant_coach', 'team_manager', 'scorekeeper'];

export function TeamPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const [team, setTeam] = useState<Team | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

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
      .catch((err: { status?: number }) => {
        if (err.status === 403) {
          setAccessDenied(true);
          setTimeout(() => navigate('/'), 2000);
        }
      })
      .finally(() => setLoading(false));
  }, [teamId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div role="alert" className="alert alert-error">
        You don&apos;t have access to this team. Redirecting home…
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

      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Staff & Coaches</h2>
        {(team.memberships ?? []).filter((m) => STAFF_ROLES.includes(m.role)).length === 0 ? (
          <p className="text-base-content/60">No coaches assigned yet.</p>
        ) : (
          <div className="space-y-2">
            {(team.memberships ?? [])
              .filter((m) => STAFF_ROLES.includes(m.role))
              .map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-base-100 rounded-lg shadow-sm">
                  <span className="font-medium">{m.user?.displayName ?? m.userId}</span>
                  <span className="badge badge-ghost badge-sm">{ROLE_LABELS[m.role] ?? m.role}</span>
                </div>
              ))}
          </div>
        )}
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Players</h2>
        {(team.memberships ?? []).filter((m) => m.role === 'player').length === 0 ? (
          <p className="text-base-content/60">No players on the roster yet.</p>
        ) : (
          <div className="space-y-2">
            {(team.memberships ?? [])
              .filter((m) => m.role === 'player')
              .map((m) => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-base-100 rounded-lg shadow-sm">
                  <span className="font-medium">{m.user?.displayName ?? m.userId}</span>
                  <span className="badge badge-ghost badge-sm">{ROLE_LABELS[m.role] ?? m.role}</span>
                </div>
              ))}
          </div>
        )}
      </section>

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

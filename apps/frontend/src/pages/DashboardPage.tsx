import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import type { Team } from '../types/api';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Team[]>('/teams')
      .then(setTeams)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) {
      setError('Team name is required');
      return;
    }
    try {
      const team = await api.post<Team>('/teams', { name: newTeamName.trim() });
      setTeams((prev) => [...prev, team]);
      setNewTeamName('');
      setCreating(false);
      navigate(`/teams/${team.id}`);
    } catch (err) {
      const status = (err as { status?: number }).status;
      setError(status === 409 ? 'A team with that name already exists' : 'Failed to create team');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Welcome, {user?.displayName}</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setCreating(true)}
        >
          + New Team
        </button>
      </div>

      {error && (
        <div role="alert" className="alert alert-error mb-4">
          {error}
        </div>
      )}

      {creating && (
        <form onSubmit={handleCreate} className="card bg-base-100 shadow mb-6 p-4">
          <h2 className="font-semibold mb-3">Create a new team</h2>
          <div className="flex gap-2">
            <div className="flex-1">
              <input
                type="text"
                className="input input-bordered w-full"
                placeholder="Team name"
                value={newTeamName}
                maxLength={100}
                onChange={(e) => { setNewTeamName(e.target.value); setError(''); }}
                onBlur={(e) => setNewTeamName(e.target.value.trim())}
                autoFocus
              />
              <p className={`text-xs mt-1 text-right ${newTeamName.length >= 90 ? 'text-warning font-semibold' : 'text-base-content/40'}`}>
                {newTeamName.length}/100
              </p>
            </div>
            <button type="submit" className="btn btn-primary">Create</button>
            <button type="button" className="btn btn-ghost" onClick={() => setCreating(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {teams.length === 0 ? (
        <div className="card bg-base-100 shadow p-8 text-center">
          <p className="text-base-content/60 mb-4">You haven't joined or created any teams yet.</p>
          <button type="button" className="btn btn-primary mx-auto" onClick={() => setCreating(true)}>
            Create your first team
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link
              key={team.id}
              to={`/teams/${team.id}`}
              className="card bg-base-100 shadow hover:shadow-md transition-shadow"
            >
              <div className="card-body">
                <h2 className="card-title">{team.name}</h2>
                {team.sport && <p className="text-base-content/60 text-sm">{team.sport}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import type { PlayerProfile } from '../types/api';

export function RosterPage() {
  const { teamId } = useParams<{ teamId: string }>();
  const [roster, setRoster] = useState<PlayerProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;
    api
      .get<PlayerProfile[]>(`/teams/${teamId}/roster`)
      .then(setRoster)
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

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/teams/${teamId}`} className="btn btn-ghost btn-sm">← Back</Link>
        <h1 className="text-2xl font-bold">Roster</h1>
        <span className="badge badge-neutral">{roster.length} players</span>
      </div>

      {roster.length === 0 ? (
        <div className="card bg-base-100 shadow p-8 text-center">
          <p className="text-base-content/60">No players on the roster yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Position</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono">{p.jerseyNumber ?? '—'}</td>
                  <td>{p.user?.displayName ?? '—'}</td>
                  <td>{p.position ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

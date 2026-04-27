import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const data = new FormData(e.currentTarget);
    const email = data.get('email') as string;
    const displayName = data.get('displayName') as string;
    const password = data.get('password') as string;

    try {
      await register(email, displayName, password);
      navigate('/');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200" data-theme="light">
      <div className="card w-full max-w-sm bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="card-title text-2xl justify-center mb-2">Create Account</h1>

          {error && (
            <div role="alert" className="alert alert-error text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="form-control w-full">
              <span className="label-text">Display Name</span>
              <input
                name="displayName"
                type="text"
                required
                minLength={1}
                className="input input-bordered w-full"
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text">Email</span>
              <input
                name="email"
                type="email"
                required
                className="input input-bordered w-full"
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text">Password</span>
              <input
                name="password"
                type="password"
                required
                minLength={8}
                className="input input-bordered w-full"
              />
            </label>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? <span className="loading loading-spinner loading-sm" /> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm mt-2">
            Already have an account?{' '}
            <Link to="/login" className="link link-primary">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

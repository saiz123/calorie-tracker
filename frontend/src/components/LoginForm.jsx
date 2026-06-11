import { useState } from 'react';
import { api, saveToken } from '../lib/api';
import { Card } from './Card';

export function LoginForm({ onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setLoading(true);
      setError('');
      const result = await api.login({ username, password });
      saveToken(result.token);
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <Card className="w-full max-w-sm p-6">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-[0.3em] text-frost2">Private nutrition</p>
          <h1 className="mt-2 text-3xl font-semibold text-nord6">Calorie Tracker</h1>
          <p className="mt-2 text-sm text-nord4">Single-user access only. Sign in to log meals and scan barcodes.</p>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input className="w-full rounded-2xl border border-line bg-ink/70 px-4 py-3 text-nord6 outline-none ring-0 placeholder:text-nord4/50" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className="w-full rounded-2xl border border-line bg-ink/70 px-4 py-3 text-nord6 outline-none ring-0 placeholder:text-nord4/50" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error ? <p className="text-sm text-rose">{error}</p> : null}
          <button disabled={loading} className="w-full rounded-2xl bg-frost2 px-4 py-3 font-semibold text-nord6 transition hover:bg-frost3 disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </Card>
    </div>
  );
}

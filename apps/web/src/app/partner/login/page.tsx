'use client';

import { Button, Input, Label } from '@bruh/ui';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function PartnerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/partner/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!response.ok) {
        setError('Invalid email or password.');
        return;
      }
      const body = (await response.json()) as { publicKeyJwk: string };
      sessionStorage.setItem('partnerOrgPublicKey', body.publicKeyJwk);
      router.push('/partner/inbox');
    } catch {
      setError('Login failed. Try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <h1 className="text-xl font-semibold">Partner sign in</h1>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          className="min-h-12"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          className="min-h-12"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      <Button type="submit" className="min-h-12" disabled={pending || !email || !password}>
        Sign in
      </Button>
    </form>
  );
}

'use client';

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  PasswordInput,
} from '@bruh/ui';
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
    <div className="mx-auto max-w-md pt-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Partner sign in</CardTitle>
          <CardDescription>
            Sign in with your organization account to review encrypted referrals.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            {error ? <p className="text-destructive text-sm">{error}</p> : null}
            <Button type="submit" className="min-h-12" disabled={pending || !email || !password}>
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

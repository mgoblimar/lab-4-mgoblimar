'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function Page() {
  const googleAuthHandler = async () => {
    await signIn('google', { callbackUrl: '/dashboard' });
  };

  return (
    <div style={{ padding: 40 }}>
      <h1>Login</h1>

      <button onClick={googleAuthHandler}>
        Sign in with Google
      </button>

      <hr style={{ margin: '20px 0' }} />

      <p>Don't have an account?</p>
      <Link href="/signup">
        <button>Create Account</button>
      </Link>
    </div>
  );
}
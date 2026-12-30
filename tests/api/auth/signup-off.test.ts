import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/prisma', () => ({ prisma: { user: { create: vi.fn() } } }));
vi.mock('@/lib/supabase/server', () => ({ createServiceClient: vi.fn() }));

import { POST } from '@/app/api/auth/signup/route';
import { createServiceClient } from '@/lib/supabase/server';

describe('Signup API while accounts are off', () => {
  it('answers "not found" and creates no account', async () => {
    const req = new NextRequest('http://localhost/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Someone',
        email: 'someone@example.com',
        password: 'longenough1',
      }),
    });
    const res = await POST(req);
    expect(res.status).toBe(404);
    expect(createServiceClient).not.toHaveBeenCalled();
  });
});

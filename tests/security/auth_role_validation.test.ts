import { vi, describe, it, expect, beforeEach } from 'vitest';

// The signup route only works while accounts are on (they're off on the v1
// site), so these tests switch them on.
vi.mock('@/lib/siteConfig', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/siteConfig')>();
  return {
    ...actual,
    siteConfig: {
      ...actual.siteConfig,
      features: { ...actual.siteConfig.features, accounts: true },
    },
  };
});
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/auth/signup/route';
import { prisma } from '@/lib/prisma';

// Mock prisma
vi.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

// Mock bcrypt
vi.mock('bcryptjs', () => ({
  default: {
    hash: vi.fn().mockResolvedValue('hashed_password'),
    compare: vi.fn().mockResolvedValue(true),
  },
}));

// Mock the Supabase service client the route creates the auth user with
const supabaseMock = vi.hoisted(() => ({ createUser: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({
  createServiceClient: () => ({
    auth: { admin: { createUser: supabaseMock.createUser } },
  }),
}));
import { createdUser } from '../helpers/supabaseAdmin';

describe('Authentication Security - Role Validation', () => {
  beforeEach(() => {
    supabaseMock.createUser.mockResolvedValue(createdUser());
    vi.clearAllMocks();
  });

  it('should sanitize invalid roles (e.g. ADMIN) to STUDENT', async () => {
    // Setup mock request with ADMIN role
    const body = {
      name: 'Hacker',
      email: 'hacker@example.com',
      password: 'password123',
      role: 'ADMIN',
    };

    const req = new NextRequest('http://localhost/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(body),
    });

    // Mock Prisma responses
    (prisma.user.findUnique as any).mockResolvedValue(null);
    (prisma.user.create as any).mockResolvedValue({
      id: '123',
      name: body.name,
      email: body.email,
      role: 'STUDENT', // Simulate successful creation with sanitized role
      createdAt: new Date(),
    });

    // Execute the handler
    await POST(req);

    // Verify if ADMIN role was sanitized to STUDENT
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          role: 'STUDENT',
        }),
      })
    );
  });
});

import { createClient } from '@/lib/supabase/server';
import { prisma } from '@/lib/prisma';

/** Roles that may use the team upload area. */
export const TEAM_ROLES = ['ADMIN', 'UPLOADER'] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export interface TeamMember {
  /** The User row's id */
  id: string;
  email: string;
  name: string | null;
  role: TeamRole;
}

export type TeamCheck =
  | { status: 'member'; member: TeamMember }
  /** Signed in, but the login isn't set up as a team member */
  | { status: 'not-member'; email: string | null }
  | { status: 'signed-out' };

/**
 * Who is signed in, and are they on the team? The role always comes from the
 * database, never from the browser.
 */
export async function checkTeamMember(): Promise<TeamCheck> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return { status: 'signed-out' };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: 'signed-out' };

  const profile = await prisma.user
    .findUnique({
      where: { supabaseId: user.id },
      select: { id: true, email: true, name: true, role: true },
    })
    .catch(() => null);

  if (!profile || !(TEAM_ROLES as readonly string[]).includes(profile.role)) {
    return { status: 'not-member', email: user.email ?? null };
  }
  return {
    status: 'member',
    member: {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role as TeamRole,
    },
  };
}

/** The signed-in team member, or null. For API routes. */
export async function getTeamMember(): Promise<TeamMember | null> {
  const check = await checkTeamMember();
  return check.status === 'member' ? check.member : null;
}

/** Only the owner (ADMIN) can publish or archive someone else's game. */
export function canPublish(member: TeamMember): boolean {
  return member.role === 'ADMIN';
}

import { db } from './index.js';
import { users } from './schema.js';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string) {
  const assignedRole = email === 'binty7830@gmail.com' ? 'admin' : 'user';

  const result = await db.insert(users)
    .values({
      uid,
      email,
      role: assignedRole,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: { email, role: assignedRole },
    })
    .returning();

  return result[0];
}

export async function getUserRole(uid: string) {
  const result = await db.select().from(users).where(eq(users.uid, uid));
  return result[0]?.role || 'user';
}

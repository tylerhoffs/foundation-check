import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { inspectors } from "@/lib/db/schema";
import { eq, or } from "drizzle-orm";

export type Role = "admin" | "inspector";

export async function getRole(): Promise<Role | null> {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as { role?: Role } | undefined)?.role;
  return role ?? null;
}

export async function requireAdmin() {
  const { userId, sessionClaims } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const role = (sessionClaims?.metadata as { role?: Role } | undefined)?.role;
  if (role !== "admin") throw new Error("Forbidden");
  return { userId };
}

export async function requireInspector() {
  const { userId, sessionClaims } = await auth();
  if (!userId) throw new Error("Unauthorized");
  const role = (sessionClaims?.metadata as { role?: Role } | undefined)?.role;
  if (role !== "inspector" && role !== "admin") throw new Error("Forbidden");

  let [inspector] = await db
    .select()
    .from(inspectors)
    .where(eq(inspectors.clerkUserId, userId))
    .limit(1);

  if (!inspector) {
    // First sign-in after admin invitation: match by email and bind the user id.
    const user = await currentUser();
    const email = user?.primaryEmailAddress?.emailAddress;
    if (email) {
      const [byEmail] = await db
        .select()
        .from(inspectors)
        .where(or(eq(inspectors.email, email), eq(inspectors.clerkUserId, `pending:${userId}`)))
        .limit(1);
      if (byEmail) {
        await db
          .update(inspectors)
          .set({ clerkUserId: userId })
          .where(eq(inspectors.id, byEmail.id));
        inspector = { ...byEmail, clerkUserId: userId };
      }
    }
  }

  if (!inspector) throw new Error("Inspector profile not found");
  return { userId, inspector };
}

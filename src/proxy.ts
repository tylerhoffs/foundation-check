import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);
const isInspectorRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/api/inspector(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isAdminRoute(req)) {
    const { sessionClaims, redirectToSignIn } = await auth();
    if (!sessionClaims) return redirectToSignIn();
    const role = (sessionClaims.metadata as { role?: string } | undefined)?.role;
    if (role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (isInspectorRoute(req)) {
    const { sessionClaims, redirectToSignIn } = await auth();
    if (!sessionClaims) return redirectToSignIn();
    const role = (sessionClaims.metadata as { role?: string } | undefined)?.role;
    if (role !== "inspector" && role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};

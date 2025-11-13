import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk 인증 미들웨어
 * 모든 라우트에서 Clerk 인증을 확인합니다.
 * 특정 라우트를 보호하려면 auth()를 사용하여 인증이 필요한 라우트를 지정할 수 있습니다.
 */
export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};

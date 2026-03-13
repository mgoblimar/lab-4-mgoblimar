/*
import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export { default } from "next-auth/middleware";

export const config = {
  matcher: ['/((?!api|static|.*\\..*|_next).*)'],       
};

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request });

  if (!token && !request.url.includes("/auth") && process.env.NEXTAUTH_URL) {
    return NextResponse.redirect(process.env.NEXTAUTH_URL + "/login");
  } else if (token && request.url.includes("/auth")) {
    return NextResponse.redirect(process.env.NEXTAUTH_URL || "/");
  }
}
*/

import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isVerified = !!token?.emailVerified;
    const isProtectedPage = req.nextUrl.pathname.startsWith("/dashboard") || 
                            req.nextUrl.pathname.startsWith("/profile");

    if (isProtectedPage && !isVerified) {
      return NextResponse.redirect(new URL("/verify-pending", req.url));
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/api/product/:path*",
    "/api/category/:path*",
  ],
};

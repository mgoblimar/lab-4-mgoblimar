import { prisma } from '@/prisma/client';
import NextAuth, { AuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcrypt';

export const authOptions: AuthOptions = {
  // No PrismaAdapter — it's incompatible with Int autoincrement IDs and OAuth providers.
  // Google's sub ID (21-digit number) can't fit in a 64-bit signed integer.
  // We handle user creation/lookup manually in the signIn + jwt callbacks instead.
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) return null;

        // Block unverified users — redirect them to verify their email first
        if (!user.emailVerified) {
          throw new Error('EmailNotVerified');
        }

        return {
          id: String(user.id),
          name: user.name,
          email: user.email,
          image: user.image,
          emailVerified: user.emailVerified,
        };
      }
    }),
  ],
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    signIn: async ({ user, account }) => {
      // For Google OAuth: find or create user by email
      if (account?.provider === "google" && user.email) {
        const existing = await prisma.user.findUnique({ where: { email: user.email } });
        if (!existing) {
          // New Google user — create them in the DB
          await prisma.user.create({
            data: {
              email: user.email,
              name: user.name ?? null,
              image: user.image ?? null,
              emailVerified: new Date(), // Google accounts are pre-verified
            },
          });
        } else if (!existing.emailVerified) {
          // Existing user but not verified — mark as verified via Google
          await prisma.user.update({
            where: { id: existing.id },
            data: { emailVerified: new Date() },
          });
        }
        return true;
      }

      // For Credentials: block login if email is not verified
      if (user.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
        if (dbUser && !dbUser.emailVerified) {
          return '/login?error=EmailNotVerified';
        }
      }

      return true;
    },

    jwt: async ({ token, user, trigger }) => {
      // On first sign-in, look up DB user by email to get the real Int id
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { id: true, image: true, emailVerified: true },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.image = dbUser.image;
          token.emailVerified = dbUser.emailVerified;
        }
      }

      // Refresh user data on session update
      if (trigger === "update" && typeof token.id === "number") {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { image: true, emailVerified: true },
        });
        if (dbUser) {
          token.image = dbUser.image;
          token.emailVerified = dbUser.emailVerified;
        }
      }

      return token;
    },

    session: async ({ session, token }) => {
      if (session.user) {
        (session.user as any).id = token.id;
        session.user.image = (token.image as string) || session.user.image;
        (session.user as any).emailVerified = token.emailVerified;
      }
      return session;
    },
  },
};

export const handler = NextAuth(authOptions);

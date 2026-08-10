import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { validatePassword, findUserByEmail, createUser } from "@/lib/db/mongodb";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter email and password");
        }

        const user = await validatePassword(credentials.email, credentials.password);

        if (!user) {
          throw new Error("Invalid email or password");
        }

        if (!user.isVerified) {
          throw new Error("NOT_VERIFIED");
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const existingUser = await findUserByEmail(user.email as string);
        if (!existingUser) {
          try {
            await createUser({
              id: crypto.randomUUID(),
              name: user.name || "User",
              email: (user.email as string).toLowerCase(),
              image: user.image || undefined,
              isVerified: true,
              provider: "google",
            });
          } catch (error) {
            console.error("[Auth] Failed to create Google user:", error);
            return false;
          }
        }
        return true;
      }
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user) {
        token.name = user.name;
        token.email = user.email;
        if (user.image) token.image = user.image;
        (token as any).dbFetchAt = Date.now();

        // Resolve the stored user id by email. Google/other providers pass a
        // provider `sub` as user.id, which differs from the UUID stored in the
        // users collection; the DB id is the canonical key for all user data.
        if (token.email) {
          const dbUser = await findUserByEmail(token.email as string);
          token.id = dbUser?.id || (user.id as string);
        }
      }

      const DB_STALENESS_MS = 5 * 60 * 1000;
      const lastFetch = (token as any).dbFetchAt || 0;
      const isStale = Date.now() - lastFetch > DB_STALENESS_MS;

      if (token.email && isStale) {
        const dbUser = await findUserByEmail(token.email as string);
        if (dbUser) {
          token.id = dbUser.id;
          token.image = dbUser.image;
          token.name = dbUser.name;
          (token as any).faceIdEnabled = dbUser.faceIdEnabled || false;
          (token as any).faceRegisteredAt = dbUser.faceRegisteredAt?.toISOString() || null;
        }
        (token as any).dbFetchAt = Date.now();
      }

      if (!(token as any).faceVerified) {
        (token as any).faceVerified = false;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.email = token.email as string;
        session.user.image = token.image as string | null | undefined;
        (session.user as any).faceIdEnabled = (token as any).faceIdEnabled || false;
        (session.user as any).faceVerified = (token as any).faceVerified || false;
        (session.user as any).faceRegisteredAt = (token as any).faceRegisteredAt || null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signin",
    error: "/auth/signin",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

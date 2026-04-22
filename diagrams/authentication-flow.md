# Authentication Flow

```mermaid
flowchart TD
    %% User Actions
    subgraph User["User Actions"]
        ClickSignIn[Click Sign In]
        ClickGoogle[Continue with Google]
        ClickGuest[Continue as Guest]
    end

    %% NextAuth
    subgraph Auth["NextAuth.js"]
        SignIn[signIn('google')]
        Session[getServerSession]
        AuthOptions[authOptions]
        JWT[JWT Token]
    end

    %% Google OAuth
    subgraph Google["Google OAuth"]
        GoogleAuth[Google Auth Server]
        Consent[Consent Screen]
        Tokens[Access + ID Tokens]
    end

    %% Session Management
    subgraph SessionMgmt["Session Management"]
        CreateSession[Create Session]
        StoreSession[Store in JWT]
        EncryptSession[Encrypt Cookie]
    end

    %% Route Protection
    subgraph Protection["Route Protection"]
        CheckSession[Check Session]
        ProtectedRoute[ProtectedRoute HOC]
        Redirect[Redirect to SignIn]
    end

    %% Dashboard
    subgraph Dashboard["Dashboard Access"]
        LoadDashboard[Load Dashboard]
        LoadUser[Load User Data]
        Analytics[Fetch Analytics]
    end

    %% Flow: Google OAuth
    ClickSignIn --> ClickGoogle
    ClickGoogle --> SignIn
    SignIn --> GoogleAuth
    GoogleAuth --> Consent
    Consent --> Tokens
    Tokens --> Session
    Session --> AuthOptions
    
    %% Flow: Session
    AuthOptions --> CreateSession
    CreateSession --> JWT
    JWT --> EncryptSession
    EncryptSession --> StoreSession
    StoreSession --> Session
    
    %% Flow: Protected
    ClickSignIn --> CheckSession
    CheckSession -->|No Session| Redirect
    CheckSession -->|Has Session| ProtectedRoute
    ProtectedRoute --> LoadDashboard
    
    %% Flow: Guest
    ClickGuest -->|Bypass Auth| LoadDashboard
    
    %% Flow: Dashboard Data
    LoadDashboard --> LoadUser
    LoadUser --> Analytics

    %% Styling
    classDef user fill:#cdf,stroke:#333,stroke-width:2px
    classDef auth fill:#fcf,stroke:#333,stroke-width:2px
    classDef google fill:#f9f,stroke:#333,stroke-width:2px
    classDef session fill:#cfc,stroke:#333,stroke-width:2px
    classDef protection fill:#fcc,stroke:#333,stroke-width:2px
    classDef dashboard fill:#ccf,stroke:#333,stroke-width:2px
    
    class ClickSignIn,ClickGoogle,ClickGuest user
    class SignIn,Session,AuthOptions,JWT auth
    class GoogleAuth,Consent,Tokens google
    class CreateSession,StoreSession,EncryptSession session
    class CheckSession,ProtectedRoute,Redirect protection
    class LoadDashboard,LoadUser,Analytics dashboard
```

---

## Auth Options Configuration

```typescript
// lib/auth.ts
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub;
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/signin",
  },
};
```

---

## Session Flow

| Step | Action |
|------|--------|
| 1 | User clicks "Sign In" |
| 2 | Redirect to Google OAuth |
| 3 | User grants permissions |
| 4 | Google returns tokens |
| 5 | NextAuth creates JWT session |
| 6 | Encrypted cookie stored |
| 7 | Session available in API/routes |

---

## Protected Routes

```typescript
// components/ProtectedRoute.tsx
export function ProtectedRoute({ children }) {
  const { data: session, status } = useSession();
  
  if (status === "loading") {
    return <LoadingSpinner />;
  }
  
  if (!session) {
    router.push("/auth/signin");
    return null;
  }
  
  return children;
}
```

---

## User States

| State | Access Level |
|-------|-------------|
| **Loading** | Show spinner |
| **Unauthenticated** | Redirect to `/auth/signin` |
| **Authenticated** | Full dashboard access |
| **Guest Mode** | Limited features |
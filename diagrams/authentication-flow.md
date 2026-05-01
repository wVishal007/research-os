# Authentication Flow

```mermaid
flowchart TD
    %% Entry Points
    subgraph Entry["Entry Points"]
        Landing[Landing Page]
        Guest[Continue as Guest]
    end

    %% Sign In Options
    subgraph SignIn["Sign In Options"]
        EmailPass[Email + Password]
        Google[Google OAuth]
    end

    %% Sign Up Flow
    subgraph SignUp["Sign Up Flow"]
        S1[User enters name, email, password]
        S2[Validate inputs]
        S3[Hash password with bcrypt]
        S4[Create user (isVerified: false)]
        S5[Generate 6-digit OTP]
        S6[Store OTP + 10min expiry]
        S7[Send OTP via email]
        S8[User enters OTP]
        S9[Verify OTP]
        S10[Update isVerified: true]
    end

    %% NextAuth
    subgraph NextAuth["NextAuth.js"]
        NA1[Credentials Provider]
        NA2[Google Provider]
        NA3[JWT Strategy]
        NA4[Session (30 days)]
    end

    %% Middleware
    subgraph Middleware["Route Protection"]
        M1[Check session]
        M2[Valid JWT?]
        M3[Allow]
        M4[Redirect /auth/signin]
    end

    %% Password Reset
    subgraph Reset["Password Reset"]
        R1[Forgot password]
        R2[Enter email]
        R3[Generate reset token]
        R4[Send reset email]
        R5[Click link]
        R6[Enter new password]
        R7[Hash new password]
        R8[Update in DB]
    end

    %% Dashboard Access
    subgraph Dashboard["Dashboard Access"]
        D1[Load dashboard]
        D2[Fetch user data]
        D3[Show user info]
    end

    %% Logout
    subgraph Logout["Logout"]
        L1[Click logout]
        L2[signOut()]
        L3[Clear session]
        L4[router.refresh()]
        L5[Redirect /]
    end

    %% Connections
    Landing -->|Click Sign In| SignIn
    Guest -->|Bypass| Dashboard
    
    SignIn -->|Email| EmailPass
    SignIn -->|Google| Google
    
    EmailPass -->|Register| SignUp
    Google -->|Register| SignUp
    
    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> S5
    S5 --> S6
    S6 --> S7
    S7 -->|Verify| S8
    S8 --> S9
    S9 -->|Success| S10
    
    EmailPass -->|Login| NA1
    Google -->|Login| NA2
    
    NA1 --> NA3
    NA2 --> NA3
    NA3 --> NA4
    
    NA4 -->|Protect| Middleware
    Middleware -->|Valid| D1
    Middleware -->|Invalid| R1
    
    D1 --> D2
    D2 --> D3
    
    R1 --> R2
    R2 --> R3
    R3 --> R4
    R4 --> R5
    R5 --> R6
    R6 --> R7
    R7 --> R8
    R8 -->|Done| SignIn
    
    D3 -->|Logout| L1
    L1 --> L2
    L2 --> L3
    L3 --> L4
    L4 --> L5
    L5 --> Landing

    %% Styling
    classDef entry fill:#cdf,stroke:#333
    classDef auth fill:#fcf,stroke:#333
    classDef signup fill:#cfc,stroke:#333
    classDef middleware fill:#fcc,stroke:#333
    classDef dashboard fill:#ccf,stroke:#333
    classDef reset fill:#cff,stroke:#333
    
    class Landing,Guest entry
    class EmailPass,Google,NA1,NA2,NA3,NA4 auth
    class S1,S2,S3,S4,S5,S6,S7,S8,S9,S10 signup
    class M1,M2,M3,M4 middleware
    class D1,D2,D3 dashboard
    class R1,R2,R3,R4,R5,R6,R7,R8 reset
```

---

## Authentication Options

| Method | Provider | Session | Verification |
|--------|----------|---------|--------------|
| **Email + Password** | Credentials | JWT | OTP via email |
| **Google OAuth** | Google | JWT | Auto |
| **Guest** | None | None | None |

---

## OTP Verification Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as /api/auth/signup
    participant DB as MongoDB
    participant SMTP as Email

    U->>FE: Enter name, email, password
    FE->>API: POST /signup
    
    API->>DB: Create user (isVerified: false)
    DB-->>API: User created
    
    API->>API: Generate 6-digit OTP
    API->>DB: Store OTP, 10min expiry
    DB-->>API: Saved
    
    API->>SMTP: Send OTP email
    SMTP-->>U: Email with OTP
    
    U->>FE: Enter OTP
    FE->>API: POST /verify {email, otp}
    
    API->>DB: Find user by email
    API->>API: Validate OTP + expiry
    
    alt Valid OTP
        API->>DB: Set isVerified: true
        DB-->>API: Updated
        API-->>FE: {success: true}
        FE->>FE: Redirect to signin
    else Invalid/Expired
        API-->>FE: {success: false, error}
        FE->>FE: Show error
    end
```

---

## Password Reset Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as /api/auth/forgot-password
    participant DB as MongoDB
    participant SMTP as Email

    U->>FE: Enter email
    FE->>API: POST /forgot-password
    
    API->>DB: Find user by email
    DB-->>API: User found
    
    API->>API: Generate reset token (crypto)
    API->>DB: Store token, 1hr expiry
    DB-->>API: Saved
    
    API->>SMTP: Send reset email
    SMTP-->>U: Email with link
    
    U->>FE: Click link /auth/reset-password?token=xxx
    FE->>FE: Show reset form
    
    U->>FE: Enter new password
    FE->>API: POST /reset-password {token, password}
    
    API->>DB: Validate token + expiry
    
    alt Valid Token
        API->>API: Hash new password (bcrypt)
        API->>DB: Update password, clear reset token
        DB-->>API: Updated
        API-->>FE: {success: true}
        FE->>FE: Redirect to signin
    else Invalid/Expired
        API-->>FE: {success: false, error}
    end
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
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const user = await validatePassword(credentials.email, credentials.password);
        if (!user.isVerified) throw new Error("NOT_VERIFIED");
        return user;
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
};
```

---

## Session Sync (Reactive UI)

```typescript
// Login
await signIn("credentials", { email, password, redirect: false });
router.refresh();  // Force UI sync
router.push("/dashboard");

// Logout
await signOut({ redirect: false });
router.refresh();
router.push("/auth/signin");
```

---

## Protected Routes

```typescript
// middleware.ts
import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    // Additional logic if needed
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*"],
};
```

---

## User States

| State | Access Level | Redirect |
|-------|--------------|----------|
| **Loading** | - | - |
| **Unauthenticated** | Public pages only | /auth/signin |
| **Authenticated** | Full dashboard | - |
| **Unverified** | Sign in, verify OTP | /auth/verify |
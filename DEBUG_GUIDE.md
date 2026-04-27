# ResearchOS - System Debug Guide

## Quick Reference

### Project Status

| Component | Status | Notes |
|----------|--------|-------|
| TypeScript | ✅ Clean | No errors |
| Auth | ✅ Fixed | Custom JWT |
| Email | ⚠️ Optional | Graceful fallback |
| Database | ✅ Connected | MongoDB |

---

## Common Errors & Fixes

### "window is not defined"

**Cause**: Using browser-only APIs (React hooks, signIn) in API routes

**Fix**: Use server-side auth (see `/api/auth/login`)

```typescript
// ❌ Wrong - in API route
import { signIn } from "next-auth/react";
await signIn("credentials", { ... });

// ✅ Correct - server-side
import bcrypt from "bcrypt";
const isValid = await bcrypt.compare(password, user.password);
const token = await signToken({ id: user.id });
```

---

### "Failed to send email: SSL"

**Cause**: Wrong email configuration

**Fix**: Set in `.env.local`:
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your@gmail.com
EMAIL_PASS=app-password
```

If not configured, signup works but skips verification.

---

### "MongoDB connection error"

**Cause**: Database not available

**Fix**: 
1. Ensure MongoDB is running
2. Check `MONGODB_URI` in `.env.local`

---

## API Routes Reference

### Auth Routes

| Route | Method | Input | Response |
|------|-------|-------|---------|
| `/api/auth/signup` | POST | name, email, password | { success, message } |
| `/api/auth/verify` | POST | email, otp | { success, message } |
| `/api/auth/login` | POST | email, password | { success, token } |
| `/api/auth/logout` | POST | - | { success } |
| `/api/auth/forgot-password` | POST | email | { success } |
| `/api/auth/reset-password` | POST | token, password | { success } |
| `/api/auth/resend-otp` | POST | email | { success } |

### Research Routes

| Route | Method | Auth | Notes |
|------|--------|-----|-------|
| `/api/research/stream` | GET | JWT | SSE |
| `/api/research/history` | GET | JWT | List |
| `/api/research/[id]` | GET | JWT | Single |

---

## Testing Commands

```bash
# Start dev server
npm run dev

# Test signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"test123"}'

# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

---

## File Quick Reference

### Changed Files (Recent)

| File | Change |
|------|--------|
| `lib/auth-jwt.ts` | NEW - JWT auth |
| `app/api/auth/login` | Fixed server-side auth |
| `app/api/auth/verify` | Removed browser imports |
| `lib/email.ts` | Better error handling |
| `lib/config.ts` | Config validation |

---

## Dependencies (Working)

```json
{
  "next": "14.1.0",
  "react": "18.2.0",
  "next-auth": "4.24.13",
  "mongodb": "6.3.0",
  "jose": "included via next-auth",
  "bcrypt": "password hashing"
}
```

---

*Updated: 2026-04-27*
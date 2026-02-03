# Authentication & Supabase Security

This document explains how user authentication works in Project Valluge, including the login flow, password hashing, session management, and data protection.

---

## 🔐 Overview

Project Valluge uses **Supabase Auth** for all authentication. This is a managed service built on top of PostgreSQL that handles:
- User registration and email verification
- Secure password hashing (bcrypt)
- Session management via JWTs
- Row Level Security (RLS) for data isolation

---

## 🔄 Authentication Flow

### Registration Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Supabase Auth
    participant Email Provider

    User->>Frontend: Enter name, email, password
    Frontend->>Supabase Auth: signUp({ email, password, data: { full_name } })
    Supabase Auth->>Supabase Auth: Hash password with bcrypt
    Supabase Auth->>Supabase Auth: Create user in auth.users
    Supabase Auth->>Email Provider: Send OTP to user's email
    Email Provider->>User: Receive 6-digit OTP
    User->>Frontend: Enter OTP code
    Frontend->>Supabase Auth: verifyOtp({ email, token, type: 'signup' })
    Supabase Auth->>Frontend: Return session (JWT)
    Frontend->>User: Redirect to /auth/login
```

**Key Code** (`frontend/app/auth/register/page.tsx`):
```typescript
// Step 1: Register user
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: { full_name: name }, // Stored in user_metadata
  },
});

// Step 2: Verify OTP
const { data, error } = await supabase.auth.verifyOtp({
  email,
  token: otp,
  type: 'signup'
});
```

---

### Login Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Supabase Auth
    participant Database

    User->>Frontend: Enter email & password
    Frontend->>Supabase Auth: signInWithPassword({ email, password })
    Supabase Auth->>Supabase Auth: Fetch user from auth.users
    Supabase Auth->>Supabase Auth: Compare bcrypt hash
    alt Password Match
        Supabase Auth->>Frontend: Return session (access_token, refresh_token)
        Frontend->>Frontend: Store tokens in cookies/localStorage
        Frontend->>User: Redirect to /home
    else Password Mismatch
        Supabase Auth->>Frontend: Return error
        Frontend->>User: Show "Invalid credentials"
    end
```

**Key Code** (`frontend/app/auth/login/page.tsx`):
```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password,
});

if (data.user) {
  router.push("/home");
}
```

---

## 🔑 Password Security

### How Supabase Hashes Passwords

Supabase uses **bcrypt** with a cost factor of 10 by default. This means:

1. **Your password is NEVER stored in plain text.** It's converted to a one-way hash.
2. **Salt is automatically added.** Each password has unique randomness, so two users with the same password have different hashes.
3. **It's slow on purpose.** bcrypt is designed to be computationally expensive, making brute-force attacks impractical.

**Example of what's stored:**
```
$2a$10$N9qo8uLOickgx2ZMRZoMy...  (60 characters)
```
- `$2a$` = bcrypt algorithm version
- `10$` = cost factor (2^10 = 1024 hashing rounds)
- Rest = salt + hashed password

> [!IMPORTANT]
> The plaintext password **never leaves the user's browser** unencrypted. The Supabase JS client sends it over HTTPS, and Supabase hashes it server-side.

---

## 🎫 Session Management (JWTs)

After login, Supabase returns a **JSON Web Token (JWT)** called `access_token`.

### How it works:

1. The JWT is stored in the browser (localStorage or cookies).
2. Every API request to Supabase includes this token in the `Authorization` header.
3. Supabase verifies the token signature without a database lookup (stateless).
4. The token expires after 1 hour by default. Supabase auto-refreshes it using a `refresh_token`.

### Checking the Current User

```typescript
const { data: { user } } = await supabase.auth.getUser();

if (user) {
  console.log("Logged in as:", user.email);
} else {
  console.log("Not authenticated");
}
```

---

## 🛡️ Data Protection with Row Level Security (RLS)

Supabase uses **Row Level Security** to ensure users can only access their own data. This is enforced at the **database level**, not the application level.

### Example Policy

**Ensure users can only read their own items:**
```sql
CREATE POLICY "Users can only see their own items"
ON items FOR SELECT
USING (auth.uid() = user_id);
```

**Ensure users can only insert items for themselves:**
```sql
CREATE POLICY "Users can only insert their own items"
ON items FOR INSERT
WITH CHECK (auth.uid() = user_id);
```

### Why this matters:
Even if someone bypasses the frontend, they cannot access another user's data because the database itself rejects unauthorized queries.

---

## 📁 Key Files

| File | Purpose |
|---|---|
| `frontend/lib/supabase.ts` | Initializes the Supabase client using environment variables. |
| `frontend/app/auth/login/page.tsx` | Login page with `signInWithPassword()`. |
| `frontend/app/auth/register/page.tsx` | Registration with `signUp()` and OTP verification. |
| `.env.local` | Stores `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. |

---

## 🛠️ Troubleshooting

| Issue | Likely Cause | Solution |
|---|---|---|
| "Invalid login credentials" | Wrong email or password | Double-check credentials; use "Forgot Password" if needed. |
| Email not received | Spam filter or Supabase rate limit | Check spam folder; wait a few minutes if rate limited. |
| OTP expired | Code is only valid for 5 minutes | Request a new OTP by re-submitting registration. |
| Session suddenly invalid | JWT expired while offline | `supabase.auth.refreshSession()` is called automatically; check network. |

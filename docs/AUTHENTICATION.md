# NOVA Authentication Architecture & Supabase Auth Integration

## 1. Authentication Architecture

NOVA uses **Supabase Auth** as the single source of truth for user authentication.

- **Frontend Auth Context**: `AuthProvider` (`src/context/AuthContext.tsx`) manages session state, user identity, profile details, and loading states.
- **Client Library**: `@supabase/supabase-js` instantiated in `src/lib/supabase.ts` using `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Security Rule**: Service role keys (`SUPABASE_SERVICE_ROLE_KEY`) are strictly prohibited in browser code. Passwords are never stored in `localStorage`, `sessionStorage`, or React state.

---

## 2. Session Lifecycle & Initialization

1. **Startup**: On application launch, `AuthProvider` retrieves the current session via `supabase.auth.getSession()`.
2. **State Synchronization**: Subscribes to authentication changes via `supabase.auth.onAuthStateChange()`.
3. **Cleanup**: Unsubscribes cleanly on component unmount.
4. **Token Refresh**: Handled automatically by the Supabase client SDK.

---

## 3. Signup & Login Flows

- **Sign-Up**: Users register with email and password via `supabase.auth.signUp()`. The database trigger (`on_auth_user_created`) automatically provisions a corresponding row in the `profiles` table with `role = 'customer'`.
- **Sign-In**: Users authenticate with email and password via `supabase.auth.signInWithPassword()`.
- **Sign-Out**: Terminated securely via `supabase.auth.signOut()`, clearing all client auth state.

---

## 4. Customer & Admin Authorization

- **Database Authority**: Authorization is enforced at the PostgreSQL level via Row Level Security (RLS) policies and the `public.is_admin()` SQL helper function.
- **Frontend Guarding**: 
  - `ProtectedRoute` guards customer-only routes (`/account`, `/checkout`).
  - `AdminRoute` guards administrative routes (`/admin/*`) by verifying both frontend profile role and database RLS.

---

## 5. Mock Fallback Mode

When Supabase environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) are not configured, NOVA gracefully enters **Mock Preview Mode**:
- Allows instant simulation of both customer and admin experiences for UI testing and evaluation.
- Clearly distinguished from production Supabase authentication.

---

## 6. Security Audit Confirmation

- No service-role key in frontend code: **Confirmed**
- No passwords in localStorage: **Confirmed**
- No hardcoded admin email: **Confirmed**
- No localStorage admin privilege: **Confirmed**
- No custom JWT verification: **Confirmed**
- No client-side privilege escalation: **Confirmed** (protected by `prevent_role_escalation()` trigger)
- No authentication bypass: **Confirmed**

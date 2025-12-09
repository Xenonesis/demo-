# Authentication Navigation Guide

## Overview
This guide explains how to navigate through the authentication system in the app.

## 🗺️ Navigation Map

```
App Start
    ↓
/onboarding (Welcome Screen)
    ↓
    ├─→ "Get Started" → Onboarding Flow → Profile Setup → /(tabs)
    │
    └─→ "Already have an account? Sign in" → /(auth)/login
            ↓
            ├─→ "Sign Up" → /(auth)/signup
            │       ↓
            │       ├─→ "Sign In" → /(auth)/login
            │       └─→ Success → /onboarding (Complete Profile)
            │
            ├─→ "Forgot password?" → /(auth)/forgot-password
            │       └─→ "Back to Login" → /(auth)/login
            │
            └─→ Success → /(tabs) (Main App)
```

## 📱 Screen Paths

### Authentication Screens
| Screen | Path | Description |
|--------|------|-------------|
| Welcome | `/onboarding` | First screen users see |
| Login | `/(auth)/login` | Email/password login |
| Signup | `/(auth)/signup` | Create new account |
| Forgot Password | `/(auth)/forgot-password` | Reset password |

### Navigation Between Screens

#### From Welcome Screen (`/onboarding`)
- **Get Started** → Begins onboarding flow
- **Already have an account? Sign in** → `/(auth)/login`

#### From Login Screen (`/(auth)/login`)
- **Sign Up** → `/(auth)/signup`
- **Forgot password?** → `/(auth)/forgot-password`
- **Successful login** → `/(tabs)` (automatically)

#### From Signup Screen (`/(auth)/signup`)
- **Sign In** → `/(auth)/login`
- **Successful signup** → `/onboarding` (to complete profile)

#### From Forgot Password (`/(auth)/forgot-password`)
- **Back to Login** → `/(auth)/login`

## 🎯 How to Access Signup Page

### Method 1: From Welcome Screen
1. Launch the app
2. You'll see the welcome screen
3. Tap **"Already have an account? Sign in"**
4. On the login screen, tap **"Sign Up"** at the bottom
5. You're now on the signup page! 🎉

### Method 2: Direct Navigation (Development)
```typescript
router.push('/(auth)/signup');
```

## 🔄 Complete User Flows

### New User Flow
```
1. App opens → Welcome Screen
2. Tap "Get Started"
3. Complete onboarding (identity, interests, etc.)
4. Create account on final step
5. Redirected to main app
```

### Existing User Flow
```
1. App opens → Welcome Screen
2. Tap "Already have an account? Sign in"
3. Enter credentials
4. Tap "Sign In"
5. Redirected to main app
```

### Forgot Password Flow
```
1. On login screen
2. Tap "Forgot password?"
3. Enter email address
4. Tap "Send Reset Link"
5. Check email for reset link
6. Click link → Reset password
7. Tap "Back to Login"
8. Sign in with new password
```

### Alternative Signup Flow
```
1. App opens → Welcome Screen
2. Tap "Already have an account? Sign in"
3. On login screen, tap "Sign Up"
4. Fill in signup form with validation
5. Tap "Create Account"
6. Complete remaining onboarding
7. Redirected to main app
```

## 🛠️ Developer Notes

### Router Methods Used
- `router.push()` - Adds to navigation stack (can go back)
- `router.replace()` - Replaces current screen (no back)

### Protected Routes
- `/(tabs)/*` - Requires authentication
- `/(auth)/*` - Public access
- `/onboarding/*` - Public access

### Navigation Guards
The `AuthContext` automatically redirects:
- Unauthenticated users trying to access `/(tabs)` → `/onboarding`
- Authenticated users on auth screens → `/(tabs)`

### File Structure
```
app/
├── (auth)/
│   ├── _layout.tsx
│   ├── login.tsx        ← Enhanced login
│   ├── signup.tsx       ← Enhanced signup
│   └── forgot-password.tsx ← Enhanced forgot password
├── onboarding/
│   ├── index.tsx        ← Welcome screen
│   └── ...              ← Onboarding flow
└── (tabs)/
    └── ...              ← Main app (protected)
```

## 🐛 Troubleshooting

### Can't Find Signup Page
**Problem**: Clicking "Sign Up" doesn't work  
**Solution**: Make sure you're on the login screen first
- Path should be: Welcome → Login → Signup

### Navigation Not Working
**Problem**: Routes lead to 404  
**Solution**: Always use full paths with groups:
- ✅ `/(auth)/signup`
- ❌ `/signup`

### Back Button Not Working
**Problem**: Can't go back to previous screen  
**Solution**: Use `router.push()` instead of `router.replace()`

### Stuck in Auth Loop
**Problem**: Keep getting redirected  
**Solution**: Check `AuthContext` - might be session issue
- Clear app data
- Log out and log back in

## 📝 Code Examples

### Navigate to Signup
```typescript
import { useRouter } from 'expo-router';

const router = useRouter();

// From any screen:
router.push('/(auth)/signup');
```

### Navigate to Login
```typescript
router.push('/(auth)/login');
```

### Check Current Route
```typescript
import { useSegments } from 'expo-router';

const segments = useSegments();
console.log('Current route:', segments);
// Output: ['(auth)', 'signup']
```

### Conditional Navigation
```typescript
const { user } = useAuth();

if (user) {
  router.replace('/(tabs)');
} else {
  router.replace('/(auth)/login');
}
```

## ✅ Testing Checklist

- [ ] Can access signup from login screen
- [ ] Can return to login from signup
- [ ] Signup form validates inputs
- [ ] Successful signup redirects properly
- [ ] Login redirects to main app
- [ ] Forgot password link works
- [ ] Back buttons work correctly
- [ ] Deep links work (if implemented)
- [ ] Navigation persists on app restart

---

**Last Updated**: December 2024  
**Related Docs**: 
- [Authentication Improvements](./authentication-improvements.md)
- [Development Guide](./development-guide.md)

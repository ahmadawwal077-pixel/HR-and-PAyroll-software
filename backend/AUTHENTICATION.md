# Authentication Flow Documentation

## Overview

The HR Payroll application implements a complete, production-ready authentication system with the following features:

1. **User Registration** - Creates both User and Company in a single transaction
2. **JWT-based Login** - Generates secure tokens with company isolation
3. **Token Blacklisting** - Logs out users by invalidating tokens
4. **Password Reset** - Email-based flow with secure token verification
5. **Password Change** - Authenticated users can change their own password
6. **Multi-tenancy** - Every request validates company_id in token
7. **Role-based Access** - Users have roles (SUPER_ADMIN, COMPANY_ADMIN, MANAGER, EMPLOYEE)

---

## API Endpoints

### Authentication Endpoints

#### 1. Register New Company & Admin User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "admin@company.com",
  "password": "SecurePassword123",
  "companyName": "Acme Corporation"
}

Response (201 Created):
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@company.com",
    "role": "COMPANY_ADMIN",
    "company": "507f1f77bcf86cd799439012"
  }
}
```

#### 2. Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "SecurePassword123"
}

Response (200 OK):
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@company.com",
    "role": "COMPANY_ADMIN",
    "company": "507f1f77bcf86cd799439012"
  }
}
```

#### 3. Get Current User Profile
```
GET /api/auth/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response (200 OK):
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "admin@company.com",
    "role": "COMPANY_ADMIN",
    "company": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Acme Corporation",
      "address": "...",
      "settings": {...}
    },
    "isActive": true,
    "lastLogin": "2026-02-08T10:30:00Z",
    "createdAt": "2026-02-08T09:00:00Z"
  }
}
```

#### 4. Logout (Blacklist Token)
```
POST /api/auth/logout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

Response (200 OK):
{
  "success": true,
  "message": "Logout successful"
}
```

### Password Management Endpoints

#### 5. Request Password Reset
```
POST /api/auth/password/request-reset
OR
POST /api/password/request
Content-Type: application/json

{
  "email": "admin@company.com"
}

Response (200 OK):
{
  "success": true,
  "message": "If email exists, password reset link has been sent",
  // In development mode only:
  "resetUrl": "http://localhost:3000/reset-password?token=abc123...&email=admin@company.com"
}

Email Content (Simulated or Sent):
Subject: Password Reset Request - HR Payroll System
Body: Contains clickable link with 1-hour expiration
```

#### 6. Reset Password with Token
```
POST /api/auth/password/reset
OR
POST /api/password/reset
Content-Type: application/json

{
  "email": "admin@company.com",
  "token": "abc123def456...",
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}

Response (200 OK):
{
  "success": true,
  "message": "Password has been reset successfully. Please login with your new password."
}
```

#### 7. Change Password (Authenticated User)
```
POST /api/auth/password/change
OR
POST /api/password/change
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456",
  "confirmPassword": "NewPassword456"
}

Response (200 OK):
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## Security Features

### 1. Token Blacklisting
- When users logout, their JWT token is added to a blacklist
- Tokens remain in blacklist until expiration (7 days)
- Automatic cleanup job runs every 5 minutes
- Prevents token reuse after logout

```typescript
// Token is checked on every authenticated request
if (tokenBlacklist.isBlacklisted(token)) {
  return 401 Unauthorized; // Token revoked
}
```

### 2. Company Isolation (Multi-tenancy)
- Every user authentication includes company_id in token payload
- Every request verifies token's company_id matches user's company
- Prevents users from accessing data of other companies

```typescript
// Middleware validation
if (decoded.company !== user.company._id.toString()) {
  return 403 Company access violation;
}
```

### 3. Password Security
- Passwords are hashed with bcryptjs (10 salt rounds)
- Reset tokens are hashed before storing in database
- Reset tokens expire after 1 hour
- Users must verify old password to change it

### 4. Email-based Password Reset
- Secure token generation using crypto.randomBytes(32)
- Tokens hashed before storage
- 1-hour expiration time
- Email simulation for development (no SMTP config needed)
- HTML and plain text email templates

### 5. Active User Check
- Inactive users cannot login
- Tokens from inactive users are rejected
- Admins can deactivate user accounts

---

## Token Structure

JWT tokens contain the following payload:

```json
{
  "id": "507f1f77bcf86cd799439011",
  "role": "COMPANY_ADMIN",
  "company": "507f1f77bcf86cd799439012",
  "iat": 1707400800,
  "exp": 1708005600
}
```

**Token Lifespan:** 7 days  
**Algorithm:** HS256  
**Storage:** Frontend localStorage or session


---

## Development & Testing

### Email Simulation Mode

In development (when `EMAIL_USER` is not configured), the system simulates sending emails:

1. **Console Output** - Email content is logged to console with visual separator
2. **File Logging** - Emails logged to `logs/app.log`
3. **Reset URLs** - In development mode, `resetUrl` is returned in API response for easy testing

**Example Console Output:**
```
============================================================
📧 EMAIL SIMULATION
============================================================
To: user@example.com
Subject: Password Reset Request - HR Payroll System
------------------------------------------------------------
Hello John Doe,

You requested a password reset for your HR Payroll account.

Click the link below to reset your password (valid for 1 hour):
http://localhost:3000/reset-password?token=abc123...&email=user@example.com

If you did not request this, please ignore this email.

Best regards,
HR Payroll Team
============================================================
```

### Production Email Configuration

Set these environment variables to enable real email sending:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@hrpayroll.com
```

---

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "success": false,
  "message": "Email is required"
}
```

#### 401 Unauthorized
```json
{
  "success": false,
  "message": "Invalid email or password"
}
```

#### 403 Forbidden
```json
{
  "success": false,
  "message": "Company access violation"
}
```

#### 409 Conflict
```json
{
  "success": false,
  "message": "Email already registered"
}
```

#### 500 Server Error
```json
{
  "success": false,
  "message": "Server error during registration"
}
```

---

## Test Scenarios

### Scenario 1: Complete User Registration Flow
1. POST `/api/auth/register` with new user details
2. Verify user and company created in database
3. Verify JWT token is valid
4. Verify token contains correct company_id

### Scenario 2: Login Flow
1. Register user first
2. POST `/api/auth/login` with credentials
3. Verify token is returned
4. Use token to access protected endpoints
5. Verify user data is correct

### Scenario 3: Logout Flow
1. Login to get token
2. POST `/api/auth/logout` with token
3. Attempt to use same token on protected endpoint
4. Verify 401 Unauthorized response
5. Verify token is in blacklist

### Scenario 4: Password Reset Flow
1. POST `/api/auth/password/request-reset` with email
2. Check console/logs for reset link
3. Extract token from reset URL
4. POST `/api/auth/password/reset` with token and new password
5. Login with new password
6. Verify login works with new password

### Scenario 5: Change Password Flow
1. Login to get token
2. POST `/api/auth/password/change` with current and new password
3. Logout
4. Login with new password
5. Verify login succeeds

### Scenario 6: Multi-tenancy Isolation
1. Register company1 with user1
2. Register company2 with user2
3. Login user1, get token with company1 ID
4. Try to access company2 data with user1's token
5. Verify 403 Forbidden response (company access violation)

### Scenario 7: Token Blacklist Cleanup
1. Wait for automatic cleanup job (every 5 minutes)
2. Monitor that old expired tokens are removed
3. Verify blacklist size decreases over time

### Scenario 8: Inactive User
1. Register user
2. Manually set user.isActive = false in database
3. Attempt to login with that user
4. Verify 403 Forbidden response
5. Attempt to use old valid token
6. Verify 403 Forbidden response

---

## Frontend Integration

### Using the Authentication API

```typescript
// Login
const response = await client.post('/api/auth/login', {
  email: 'user@company.com',
  password: 'password123'
});

// Store token and user context
setAuth(response.data.user, response.data.token);

// Logout
await client.post('/api/auth/logout');

// Request password reset
await client.post('/api/auth/password/request-reset', {
  email: 'user@company.com'
});

// Reset password with token
await client.post('/api/auth/password/reset', {
  email: 'user@company.com',
  token: urlParams.token,
  password: newPassword,
  confirmPassword: newPassword
});

// Change password
await client.post('/api/auth/password/change', {
  currentPassword: currentPass,
  newPassword: newPass,
  confirmPassword: newPass
});
```

### Axios Interceptor (Auto JWT Injection)

```typescript
// client.ts automatically adds Authorization header
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## Architecture Diagram

```
┌─────────────────┐
│   Frontend      │
│ (React + Auth   │
│   Context)      │
└────────┬────────┘
         │
    POST /api/auth/register, /login, /logout
    POST /api/auth/password/*
         │
┌────────▼──────────────────────────────────┐
│         Express Server                      │
├─────────────────────────────────────────────┤
│  Routes:                                    │
│  - auth.ts (register, login, logout, etc)  │
│  - password.ts (reset, change)             │
├─────────────────────────────────────────────┤
│  Middleware:                                │
│  - authenticate (verify JWT + blacklist)   │
│  - authorize (check roles)                 │
│  - errorHandler                            │
├─────────────────────────────────────────────┤
│  Controllers:                               │
│  - authController (business logic)         │
│  - passwordController (email + reset)      │
├─────────────────────────────────────────────┤
│  Services:                                  │
│  - tokenBlacklist (manage revoked tokens)  │
│  - logger (Winston)                        │
│  - email (Nodemailer or simulation)        │
└────────┬──────────────────────────────────┘
         │
┌────────▼──────────────────────────────────┐
│      MongoDB Database                       │
├─────────────────────────────────────────────┤
│  Collections:                               │
│  - users (email, password hash, roles)    │
│  - companies (isolation boundary)          │
│  - employees                               │
│  - departments                             │
└─────────────────────────────────────────────┘
```

---

## Environment Variables

```env
# JWT Configuration
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRY=7d

# Database
MONGO_URI=mongodb://localhost:27017/hrpayroll

# Server
PORT=5000
NODE_ENV=development

# Frontend
FRONTEND_URL=http://localhost:3000

# Email (Optional - for production)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-app-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@hrpayroll.com

# Logging
LOG_LEVEL=info
```

---

## Security Checklist

- [ ] JWT_SECRET is strong and unique in production
- [ ] HTTPS is enforced in production
- [ ] CORS is restricted to authorized frontend domains
- [ ] Password minimum length is enforced (6 characters)
- [ ] Password reset tokens expire after 1 hour
- [ ] Tokens are blacklisted on logout
- [ ] MongoDB has user authentication enabled
- [ ] Database backups are configured
- [ ] Email credentials are never logged
- [ ] Company isolation is enforced at database level
- [ ] Inactive users cannot access system
- [ ] Rate limiting is implemented for login/reset endpoints
- [ ] HTTPS cookies for token storage (SameSite attribute)

---

## Troubleshooting

### Token Expired Error
- Tokens expire after 7 days
- User must login again to get new token
- Frontend should redirect to /login when 401 received

### Company Mismatch Error
- User token contains different company_id than user's actual company
- Usually indicates database inconsistency
- Logout and login again

### Email Not Sending
- In development, emails are simulated to console/logs
- Check `logs/app.log` for simulated email content
- In production, verify SMTP credentials in `.env`
- Check email provider (Gmail requires "App Passwords" for 2FA accounts)

### Token Blacklist Growing
- Automatic cleanup runs every 5 minutes
- Tokens only stay until expiration (7 days)
- If blacklist > 10K tokens, consider Redis implementation

---

## Future Enhancements

1. **Redis Integration** - Replace in-memory blacklist with Redis for distributed systems
2. **Two-Factor Authentication** - Add 2FA for enhanced security
3. **OAuth2/Google Login** - Allow social login
4. **Refresh Tokens** - Separate short-lived access and long-lived refresh tokens
5. **Session Management** - Track active sessions per user
6. **IP Whitelisting** - Restrict access by IP address
7. **Audit Logs** - Log all login attempts and password changes
8. **Rate Limiting** - Limit login attempts and password reset requests

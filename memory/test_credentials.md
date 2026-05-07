# Test Credentials — Solar Referral App

## Admin
- Email: `admin@solar.com`
- Password: `admin123`
- Role: `admin`
- Referral code: `ADMIN-C0BX`

## Test User (referred by admin)
- Email: `user1@solar.com`
- Password: `user1234`
- Role: `user`

## Notes
- These are seeded via the public `/api/auth/register` endpoint during initial setup.
- JWT token is returned on login and stored by frontend in localStorage as `token`.
- Admin can access `/admin` routes; user can access `/user-portal` routes.

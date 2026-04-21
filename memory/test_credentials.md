# Test Credentials - Kirtan's Salon

## Admin Account
- **Phone:** 8830002443
- **Password:** kirtan@admin123
- **Role:** admin

## Test Customer Account
- **Phone:** 9999888877
- **Password:** test123
- **Role:** customer

## Auth Endpoints
- POST /api/auth/signup — `{name, phone, password, email?, gender?}`
- POST /api/auth/login — `{phone, password}`
- GET /api/auth/me — Bearer token
- PUT /api/auth/profile — Bearer token + `{name?, email?, gender?}`

## Key Endpoints
- GET /api/services?gender=Men|Women
- GET /api/barbers
- POST /api/bookings — `{gender, service_ids[], barber_id?}` (auth required)
- POST /api/payments/fake — `{token_id}` (auth required)
- GET /api/tokens/queue
- GET /api/tokens/my (auth required)
- PUT /api/tokens/{id}/status — `{status}`
- POST /api/feedback — `{customer_name, customer_phone, barber_id?, rating, comment}`
- GET /api/admin/stats
- GET /api/admin/customers
- GET /api/admin/barber-stats/{barber_id}
- GET /api/shop-settings

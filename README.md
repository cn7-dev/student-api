# Student API
Run npm ci, npm run build and npm start. Default port 3001. Run npm test with an isolated development database.
Set MONGODB_URI and a random JWT_SECRET in .env for MongoDB. Without MongoDB a private Vercel Blob store works for small demos. Local development falls back to .data with a temporary signing key. Use sample records only.
POST /api/auth/register or /api/auth/login with email and password. POST /api/auth/refresh accepts refreshToken. Send the access token as Bearer authorization.
GET and POST /api/students list and create records. GET, PUT, PATCH and DELETE /api/students/:id manage a record. Lists accept page, limit, search and sort=marks. Each account has independent unique emails and roll numbers. Marks sorting uses the average score. GET /health checks the server.

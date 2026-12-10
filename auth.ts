import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { authConfig } from './auth.config';
import { connectDB } from './src/lib/db';
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLoginAttempt,
} from './src/lib/rate-limit';
import { loginSchema } from './src/lib/validation';
import { AdminUser } from './src/models/AdminUser';

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: process.env.AUTH_SECRET || runtimeFallbackSecret,
  trustHost: true,
  logger: {
    error(error) {
      if (error.name === 'CredentialsSignin') return;
      console.error('[auth][error]', error.message);
    },
  },
  providers: [
    Credentials({
      name: 'Admin Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();
        const forwardedFor = request?.headers?.get('x-forwarded-for') ?? 'local';
        const clientIp = forwardedFor.split(',')[0]?.trim() || 'local';
        const rateKey = `${clientIp}:${email}`;

        const limit = checkLoginRateLimit(rateKey);
        if (!limit.allowed) {
          throw new Error(`RATE_LIMITED:${limit.retryAfterSeconds}`);
        }

        try {
          await connectDB();
          const admin = await AdminUser.findOne({ email }).lean();
          if (!admin) {
            recordFailedLoginAttempt(rateKey);
            return null;
          }

          const isValid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
          if (!isValid) {
            recordFailedLoginAttempt(rateKey);
            return null;
          }

          clearLoginRateLimit(rateKey);
          return {
            id: admin._id.toString(),
            email: admin.email,
            name: admin.name,
          };
        } catch (err) {
          console.error('[auth][authorize] error:', err);
          return null;
        }
      },
    }),
  ],
});

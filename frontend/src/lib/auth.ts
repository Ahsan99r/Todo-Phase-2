import { betterAuth } from "better-auth";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const auth = betterAuth({
  database: pool,
  user: {
    modelName: "user", 
    fields: {
      emailVerified: "email_verified",
      createdAt: "created_at",
      updatedAt: "updated_at"
    }
  },
  session: {
      modelName: "session",
      fields: {
          expiresAt: "expires_at",
          createdAt: "created_at",
          updatedAt: "updated_at",
          ipAddress: "ip_address",
          userAgent: "user_agent",
          userId: "user_id"
      }
  },
  account: {
      modelName: "account",
      fields: {
          accountId: "account_id",
          providerId: "provider_id",
          userId: "user_id",
          accessToken: "access_token",
          refreshToken: "refresh_token",
          idToken: "id_token",
          accessTokenExpiresAt: "access_token_expires_at",
          refreshTokenExpiresAt: "refresh_token_expires_at",
          createdAt: "created_at",
          updatedAt: "updated_at"
      }
  },
  verification: {
      modelName: "verification",
      fields: {
          expiresAt: "expires_at",
          createdAt: "created_at",
          updatedAt: "updated_at"
      }
  },
  plugins: [],
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    cookie: {
        secure: false, // Force false for localhost debugging
        sameSite: "lax",
    }
  }
});
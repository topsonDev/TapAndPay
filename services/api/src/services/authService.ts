import jwt from 'jsonwebtoken';
import { db } from '../lib/db';
import { logger } from '../lib/logger';

interface GooglePayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

export class AuthService {
  async googleSignIn(idToken: string) {
    // Verify Google ID token
    const payload = await this.verifyGoogleToken(idToken);

    // Upsert user
    const rows = await db.query<{
      id: string;
      email: string;
      stellar_address: string;
    }>(
      `INSERT INTO users (google_id, email, name, picture)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (google_id) DO UPDATE SET email = EXCLUDED.email
       RETURNING id, email, stellar_address`,
      [payload.sub, payload.email, payload.name, payload.picture ?? null]
    );

    const user = rows[0];

    if (!user.stellar_address) {
      // New user — provision a custodial Stellar keypair
      // TODO: integrate with key management service
      logger.info(`New user provisioned: ${user.id}`);
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, stellarAddress: user.stellar_address },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' }
    );

    return { accessToken, user };
  }

  async refreshToken(refreshToken: string) {
    const payload = jwt.verify(refreshToken, process.env.JWT_SECRET!) as {
      id: string;
      email: string;
      stellarAddress: string;
    };

    const accessToken = jwt.sign(
      { id: payload.id, email: payload.email, stellarAddress: payload.stellarAddress },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' }
    );

    return { accessToken };
  }

  private async verifyGoogleToken(idToken: string): Promise<GooglePayload> {
    // In production, use google-auth-library to verify the token signature
    // For now, decode without verification (replace before production)
    const parts = idToken.split('.');
    if (parts.length !== 3) throw new Error('Invalid Google ID token');
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
    return payload as GooglePayload;
  }
}

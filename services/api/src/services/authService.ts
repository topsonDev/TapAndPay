import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { db } from '../lib/db';
import { logger } from '../lib/logger';
import { provisionWallet, fundAccount } from './walletProvisioning';

interface GooglePayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export class AuthService {
  async googleSignIn(idToken: string) {
    // Verify the Google ID token signature + audience.
    const payload = await this.verifyGoogleToken(idToken);

    // Upsert user.
    const rows = await db.query<{
      id: string;
      email: string;
      stellar_address: string | null;
    }>(
      `INSERT INTO users (google_id, email, name, picture)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (google_id) DO UPDATE SET email = EXCLUDED.email
       RETURNING id, email, stellar_address`,
      [payload.sub, payload.email, payload.name, payload.picture ?? null]
    );

    let user = rows[0];

    if (!user.stellar_address) {
      // New user (or one provisioned before wallets existed) — mint a custodial
      // keypair, encrypt the secret at rest, and store the public address.
      const wallet = provisionWallet();
      const updated = await db.query<{
        id: string;
        email: string;
        stellar_address: string | null;
      }>(
        `UPDATE users
           SET stellar_address = $1, encrypted_secret = $2, updated_at = NOW()
         WHERE id = $3
         RETURNING id, email, stellar_address`,
        [wallet.publicKey, wallet.encryptedSecret, user.id]
      );
      user = updated[0];

      // Fire-and-forget funding so a slow friendbot doesn't block signup.
      // TODO(funding): move to a durable job queue with retries.
      void fundAccount(wallet.publicKey);
      logger.info(`New user provisioned: ${user.id} (${wallet.publicKey})`);
    }

    const accessToken = this.signAccessToken({
      id: user.id,
      email: user.email,
      stellarAddress: user.stellar_address ?? '',
    });

    return { accessToken, user };
  }

  async refreshToken(refreshToken: string) {
    const payload = jwt.verify(refreshToken, process.env.JWT_SECRET!) as {
      id: string;
      email: string;
      stellarAddress: string;
    };

    const accessToken = this.signAccessToken({
      id: payload.id,
      email: payload.email,
      stellarAddress: payload.stellarAddress,
    });

    return { accessToken };
  }

  private signAccessToken(claims: {
    id: string;
    email: string;
    stellarAddress: string;
  }): string {
    return jwt.sign(claims, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    });
  }

  private async verifyGoogleToken(idToken: string): Promise<GooglePayload> {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      throw new Error('GOOGLE_CLIENT_ID is not configured');
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: clientId,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.sub || !payload.email) {
      throw new Error('Invalid Google ID token');
    }
    if (payload.email_verified === false) {
      throw new Error('Google email is not verified');
    }

    return {
      sub: payload.sub,
      email: payload.email,
      name: payload.name ?? payload.email,
      picture: payload.picture,
    };
  }
}

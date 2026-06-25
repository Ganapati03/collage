import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

// Define the shape of our JWT payload
export interface SessionPayload {
  userId: string;
  email: string;
  role: 'student' | 'alumni' | 'officer';
  [key: string]: any;
}

const secretKey = process.env.JWT_SECRET;
// The key needs to be a Uint8Array for jose
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload: SessionPayload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h') // 24 hours expiration
    .sign(key);
}

export async function decrypt(input: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(input, key, {
    algorithms: ['HS256'],
  });
  return payload as SessionPayload;
}

export async function verifyAuth() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('session')?.value;
    
    if (!token) return null;
    
    return await decrypt(token);
  } catch (error) {
    return null;
  }
}

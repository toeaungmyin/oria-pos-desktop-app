import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

/** bcrypt hashes are 60 chars and start with the $2 algorithm identifier. */
const BCRYPT_HASH_PATTERN = /^\$2[aby]?\$\d{2}\$/

/** Hashes a plaintext password using bcrypt. Never store plaintext. */
export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

/** Verifies a plaintext password against a stored bcrypt hash. */
export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  if (!isHashed(hash)) {
    return false
  }

  return bcrypt.compare(plain, hash)
}

/** Guards against accidentally treating a plaintext value as a hash. */
export function isHashed(value: string): boolean {
  return BCRYPT_HASH_PATTERN.test(value)
}

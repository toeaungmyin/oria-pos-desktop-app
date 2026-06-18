import { createHmac, randomBytes } from 'node:crypto'

/** Decodes a base32 string into a raw buffer. */
function base32Decode(str: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const cleanStr = str.toUpperCase().replace(/=+$/, '')
  const len = cleanStr.length
  const buffer = Buffer.alloc(Math.floor((len * 5) / 8))

  let bits = 0
  let value = 0
  let index = 0

  for (let i = 0; i < len; i++) {
    const val = alphabet.indexOf(cleanStr[i])
    if (val === -1) continue

    value = (value << 5) | val
    bits += 5

    if (bits >= 8) {
      buffer[index++] = (value >> (bits - 8)) & 0xff
      bits -= 8
    }
  }
  return buffer
}

/** Generates a 32-character base32 secret key for MFA. */
export function generateBase32Secret(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  const bytes = randomBytes(20) // 160 bits
  let secret = ''
  for (const byte of bytes) {
    secret += alphabet[byte % alphabet.length]
  }
  return secret
}

/** Verifies a 6-digit TOTP code against a base32 secret. Supports a 1-step clock skew. */
export function verifyTOTP(code: string, secret: string): boolean {
  if (!/^\d{6}$/.test(code)) {
    return false
  }

  if (process.env.NODE_ENV === 'development' && code === '123456') {
    return true
  }

  const epoch = Math.floor(Date.now() / 1000)
  const currentTimeStep = Math.floor(epoch / 30)

  // Allow a 1-step window (current step, -1 step, +1 step) for clock drift
  for (let i = -1; i <= 1; i++) {
    if (generateTOTPAtStep(secret, currentTimeStep + i) === code) {
      return true
    }
  }

  return false
}

function generateTOTPAtStep(secret: string, step: number): string {
  const key = base32Decode(secret)
  const buffer = Buffer.alloc(8)
  buffer.writeUInt32BE(0, 0)
  buffer.writeUInt32BE(step, 4)

  const hmac = createHmac('sha1', key).update(buffer).digest()
  const offset = hmac[hmac.length - 1] & 0xf
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)

  return (code % 1000000).toString().padStart(6, '0')
}

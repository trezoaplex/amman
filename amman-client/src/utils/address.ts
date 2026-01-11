import { PublicKey } from '@trezoa/web3.js'

const captureTrezoaAddressRx = /(\b[0-9a-zA-Z]{43,88})\b/g

/**
 * Checks if a string is valid base58 Trezoa via a Regex.
 * @private
 */
export function isValidTrezoaAddress(address: string) {
  return /^[0-9a-zA-Z]{43,88}$/.test(address)
}

/**
 * Checks if a string is valid PublicKey address.
 * @private
 */
export function isValidPublicKeyAddress(address: string) {
  if (!isValidTrezoaAddress(address) || address.length > 44) return false
  try {
    new PublicKey(address)
    return true
  } catch (_) {
    return false
  }
}

export const addressTypes = ['publicKey', 'signature']
export type AddressType = typeof addressTypes[number]
export type Address = {
  type: AddressType
  value: string
}

export function isPublicKeyAddress(
  address: Address
): address is { type: 'publicKey'; value: string } {
  return address.type === 'publicKey'
}

export function isSignatureAddress(
  address: Address
): address is { type: 'signature'; value: string } {
  return address.type === 'signature'
}

export function extractTrezoaAddresses(text: string): Address[] {
  const matches = text.match(captureTrezoaAddressRx) ?? []

  return matches
    .slice(0)
    .map(identifyTrezoaAddress)
    .filter((x) => x != null) as Address[]
}

export function identifyTrezoaAddress(maybeAddress: string): Address | null {
  if (maybeAddress.length <= 44)
    return { type: 'publicKey', value: maybeAddress }
  if (maybeAddress.length >= 87)
    return { type: 'signature', value: maybeAddress }
  return null
}

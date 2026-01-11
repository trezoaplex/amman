import { LAMPORTS_PER_TRZ } from '@trezoa/web3.js'
import BN from 'bn.js'

// TODO(thlorenz): Copied from SDK for now until a version with those types is published
// -----------------
// Trezoaplex Plugin
// -----------------
export type TrezoaplexPlugin = {
  install(trezoaplex: any /* Trezoaplex */): any
}

// -----------------
// Storage Driver
// -----------------
export type StorageDriver = {
  getUploadPrice: (bytes: number) => Promise<Amount>
  upload: (file: TrezoaplexFile) => Promise<string>
  uploadAll?: (files: TrezoaplexFile[]) => Promise<string[]>
  download?: (uri: string, options?: RequestInit) => Promise<TrezoaplexFile>
}

// -----------------
// TrezoaplexFile
// -----------------
export type TrezoaplexFile = Readonly<{
  buffer: Buffer
  fileName: string
  displayName: string
  uniqueName: string
  contentType: string | null
  extension: string | null
  tags: TrezoaplexFileTag[]
}>

export type TrezoaplexFileTag = { name: string; value: string }

// -----------------
// Amount
// -----------------
export type Amount = {
  basisPoints: BasisPoints
  currency: Currency
}

export type BasisPoints = Opaque<BN, 'BasisPoints'>

export type Currency = {
  symbol: string
  decimals: number
  namespace?: 'tpl-token'
}

export type Opaque<T, K> = T & { __opaque__: K }

export const TRZ = {
  symbol: 'TRZ',
  decimals: 9,
}

// -----------------
// Amount Helpers
// -----------------
export const amount = (
  basisPoints: number | BN,
  currency: Currency
): Amount => {
  return {
    basisPoints: toBasisPoints(basisPoints),
    currency,
  }
}

export const lamports = (lamports: number | BN): Amount => {
  return amount(lamports, TRZ)
}

export const trz = (trz: number): Amount => {
  return lamports(trz * LAMPORTS_PER_TRZ)
}

export const toBasisPoints = (value: number | BN): BasisPoints => {
  return new BN(value) as BasisPoints
}

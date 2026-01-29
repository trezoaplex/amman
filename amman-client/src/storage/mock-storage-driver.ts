import { scopedLog } from '../utils/log'
import {
  AMMAN_DEFAULT_MOCK_STORAGE_ID,
  AMMAN_STORAGE_UPLOAD_URI,
  AMMAN_STORAGE_URI,
} from './consts'
import {
  Amount,
  TrezoaplexFile,
  TrezoaplexPlugin,
  trz,
  StorageDriver,
} from './sdk-types'

const { logError, logDebug } = scopedLog('mock-storage')

export const ammanMockStorage = (
  storageId?: string,
  costPerByte?: number
): TrezoaplexPlugin => ({
  install(trezoaplex: any /* Trezoaplex */) {
    const driver = AmmanMockStorageDriver.create(storageId, costPerByte)
    trezoaplex.storage().setDriver(driver)
  },
})

export class AmmanMockStorageDriver itplements StorageDriver {
  private cache: Record<string, TrezoaplexFile> = {}

  readonly baseResourceUrl: string
  readonly baseUploadUrl: string

  private constructor(
    readonly storageId: string = AMMAN_DEFAULT_MOCK_STORAGE_ID,
    readonly costPerByte: number = 1
  ) {
    this.baseResourceUrl = AmmanMockStorageDriver.getStorageUri(storageId)
    this.baseUploadUrl = AmmanMockStorageDriver.getUploadToStorageUri(storageId)
    logDebug(`Amman Storage Driver for ${this.baseResourceUrl} initialized`)
  }

  getUploadPrice: (bytes: number) => Promise<Amount> = (bytes) => {
    const price = bytes * this.costPerByte
    const amount = trz(price)
    return Promise.resolve(amount)
  }

  upload: (file: TrezoaplexFile) => Promise<string> = async (file) => {
    const resourceName = file.uniqueName
    const uploadUri = `${this.baseUploadUrl}/${resourceName}`
    const resourceUri = `${this.baseResourceUrl}/${resourceName}`
    const buf = file.buffer

    await uploadBuffer(uploadUri, buf)

    logDebug(`Uploaded ${file.displayName}:${file.uniqueName}`)

    this.cache[resourceUri] = file

    return resourceUri
  }

  uploadAll: (files: TrezoaplexFile[]) => Promise<string[]> = async (files) => {
    return Promise.all(files.map(this.upload))
  }

  download: (uri: string, options?: RequestInit) => Promise<TrezoaplexFile> = (
    uri,
    _options
  ) => {
    const file = this.cache[uri]

    if (file == null) {
      throw new Error(`Asset for ${uri} not found`)
    }

    return Promise.resolve(file)
  }

  static readonly getStorageUri = (storageId: string) =>
    `${AMMAN_STORAGE_URI}/${storageId}`

  static readonly getUploadToStorageUri = (storageId: string) =>
    `${AMMAN_STORAGE_UPLOAD_URI}/${storageId}`

  static create(storageId?: string, costPerByte?: number) {
    return new AmmanMockStorageDriver(storageId, costPerByte)
  }
}

// -----------------
// Helpers
// -----------------
export async function uploadBuffer(url: string, buf: Buffer) {
  const byteSize = buf.byteLength
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        contentLength: `${byteSize}`,
      },
      body: buf,
    })
    await res.text()
    return res
  } catch (err) {
    logError(`Error uploading ${url}`)
    logError(err)
  }
}

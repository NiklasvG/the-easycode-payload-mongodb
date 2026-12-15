// CVE-2026-126837 only affects SRV resolution. Remove the audit exception
// when Payload supports a patched driver, before enabling SRV.
export function directMongoURL(uri: string | undefined): string {
  if (!uri?.startsWith('mongodb://')) {
    throw new Error('MONGODB_URI must use a direct mongodb:// connection.')
  }
  return uri
}

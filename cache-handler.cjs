// Next's internal filesystem handler shares its bounded memory cache across instances.
// Check this integration when upgrading Next.js.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const FileSystemCache = require('next/dist/server/lib/incremental-cache/file-system-cache').default

module.exports = class PageCache extends FileSystemCache {
  constructor(options) {
    super(options)
    this.memoryOnly = new FileSystemCache({ ...options, flushToDisk: false })
  }

  async set(key, data, ctx) {
    if (data?.kind === 'APP_PAGE' && data.status === 404) {
      // Unknown catch-all paths must not create files. If a CMS page was
      // unpublished, overwrite its previous response so it cannot resurface.
      if (!this.fs.existsSync(this.getFilePath(`${key}.html`, data.kind))) {
        return this.memoryOnly.set(key, data, ctx)
      }
    }

    return super.set(key, data, ctx)
  }
}

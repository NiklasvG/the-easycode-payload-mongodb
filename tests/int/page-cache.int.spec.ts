// @vitest-environment node
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { IncrementalCacheKind } from 'next/dist/server/response-cache/types'
import { expect, it } from 'vitest'
import PageCache from '../../cache-handler.cjs'

it('keeps new 404s in memory but replaces unpublished pages on disk', async () => {
  const serverDistDir = await mkdtemp(join(tmpdir(), 'page-cache-'))
  try {
    const cache = new PageCache({
      fs: { existsSync, mkdir: (dir: string) => mkdir(dir, { recursive: true }), writeFile },
      serverDistDir,
      revalidatedTags: [],
      flushToDisk: true,
      maxMemoryCacheSize: 1024 * 1024,
    })
    const key = '/route-cache/APP_PAGE/' + 'a'.repeat(64) + '/$/sample'
    const page = (status: number) => ({
      kind: 'APP_PAGE',
      status,
      html: String(status),
      rscData: Buffer.from(String(status)),
    })
    const ctx = {
      fetchCache: false,
      kind: 'APP_PAGE' as IncrementalCacheKind.APP_PAGE,
      isFallback: false,
    }

    await cache.set(key, page(404), ctx)
    expect(await readdir(serverDistDir)).toEqual([])
    expect((await cache.get(key, ctx))?.value).toMatchObject({ status: 404 })

    await cache.set(key, page(200), ctx)
    const path = join(serverDistDir, key)
    expect(await readFile(path + '.html', 'utf8')).toBe('200')
    await cache.set(key, page(404), ctx)
    expect(await readFile(path + '.html', 'utf8')).toBe('404')
    expect(await readFile(path + '.rsc', 'utf8')).toBe('404')
    expect(JSON.parse(await readFile(path + '.meta', 'utf8')).status).toBe(404)
  } finally {
    await rm(serverDistDir, { recursive: true, force: true })
  }
})

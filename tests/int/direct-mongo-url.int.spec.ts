import { expect, it } from 'vitest'
import { directMongoURL } from '../../src/utilities/directMongoURL'

it('preserves a direct replica set connection', () => {
  const uri = 'mongodb://host1,host2/db?replicaSet=rs0'
  expect(directMongoURL(uri)).toBe(uri)
})

it.each([undefined, '', 'mongodb+srv://example.test/db', 'MongoDB+SRV://example.test/db'])(
  'rejects missing and SRV connections',
  (uri) => expect(() => directMongoURL(uri)).toThrow('must use a direct mongodb:// connection'),
)

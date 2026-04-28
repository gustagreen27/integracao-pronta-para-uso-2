import { rm } from 'node:fs/promises'
import { join } from 'node:path'

const dir = join(process.cwd(), '.next')
try {
  await rm(dir, { recursive: true, force: true })
  console.log('Cleaned .next directory')
} catch (e) {
  console.log('No .next directory to clean')
}

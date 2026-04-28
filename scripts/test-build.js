const { execSync } = require('node:child_process')

try {
  console.log('Starting build test...')
  execSync('npx next build 2>&1', { 
    stdio: 'inherit',
    cwd: '/vercel/share/v0-project',
    env: { ...process.env, NODE_ENV: 'production' }
  })
  console.log('Build succeeded!')
} catch (e) {
  console.error('Build failed with exit code:', e.status)
  process.exit(1)
}

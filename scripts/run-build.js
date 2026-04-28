const { execSync } = require('child_process');
const { rmSync } = require('fs');
const { join } = require('path');

const root = join(__dirname, '..');

// Clean .next
try {
  rmSync(join(root, '.next'), { recursive: true, force: true });
  console.log('[clean] Removed .next');
} catch(e) {
  console.log('[clean] No .next to remove');
}

// Run next build
try {
  const output = execSync('npx next build', {
    cwd: root,
    encoding: 'utf-8',
    stdio: 'pipe',
    timeout: 120000,
    env: { ...process.env, NODE_ENV: 'production' }
  });
  console.log('[build] SUCCESS');
  console.log(output);
} catch(e) {
  console.log('[build] FAILED');
  console.log('[build] STDOUT:', e.stdout?.substring(e.stdout.length - 5000));
  console.log('[build] STDERR:', e.stderr?.substring(e.stderr.length - 5000));
  console.log('[build] Exit code:', e.status);
}

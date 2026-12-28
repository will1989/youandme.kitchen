import { spawnSync } from 'node:child_process'

const pnpm = process.env.npm_execpath
if (!pnpm) throw new Error('Run the generated project checks with pnpm test.')

const env = {
  ...process.env,
  CF_SEND_TELEMETRY: 'false',
  CLOUDFLARE_CF_FETCH_ENABLED: 'false',
  STARTER_COMMERCE_ACTIVE: 'false',
}

function run(command, args) {
  const result = spawnSync(command, args, { env, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run(process.execPath, [pnpm, 'run', 'build'])
run(process.execPath, [pnpm, 'run', 'typecheck'])
run(process.execPath, [pnpm, 'run', 'test:app'])
run(process.execPath, [pnpm, 'run', 'test:social'])
run(process.execPath, [pnpm, 'run', 'test:pinterest'])
run(process.execPath, [pnpm, 'run', 'test:e2e'])

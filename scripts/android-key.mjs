import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, appendFileSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const key = '.signing/roll-and-race.p12'
if (
  existsSync(key) ||
  (existsSync('.env') && readFileSync('.env', 'utf8').includes('ROLL_RACE_PASSWORD'))
) {
  throw Error(
    'Existing signing material found. Restore the matching key and password to publish updates.',
  )
}
mkdirSync('.signing', { recursive: true, mode: 0o700 })
const password = randomBytes(32).toString('hex')
execFileSync(
  'keytool',
  [
    '-genkeypair',
    '-keystore',
    key,
    '-storetype',
    'PKCS12',
    '-alias',
    'rollrace',
    '-keyalg',
    'RSA',
    '-keysize',
    '3072',
    '-validity',
    '10000',
    '-dname',
    'CN=Roll and Race',
    '-storepass:env',
    'ROLL_RACE_PASSWORD',
  ],
  { stdio: 'inherit', env: { ...process.env, ROLL_RACE_PASSWORD: password } },
)
appendFileSync('.env', '\nROLL_RACE_PASSWORD=' + password + '\n', { mode: 0o600 })
console.log('Back up .signing/roll-and-race.p12 and .env privately. Both are required for updates.')

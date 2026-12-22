import './mobile.mjs'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync } from 'node:fs'

const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  join(process.env.LOCALAPPDATA, 'Android', 'Sdk')
const tool = (name) => join(sdk, 'build-tools', '35.0.0', name)
const platform = join(sdk, 'platforms', 'android-35', 'android.jar')
const dir = mkdtempSync(resolve('.work', 'apk-'))
const work = (name) => join(dir, name)
const run = (bin, ...args) => execFileSync(bin, args, { stdio: 'inherit' })
const apk = resolve('mobile/release/roll-and-race.apk')
const version = String(Math.floor(Date.now() / 1000) - 1735689600)
if (!process.env.ROLL_RACE_PASSWORD) throw Error('Missing local Android signing password')
for (const name of ['classes', 'res/drawable-nodpi', 'assets'])
  mkdirSync(work(name), { recursive: true })
mkdirSync('mobile/release', { recursive: true })
copyFileSync('web/icon-192.png', work('res/drawable-nodpi/icon.png'))
for (const file of ['index.html', 'font-license.txt'])
  copyFileSync('.work/mobile/' + file, work('assets/' + file))
run(tool('aapt2'), 'compile', '--dir', work('res'), '-o', work('resources.zip'))
run(
  tool('aapt2'),
  'link',
  '-I',
  platform,
  '--manifest',
  'mobile/android/AndroidManifest.xml',
  '--version-code',
  version,
  '--version-name',
  '0.1.' + version,
  '-A',
  work('assets'),
  '-o',
  work('app.apk'),
  work('resources.zip'),
)
run(
  'javac',
  '-encoding',
  'UTF-8',
  '--release',
  '8',
  '-classpath',
  platform,
  '-d',
  work('classes'),
  'mobile/android/GameActivity.java',
)
const classes = work('classes/io/github/thegenyus/rollandrace')
run(
  'java',
  '-cp',
  tool('lib/d8.jar'),
  'com.android.tools.r8.D8',
  '--release',
  '--min-api',
  '26',
  '--lib',
  platform,
  '--output',
  dir,
  ...readdirSync(classes).map((file) => join(classes, file)),
)
run('jar', 'uf', work('app.apk'), '-C', dir, 'classes.dex')
run(tool('zipalign'), '-f', '4', work('app.apk'), work('aligned.apk'))
const sign = (...args) => run('java', '-jar', tool('lib/apksigner.jar'), ...args)
sign(
  'sign',
  '--ks',
  '.signing/roll-and-race.p12',
  '--ks-key-alias',
  'rollrace',
  '--ks-pass',
  'env:ROLL_RACE_PASSWORD',
  '--v4-signing-enabled',
  'false',
  '--out',
  work('signed.apk'),
  work('aligned.apk'),
)
sign('verify', '--verbose', '--print-certs', work('signed.apk'))
run(tool('zipalign'), '-c', '4', work('signed.apk'))
copyFileSync(work('signed.apk'), apk)
console.log('Signed Android version', version, apk)

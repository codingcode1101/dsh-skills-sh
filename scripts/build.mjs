import { mkdirSync } from 'node:fs'
import * as esbuild from 'esbuild'

mkdirSync('lib', { recursive: true })

await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  sourcemap: false,
  logLevel: 'info',
})

const clientResult = await esbuild.build({
  entryPoints: ['src/client/index.tsx'],
  write: false,
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  external: ['react'],
  jsx: 'transform',
  jsxFactory: 'React.createElement',
  jsxFragment: 'React.Fragment',
  sourcemap: false,
  logLevel: 'info',
})

const clientCode = clientResult.outputFiles[0]?.text ?? ''
const wrappedClient = `window.__ModuleLoader__.load({
  id: "dsh-skills-sh",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
${clientCode}
    return module.exports;
  },
});
`

const { writeFileSync } = await import('node:fs')
writeFileSync('lib/client.js', wrappedClient, 'utf8')
console.log('Built lib/index.js and lib/client.js')

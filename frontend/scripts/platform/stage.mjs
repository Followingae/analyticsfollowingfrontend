/* A stage for stories without next build, next dev, a port or a server: the webpack and SWC that Next ships bundle the stories of the given
   folders, Tailwind compiles the real globals.css, Playwright serves the result from disk. Every run has its own folder, so nobody waits for
   anybody else's code to compile.   node scripts/platform/stage.mjs <out> <folder under src/platform> [...] */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const posix = (p) => p.split(path.sep).join('/'), here = import.meta.dirname
export async function stage({ root, out, folders }) {
  const near = createRequire(path.join(root, 'package.json')), far = createRequire(path.join(root, '../package.json')), P = path.join(root, 'src/platform')
  const files = folders.flatMap((d) => fs.readdirSync(path.join(P, d), { recursive: true }).map((f) => posix(path.join(d, f))).filter((f) => f.endsWith('.stories.tsx'))).sort()
  const ids = files.map((f) => f.replace(/\/[^/]+$/, ''))
  // The folder is emptied, so it has to be one of ours: new, or with the mark of an earlier run.
  if (fs.existsSync(out) && !fs.existsSync(path.join(out, 'ids.json'))) throw new Error(`stage: ${out} exists and is not a stage folder. Name a new one.`)
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  fs.writeFileSync(path.join(out, 'ids.json'), '[]')
  fs.writeFileSync(path.join(out, 'entry.tsx'), `import { mount } from '@/platform/kit/stage/mount'\nmount({\n${files.map((f, i) => `  '${ids[i]}': () => import('@/platform/${f.replace(/\.tsx$/, '')}'),`).join('\n')}\n})\n`)
  const kit = far('next/dist/compiled/webpack/webpack')
  kit.init()
  const stub = (f) => path.join(here, 'stage', f)
  const problems = await new Promise((done, fail) => kit.webpack({
    mode: 'development', devtool: false, target: 'web', context: root, entry: path.join(out, 'entry.tsx'), performance: false,
    output: { path: out, filename: 'stage.js', chunkFilename: '[name].js', publicPath: '/' },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.mjs'], modules: ['node_modules', path.join(root, 'node_modules'), path.join(root, '../node_modules')],
      alias: { '@/platform/bridge/http$': stub('bridge-http.ts'), [posix(path.join(P, 'foundations/fonts.ts'))]: stub('fonts.ts'), 'next/link$': stub('next-link.tsx'), 'next/dynamic$': stub('next-dynamic.tsx'), 'next/navigation$': stub('next-navigation.ts'), '@/platform': P, '@': path.join(root, 'src') },
    },
    module: { rules: [{ test: /\.[tj]sx?$/, exclude: /node_modules/, use: stub('swc-loader.cjs') }, { test: /\.css$/, use: stub('css-loader.cjs') }] },
    plugins: [
      new kit.webpack.DefinePlugin({ 'process.env.NODE_ENV': '"development"', 'process.env.NEXT_PUBLIC_PLATFORM': '"1"', 'process.env.NEXT_PUBLIC_PLATFORM_AREAS': 'undefined', 'process.env.NEXT_PUBLIC_API_BASE_URL': '""', 'process.env.NEXT_PUBLIC_SUPABASE_URL': '""', 'process.env': '({})' }), // a value nobody named here is unset, as in a build without it
      new kit.webpack.NormalModuleReplacementPlugin(/foundations[\\/]fonts$|^\.\/fonts$/, (r) => { if (/foundations$/.test(r.context) || /foundations\/fonts$/.test(r.request)) r.request = stub('fonts.ts') }),
    ],
  }, (e, s) => (e ? fail(e) : done(s.toJson({ all: false, errors: true }).errors.map((x) => `${x.moduleName ?? ''} ${x.message}`)))))
  if (problems.length) throw new Error(`stage: ${problems.length} problems\n${problems.slice(0, 5).join('\n')}`)
  const sheet = path.join(root, 'src/app/globals.css')
  const { css } = await near('postcss')([far('@tailwindcss/postcss')({ base: root, optimize: false })]).process(fs.readFileSync(sheet, 'utf8'), { from: sheet })
  const face = (family, file, weight, more = '') => `@font-face{font-family:${family};src:url(/fonts/${file}) format("woff2");font-weight:${weight};font-display:block;${more}}`
  const arabic = 'size-adjust:108%;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFC;'
  fs.cpSync(path.join(root, 'public/fonts'), path.join(out, 'fonts'), { recursive: true }) // the Dirham faces, which globals.css declares
  fs.cpSync(path.join(P, 'foundations/fonts'), path.join(out, 'fonts'), { recursive: true })
  fs.writeFileSync(path.join(out, 'stage.css'), `${css}\n${fs.readFileSync(path.join(P, 'foundations/scope.css'), 'utf8')}\n${face('followingSans', 'inter-opsz-latin.woff2', '100 900')}${[400, 500, 600].map((w) => face('followingArabic', `plex-arabic-${w}.woff2`, w, arabic)).join('')}.fp-stage-fonts{--fp-font-inter:followingSans;--fp-font-plex:followingArabic}`)
  fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5"><title>Stage</title><link rel="stylesheet" href="/stage.css"></head><body class="font-sans antialiased"><div id="stage"></div><script src="/stage.js"></script></body></html>')
  fs.writeFileSync(path.join(out, 'ids.json'), JSON.stringify(ids))
  return ids
}
if (process.argv[1] && posix(path.resolve(process.argv[1])) === posix(import.meta.filename)) {
  const [out, ...folders] = process.argv.slice(2), from = Date.now(), ids = await stage({ root: process.cwd(), out: path.resolve(out), folders })
  console.log(`stage: ${ids.length} modules in ${((Date.now() - from) / 1000).toFixed(1)} s`)
}

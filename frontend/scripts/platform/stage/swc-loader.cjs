const path = require('path')
const swc = require(require.resolve('@next/swc-' + process.platform + '-' + process.arch + '-msvc', { paths: [path.join(process.cwd(), '..'), process.cwd()] }))
module.exports = function (source) {
  const options = { filename: this.resourcePath, sourceMaps: false, jsc: { parser: { syntax: 'typescript', tsx: this.resourcePath.endsWith('x') }, target: 'es2022', transform: { react: { runtime: 'automatic', development: true } } }, module: { type: 'es6' } }
  return swc.transformSync(source, false, Buffer.from(JSON.stringify(options))).code
}

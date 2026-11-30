/** Hands bytes to the browser as a file. Nothing of them is drawn. */
export function saveBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

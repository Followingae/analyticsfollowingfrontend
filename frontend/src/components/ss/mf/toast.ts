/** Show the shared MetalForge toast from anywhere (the module shell mounts it). */
export function ssToast(message: string) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('ss-toast', { detail: message }))
}

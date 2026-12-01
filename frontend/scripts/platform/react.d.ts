/* A style sets custom properties and nothing else (fp/style), so the type of a style knows them: { '--x': value } needs no cast. */
import 'react'

declare module 'react' {
  interface CSSProperties { [name: `--${string}`]: string | number | undefined }
}

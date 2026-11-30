/** The one spelling a search compares: case, Latin accents, Arabic marks, alef forms, ya and ta marbuta, the stretch line and the at sign. The server folds the same way. */
export const fold = (s: string): string =>
  s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640@]/g, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\u0629/g, '\u0647').replace(/\s+/g, ' ').trim()

const first = (word: string): string => Array.from(word)[0] ?? ''
const letters = (word: string): string => word.replace(/^[^\p{L}\p{N}]+/u, '')
const arabic = (letter: string): boolean => /\p{Script=Arabic}/u.test(letter)
/** First and last name, capitals. An Arabic name gives its first letter alone, because two of them would join into one. */
export function initials(name: string): string {
  const words = name.normalize('NFC').trim().split(/\s+/).map(letters).filter((w) => w !== ''), one = first(words[0] ?? ''), last = words.length > 1 ? first(words[words.length - 1] ?? '') : ''
  return (arabic(one) || arabic(last) ? one : `${one}${last}`).toUpperCase()
}

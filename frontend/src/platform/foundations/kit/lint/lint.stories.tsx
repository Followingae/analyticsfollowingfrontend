import { defineStories } from '@/platform/kit/define'

/** The rules as a builder meets them: the name the message carries, where it holds, what it refuses and what to write instead. */
const RULES: readonly (readonly [rule: string, where: string, refuses: string, write: string])[] = [
  ['fp/layers', 'Everywhere', 'An import outside the layer table, a file inside another module, a path that climbs, forwardRef, code of the old interface.', 'Import the folder of a module below you. What two areas share moves down a layer.'],
  ['fp/colour', 'Everywhere but the foundations', 'A typed colour, a palette class, black and white, a name of the old theme, a dark variant, lime as text or a line.', 'A colour role: bg-surface, text-ink-2, border-line. Lime is a surface with its own ink.'],
  ['fp/size', 'Shared and above', 'Stock type sizes, typed spaces and measures, margins, stock radius and shadow, typed durations, arbitrary values.', 'A step of the type scale, gap-s1 to gap-s8, a measure of the tokens, rounded-card, shadow-e1.'],
  ['fp/sides', 'Shared and above', 'A class that names left or right.', 'The logical side: ps, pe, ms, me, start, end, text-start.'],
  ['fp/element', 'Above core', 'An element a browser gives us: a button, an input, a link, a table, a picture, a video, a frame, a drawing.', 'The one component that owns it.'],
  ['fp/style', 'Everywhere', 'A style that sets anything but custom properties, a style on a parent of rows, any style in a screen.', 'A custom property on an empty leaf, read by a token class.'],
  ['fp/motion', 'Above the primitives', 'A typed number in a motion prop, an animation started from outside the motion helpers.', 'The durations, eases and distances of the motion tokens.'],
  ['fp/calls', 'Everywhere but the data door', 'A request, the storage of the browser, a format that reads the device, a native question, raw HTML, the console.', 'The data layer, the ports, the format and time helpers.'],
  ['fp/portal', 'Primitives', 'A portal that opens outside the scope.', 'The portal target of the scope, so an overlay takes its tokens.'],
  ['fp/text', 'Everywhere, comments too', 'A long dash, a picture character, the letters of the currency, a clock with twelve hours, a host of somebody else.', 'A comma or a full stop, a glyph by its key, the money component, a 24-hour time.'],
  ['fp/money-text', 'Everywhere', 'An amount written in letters outside an export and the body of an invoice or payment email.', 'The money component, which asks who is reading.'],
  ['fp/brand-safe', 'What a client is shown', 'A name of the price we pay, of what we keep, or of a note of ours.', 'Nothing: a page of a client never reads it.'],
  ['fp/queue-clear', 'Everywhere', 'The clear line outside the queue templates and the five components that own it.', 'Nothing, or the no matches state when filters are on.'],
  ['fp/one-primary', 'Screens', 'A second primary action in one screen file.', 'One primary. The others are secondary or in the menu.'],
  ['fp/stories', 'Stories', 'A timer, the clock of the device, randomness, a network address.', 'The clock of the fixtures and the answers of the story.'],
]
const ALSO = ['An empty catch', 'A note that something is left to do', 'A file longer than 400 lines', 'A type that says anything goes', 'A rule switched off in a file']

export default defineStories({
  id: 'foundations/kit/lint', layer: 'foundations', covers: ['01:foundation-lint'],
  do: ['Read the message: it names the file, the line, the rule and what to write instead.', 'Ask for a token, a glyph or a contract in the hand-off when the system does not have what you need.'],
  dont: ['Never work around a rule with a raw value or a widened prop.', 'Never switch a rule off in a file: an exception is a file named in the config, with its reason.'],
  stories: {
    default: {
      width: 'fill', render: () => (
        <div className="flex flex-col gap-s7">
          <section aria-labelledby="lint-rules" className="flex flex-col gap-s4">
            <h2 id="lint-rules" className="text-heading">The rules</h2>
            <p className="text-body text-ink-2">The system holds itself. Code that types a value does not pass, and the message says what to write instead.</p>
            <ul className="flex flex-col">
              {RULES.map(([rule, where, refuses, write]) => (
                <li key={rule} className="grid grid-cols-1 gap-s2 border-b border-line py-s3 lg:grid-cols-4">
                  <span className="flex flex-col gap-s1"><span className="type-handle text-label">{rule}</span><span className="text-caption text-ink-3">{where}</span></span>
                  <span className="text-small text-ink-2 lg:col-span-2">{refuses}</span>
                  <span className="text-small text-ink">{write}</span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="lint-also" className="flex flex-col gap-s4">
            <h2 id="lint-also" className="text-heading">Also refused, everywhere</h2>
            <ul className="flex flex-wrap gap-s2">{ALSO.map((text) => <li key={text} className="rounded-full bg-fill px-s3 py-s1 text-small text-ink-2">{text}</li>)}</ul>
          </section>
        </div>
      ),
    },
  },
})

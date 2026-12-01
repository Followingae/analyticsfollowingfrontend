'use client'
import { useState, type ReactNode } from 'react'
import { Glyph } from '@/platform/icons/glyph'
import { defineStories } from '@/platform/kit/define'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandLoading, CommandSeparator } from './command'

const CREATORS = [{ name: 'Sara Haddad', handle: '@sara.haddad' }, { name: 'Omar Khalil', handle: '@omar.khalil' }, { name: 'Lina Aziz', handle: '@lina.aziz' }] as const
const PLACES = ['Today', 'Decisions', 'Creators'] as const
const Box = ({ children }: { children: ReactNode }) => <div className="w-[420px] max-w-full overflow-hidden rounded-card border border-line bg-overlay shadow-e2">{children}</div>
const Field = ({ placeholder, value }: { placeholder: string; value?: string }) => (
  <div className="flex items-center border-b border-line ps-s4 text-ink-3">
    <Glyph icon="search" />
    <CommandInput placeholder={placeholder} {...(value === undefined ? {} : { value, readOnly: true })} />
  </div>
)
const Person = ({ name, handle }: { name: string; handle: string }) => <><span className="font-medium">{name}</span><span className="text-small text-ink-3" dir="ltr">{handle}</span></>

/** The rows of the default story, with what was chosen said under them. */
function Chooser() {
  const [chosen, setChosen] = useState<string | null>(null)
  return (
    <div className="flex flex-col gap-s3">
      <Box>
        <Command label="Search creators and pages" loop>
          <Field placeholder="Search" />
          <CommandEmpty>No match.</CommandEmpty>
          <CommandList label="Results">
            <CommandGroup heading="Creators">
              {CREATORS.map((c) => <CommandItem key={c.handle} value={c.name} keywords={[c.handle]} onSelect={setChosen}><Person {...c} /></CommandItem>)}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Go to">
              {PLACES.map((p) => <CommandItem key={p} value={p} onSelect={setChosen}>{p}</CommandItem>)}
            </CommandGroup>
          </CommandList>
        </Command>
      </Box>
      <p className="min-h-[1lh] text-small text-ink-2" role="status">{chosen === null ? '' : `Chosen: ${chosen}`}</p>
    </div>
  )
}

export default defineStories({
  id: 'primitives/command', layer: 'primitives', covers: [], density: true,
  do: ['Name the field and the list: neither name is drawn.', 'Give every row a value that stays the same, and its other spellings as keywords.', 'Switch the filter off when the rows are the answer of a search on the server.', 'Draw CommandEmpty and CommandLoading beside the list: a listbox holds rows and groups only.', 'Stands in for components/ui/command.tsx in the console.'],
  dont: ['Never put a control inside a row: a row is chosen whole.', 'Never open it in a dialog of its own: the dialog is the overlay primitive.', 'Never list an action the person may not take.'],
  stories: {
    default: {
      play: [{ press: 'ArrowDown', expect: 'text=Omar Khalil' }, { press: 'Enter', expect: 'text=Chosen: Omar Khalil' }, { press: 'l', expect: 'gone=Sara Haddad' }, { press: 'Enter', expect: 'text=Chosen: Lina Aziz' }],
      render: () => <Chooser />,
    },
    disabled: {
      render: () => (
        <Box>
          <Command label="Actions for this proposal">
            <Field placeholder="Search actions" />
            <CommandList label="Actions">
              <CommandGroup heading="Actions">
                <CommandItem value="Send for approval">Send for approval</CommandItem>
                <CommandItem value="Book a creator" disabled>Book a creator</CommandItem>
                <CommandItem value="Ask Talent">Ask Talent</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </Box>
      ),
    },
    'no-match': {
      render: () => (
        <Box>
          <Command label="Search creators">
            <Field placeholder="Search" value="xyz" />
            <CommandEmpty>No match for "xyz".</CommandEmpty>
            <CommandList label="Results">
              {CREATORS.map((c) => <CommandItem key={c.handle} value={c.name}><Person {...c} /></CommandItem>)}
            </CommandList>
          </Command>
        </Box>
      ),
    },
    searching: {
      render: () => (
        <Box>
          <Command label="Search creators" shouldFilter={false}>
            <Field placeholder="Search" value="sa" />
            <CommandLoading label="Searching creators"><span className="text-small text-ink-2">Searching</span></CommandLoading>
            <CommandList label="Results">
              <CommandItem value="Sara Haddad"><Person {...CREATORS[0]} /></CommandItem>
            </CommandList>
          </Command>
        </Box>
      ),
    },
    arabic: {
      render: () => (
        <Box>
          <Command label="Search creators">
            <Field placeholder="Search" />
            <CommandList label="Results">
              <CommandGroup heading="Creators">
                <CommandItem value={'نورة سعيد'} keywords={['Noura Saeed']}><span className="font-medium"><bdi data-fp-user="">{'نورة سعيد'}</bdi></span><span className="text-small text-ink-3" dir="ltr">@noura.saeed</span></CommandItem>
                <CommandItem value="Yousef Rahman"><Person name="Yousef Rahman" handle="@yousef.rahman" /></CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </Box>
      ),
    },
  },
})

import { Array, Order, pipe } from 'effect'
import { type Html, type HtmlBuilder } from 'foldkit/html'

import * as Code from '../code'
import { copyButtonFor } from '../copy'
import * as Icon from '../icon'
import { InstallMethod } from '../landing'
import * as Layout from '../layout'
import { Message } from '../message'
import { type Model } from '../model'
import { releasesRouter } from '../route'

// CONTENT

const HERO_CODE = `import std.io as io

fn main() -> i32 {
  io.println("Hello, Silk!")
  return 0
}`

const INSTALL = 'curl -fsSL https://releases.silklang.org/install.sh | sh'

export const INSTALL_LATEST = `${INSTALL} -s -- --latest`

const installCommand = (method: InstallMethod): string =>
  InstallMethod.match(method, {
    Latest: () => INSTALL_LATEST,
    Pinned: () => INSTALL,
  })

const ANNOTATED_CODE = `import std.io
import std.effects { with }

interface Stock {
  fn available(self: &mut Self) -> i32
}

enum OrderError : u8 { SoldOut = 1 }

effect fn order(count: i32) -> i32 ! OrderError ? Stock {
  const left = Stock.available()
  if (count > left) { fail OrderError.SoldOut }
  return left - count
}

struct Shelf { items: i32 }

impl Stock for Shelf {
  fn available(self: &mut Self) -> i32 {
    return self.items
  }
}

effect fn main() -> i32 ! OrderError {
  var shelf = Shelf { .items = 3 }
  var ready = order(2) |> with(&mut shelf)
  const left = run ready
  if (left == 1) { io.println("One left") }
  return 0
}`

type Side = 'Left' | 'Right'

type Annotation = Readonly<{
  number: string
  kind: string
  title: string
  text: ReadonlyArray<string | Readonly<{ code: string }>>
  line: number
  firstLine: number
  lastLine: number
  side: Side
}>

const ANNOTATIONS: ReadonlyArray<Annotation> = [
  {
    number: '01',
    kind: 'Interface',
    title: 'Ask for a count',
    text: [
      'A stock provider must implement ',
      { code: 'available' },
      '. The order can use any provider that does.',
    ],
    line: 4,
    firstLine: 1,
    lastLine: 6,
    side: 'Left',
  },
  {
    number: '02',
    kind: 'Signature',
    title: 'Read the contract',
    text: [
      'The answer is an integer. ',
      { code: '!' },
      ' names the possible failure and ',
      { code: '?' },
      ' names the required service.',
    ],
    line: 10,
    firstLine: 8,
    lastLine: 10,
    side: 'Right',
  },
  {
    number: '03',
    kind: 'Failure',
    title: 'Reject a large order',
    text: [
      'When demand exceeds stock, ',
      { code: 'fail' },
      ' stops the calculation before the subtraction.',
    ],
    line: 12,
    firstLine: 11,
    lastLine: 14,
    side: 'Left',
  },
  {
    number: '04',
    kind: 'Implementation',
    title: 'Use a shelf',
    text: [
      'This provider reads a field. The calculation can stay the same if the source of the count changes.',
    ],
    line: 18,
    firstLine: 16,
    lastLine: 22,
    side: 'Right',
  },
  {
    number: '05',
    kind: 'Execution',
    title: 'Run the order',
    text: [
      { code: 'with' },
      ' supplies the shelf. ',
      { code: 'run' },
      ' starts the calculation. The caller prints “One left”.',
    ],
    line: 26,
    firstLine: 24,
    lastLine: 30,
    side: 'Left',
  },
]

const TOPICS = [
  {
    name: 'Call C',
    link: 'Read about C interop',
    tag: 'Interoperability',
    text: 'Import a C header, compile C and Silk files together and expose a Silk function to C.',
    href: '/docs/reference/c-interop',
  },
  {
    name: 'Check a contract',
    link: 'Try the verifier',
    tag: 'Verification',
    text: 'Write the property a function should satisfy. Ask Silk to prove it or show an input that breaks it.',
    href: '/docs/tools/verification',
  },
  {
    name: 'Use the library',
    link: 'Browse modules',
    tag: 'Standard library',
    text: 'Find the modules for text, collections, file access, networking and tests.',
    href: '/docs/std/overview',
  },
]

// SHARED VIEW HELPERS

const container = 'mx-auto w-full max-w-[90rem] px-5 md:px-16'

export const label = (text: string, h: HtmlBuilder<Message>): Html =>
  h.p([h.Class('label text-muted')], [text])

export const badge = (text: string, h: HtmlBuilder<Message>): Html =>
  h.span(
    [
      h.Class(
        'label rounded-[3px] bg-signal px-2 py-1 text-[0.6875rem] text-on-signal',
      ),
    ],
    [text],
  )

export const tag = (text: string, h: HtmlBuilder<Message>): Html =>
  h.span(
    [
      h.Class(
        'label rounded-[3px] border border-rule px-2 py-[3px] text-[0.6875rem] text-muted',
      ),
    ],
    [text],
  )

export const buttonLink = (
  text: string,
  href: string,
  variant: 'Signal' | 'Ink' | 'Outline',
  h: HtmlBuilder<Message>,
): Html =>
  h.a(
    [
      h.Href(href),
      h.Class(
        `inline-flex items-center justify-center gap-2 rounded px-6 py-3.5 text-base font-semibold ${
          variant === 'Signal'
            ? 'bg-signal text-on-signal hover:opacity-90'
            : variant === 'Ink'
              ? 'bg-ink text-paper hover:opacity-85'
              : 'border border-ink text-ink hover:bg-ink hover:text-paper'
        }`,
      ),
    ],
    [text, Icon.arrowRight('size-4', h)],
  )

export const textLink = (
  text: string,
  href: string,
  h: HtmlBuilder<Message>,
): Html =>
  h.a(
    [
      h.Href(href),
      h.Class(
        'inline-flex w-fit items-center gap-1.5 text-sm font-semibold underline underline-offset-4 hover:text-signal',
      ),
    ],
    [text, Icon.arrowRight('size-3.5', h)],
  )

const period = (h: HtmlBuilder<Message>): Html =>
  h.span([h.Class('text-signal')], ['.'])

const sectionHeading = (
  text: string,
  h: HtmlBuilder<Message>,
  className = '',
): Html =>
  h.h2(
    [
      h.Class(
        `text-[2.5rem] leading-none font-extrabold tracking-tighter md:text-[4rem] ${className}`,
      ),
    ],
    [text, period(h)],
  )

const sectionHeader = (
  sectionLabel: string,
  heading: string,
  h: HtmlBuilder<Message>,
): Html =>
  h.div(
    [
      h.Class(
        'flex flex-col-reverse gap-4 md:flex-row md:items-end md:justify-between md:gap-10',
      ),
    ],
    [
      sectionHeading(heading, h),
      h.p([h.Class('label shrink-0 text-muted md:pb-2')], [sectionLabel]),
    ],
  )

const codeLine = (
  line: string,
  h: HtmlBuilder<Message>,
): ReadonlyArray<Html | string> =>
  line === '' ? [' '] : Code.highlighted(line, 'silk', h)

const codeLines = (code: string): ReadonlyArray<string> => code.split('\n')

// HERO

const installTab = (
  text: string,
  method: InstallMethod,
  selected: InstallMethod,
  h: HtmlBuilder<Message>,
): Html => {
  const isSelected = method._tag === selected._tag
  return h.button(
    [
      h.Type('button'),
      h.Role('tab'),
      h.AriaSelected(isSelected),
      h.OnClick(Message.SelectedInstallMethod({ method })),
      h.Class(
        `label shrink-0 cursor-pointer border-b-2 pt-3.5 pb-3 ${isSelected ? 'border-signal text-ink' : 'border-transparent text-muted hover:text-ink'}`,
      ),
    ],
    [text],
  )
}

const heroCodePanel = (model: Model, h: HtmlBuilder<Message>): Html => {
  const command = installCommand(model.installMethod)
  return h.figure(
    [
      h.Class(
        'flex min-w-0 flex-col overflow-hidden rounded-md bg-code text-code-plain',
      ),
    ],
    [
      h.figcaption(
        [
          h.Class(
            'flex items-center justify-between border-b border-code-divider py-2 pr-2 pl-5',
          ),
        ],
        [
          h.span([h.Class('label text-code-label')], ['hello.silk']),
          Code.copyButton(
            copyButtonFor(model.copiedCodeIds, 'home-hero', HERO_CODE),
            h,
          ),
        ],
      ),
      h.pre(
        [
          h.Class(
            'overflow-x-auto px-4 pt-4 pb-5 text-[0.71875rem] leading-[1.75] md:px-5 md:pt-5 md:pb-6 md:text-[0.9375rem] md:leading-[1.85]',
          ),
        ],
        [h.code([], Code.highlighted(HERO_CODE, 'silk', h))],
      ),
      h.div(
        [
          h.Role('tablist'),
          h.AriaLabel('Install'),
          h.Class(
            'flex items-center gap-6 overflow-x-auto border-t border-b border-code-divider px-5 scrollbar-none',
          ),
        ],
        [
          installTab('Latest', InstallMethod.Latest(), model.installMethod, h),
          installTab('Pinned', InstallMethod.Pinned(), model.installMethod, h),
          h.a(
            [
              h.Href(Layout.INSTALL_PATH),
              h.Class(
                'label ml-auto hidden shrink-0 items-center gap-1.5 py-3.5 text-muted hover:text-ink sm:flex',
              ),
            ],
            ['All options', Icon.arrowRight('size-3', h)],
          ),
        ],
      ),
      h.div(
        [h.Class('flex items-center gap-3 py-2 pr-2 pl-5')],
        [
          h.pre(
            [
              h.Class(
                'min-w-0 flex-1 overflow-x-auto py-2 text-xs leading-normal scrollbar-none md:text-[0.8125rem]',
              ),
            ],
            [
              h.code(
                [],
                [
                  h.span([h.Class('text-code-label select-none')], ['$ ']),
                  command,
                ],
              ),
            ],
          ),
          Code.copyButton(
            copyButtonFor(model.copiedCodeIds, 'home-install', command),
            h,
          ),
        ],
      ),
    ],
  )
}

const hero = (model: Model, h: HtmlBuilder<Message>): Html =>
  h.section(
    [
      h.Class(
        `${container} flex flex-col gap-10 pt-12 pb-16 md:gap-12 md:pt-24 md:pb-28`,
      ),
    ],
    [
      h.div(
        [h.Class('flex flex-col gap-6 md:gap-8')],
        [
          label('Native code and WebAssembly', h),
          h.h1(
            [
              h.Class(
                'max-w-[78rem] text-[3.25rem] leading-[0.96] font-extrabold tracking-display md:text-[6rem] xl:text-[8rem] xl:leading-[0.92]',
              ),
            ],
            ['Systems programming with Silk', period(h)],
          ),
        ],
      ),
      h.div(
        [
          h.Class(
            'grid items-start gap-10 lg:grid-cols-[minmax(0,32rem)_minmax(0,46rem)] lg:justify-between lg:gap-16',
          ),
        ],
        [
          h.div(
            [h.Class('flex flex-col gap-8')],
            [
              h.p(
                [
                  h.Class(
                    'text-[1.0625rem] leading-[1.6] text-body md:text-xl',
                  ),
                ],
                [
                  'Write native programs with checked borrows and typed failures. Import C headers directly, run tests beside your code and rebuild only what changed. Install Silk on Linux x86-64 or Apple Silicon macOS.',
                ],
              ),
              h.div(
                [h.Class('flex flex-col gap-2.5 sm:flex-row sm:flex-wrap')],
                [
                  buttonLink('Take the tour', Layout.TOUR_PATH, 'Signal', h),
                  buttonLink(
                    'Start the tutorial',
                    Layout.TUTORIAL_PATH,
                    'Outline',
                    h,
                  ),
                ],
              ),
            ],
          ),
          heroCodePanel(model, h),
        ],
      ),
    ],
  )

// ONE PROGRAM, ANNOTATED

// Rem, so the notes stay on their lines at any root font size.
const LINE_HEIGHT = 1.625
const CODE_TOP = 1.75
const NOTE_TITLE_CENTER = 2.4375

const annotationText = (
  annotation: Annotation,
  h: HtmlBuilder<Message>,
): ReadonlyArray<Html | string> =>
  Array.map(annotation.text, part =>
    typeof part === 'string'
      ? part
      : h.code([h.Class('font-mono text-[0.95em] text-ink')], [part.code]),
  )

const annotationNote = (
  annotation: Annotation,
  h: HtmlBuilder<Message>,
): Html => {
  const isLeft = annotation.side === 'Left'
  return h.keyed('div')(
    annotation.number,
    [
      h.Style({
        top: `${CODE_TOP + (annotation.line - 1) * LINE_HEIGHT + LINE_HEIGHT / 2 - NOTE_TITLE_CENTER}rem`,
      }),
      h.Class(
        `absolute inset-x-0 flex flex-col gap-2 ${isLeft ? 'items-end text-right' : 'items-start text-left'}`,
      ),
    ],
    [
      h.p(
        [h.Class('label text-signal')],
        [`${annotation.number} · ${annotation.kind}`],
      ),
      h.p(
        [
          h.Class(
            'relative text-2xl leading-[1.875rem] font-bold tracking-tight text-ink',
          ),
        ],
        [
          annotation.title,
          h.span(
            [
              h.AriaHidden(true),
              h.Class(
                `absolute top-1/2 flex w-10 items-center ${isLeft ? '-right-12' : '-left-12 flex-row-reverse'}`,
              ),
            ],
            [
              h.span([
                h.Class(
                  'size-[7px] shrink-0 rounded-full border border-signal',
                ),
              ]),
              h.span([
                h.Class('h-0 flex-1 border-t border-dashed border-signal'),
              ]),
            ],
          ),
        ],
      ),
      h.p(
        [h.Class('pt-0.5 text-base leading-6 text-body')],
        annotationText(annotation, h),
      ),
    ],
  )
}

const isAnnotatedLine = (line: number): boolean =>
  Array.some(
    ANNOTATIONS,
    annotation => line >= annotation.firstLine && line <= annotation.lastLine,
  )

const annotatedCodeRow = (
  line: string,
  number: number,
  h: HtmlBuilder<Message>,
): Html =>
  h.keyed('div')(
    `${number}`,
    [
      h.Class(
        `flex h-[1.625rem] items-center gap-6 border-l-2 pr-8 pl-6 ${isAnnotatedLine(number) ? 'border-signal bg-signal-soft/40' : 'border-transparent'}`,
      ),
    ],
    [
      h.span(
        [
          h.AriaHidden(true),
          h.Class('w-5 shrink-0 text-right text-code-gutter select-none'),
        ],
        [`${number}`],
      ),
      h.code([h.Class('whitespace-pre')], codeLine(line, h)),
    ],
  )

const annotatedCodePanel = (h: HtmlBuilder<Message>): Html =>
  h.figure(
    [
      h.Class(
        'flex min-w-0 flex-col overflow-hidden rounded-md bg-code text-code-plain',
      ),
    ],
    [
      h.pre(
        [h.Class('overflow-x-auto pt-7 pb-5 text-[0.8125rem] xl:text-sm')],
        Array.map(codeLines(ANNOTATED_CODE), (line, index) =>
          annotatedCodeRow(line, index + 1, h),
        ),
      ),
      h.figcaption(
        [
          h.Class(
            'flex gap-6 border-t border-dashed border-code-divider px-6 py-4 font-mono text-sm text-code-label',
          ),
        ],
        [
          h.span([h.Class('w-5 shrink-0 text-right')], ['//']),
          h.span(
            [],
            [
              'order(2) : Effect<',
              h.span([h.Class('text-code-plain')], ['i32']),
              ' ',
              h.span([h.Class('text-signal')], ['!']),
              ' OrderError ',
              h.span([h.Class('text-signal')], ['?']),
              ' Stock>',
            ],
          ),
        ],
      ),
    ],
  )

const typeKey = (h: HtmlBuilder<Message>): Html => {
  const key = (symbol: Html | string, text: string): Html =>
    h.div(
      [h.Class('flex items-baseline gap-3')],
      [
        h.span(
          [h.Class('w-7 font-mono text-lg font-bold text-ink md:w-auto')],
          [symbol],
        ),
        h.span([h.Class('text-[0.9375rem] text-body')], [text]),
      ],
    )
  return h.div(
    [
      h.Class(
        'flex flex-col gap-4 border-y border-rule py-6 lg:flex-row lg:items-center lg:gap-12 lg:border-b-0 lg:py-0 lg:pt-8',
      ),
    ],
    [
      h.p(
        [h.Class('font-mono text-[1.375rem] text-muted md:text-2xl')],
        [
          'Effect<',
          h.span([h.Class('font-bold text-ink')], ['A']),
          ' ',
          h.span([h.Class('font-bold text-signal')], ['!']),
          ' ',
          h.span([h.Class('font-bold text-ink')], ['E']),
          ' ',
          h.span([h.Class('font-bold text-signal')], ['?']),
          ' ',
          h.span([h.Class('font-bold text-ink')], ['R']),
          '>',
        ],
      ),
      h.div(
        [h.Class('flex flex-col gap-2 lg:flex-row lg:gap-12')],
        [
          key('A', 'what it returns'),
          key(
            h.span([], [h.span([h.Class('text-signal')], ['!']), 'E']),
            'how it can fail',
          ),
          key(
            h.span([], [h.span([h.Class('text-signal')], ['?']), 'R']),
            'what it needs',
          ),
        ],
      ),
      h.a(
        [
          h.Href(Layout.EFFECTS_GUIDE_PATH),
          h.Class(
            'hidden items-center gap-1.5 text-base font-semibold underline underline-offset-4 hover:text-signal lg:ml-auto lg:flex',
          ),
        ],
        ['Effects in Silk', Icon.arrowRight('size-4', h)],
      ),
    ],
  )
}

const annotatedDesktop = (h: HtmlBuilder<Message>): Html => {
  const notes = (side: Side): Html =>
    h.div(
      [h.Class('relative')],
      pipe(
        ANNOTATIONS,
        Array.filter(annotation => annotation.side === side),
        Array.map(annotation => annotationNote(annotation, h)),
      ),
    )
  return h.div(
    [
      h.Class(
        'hidden grid-cols-[15.5rem_minmax(0,1fr)_15.5rem] gap-12 xl:grid',
      ),
    ],
    [notes('Left'), annotatedCodePanel(h), notes('Right')],
  )
}

const snippet = (
  firstLine: number,
  lastLine: number,
  h: HtmlBuilder<Message>,
): Html =>
  h.pre(
    [
      h.Class(
        'overflow-x-auto rounded-md border-l-2 border-signal bg-code py-3.5 text-xs leading-5 text-code-plain',
      ),
    ],
    pipe(
      codeLines(ANNOTATED_CODE),
      Array.map((line, index) => ({ line, number: index + 1 })),
      Array.filter(({ number }) => number >= firstLine && number <= lastLine),
      Array.map(({ line, number }) =>
        h.keyed('div')(
          `${number}`,
          [h.Class('flex gap-3.5 px-3.5')],
          [
            h.span(
              [
                h.AriaHidden(true),
                h.Class('w-4 shrink-0 text-right text-code-gutter select-none'),
              ],
              [`${number}`],
            ),
            h.code([h.Class('whitespace-pre')], codeLine(line, h)),
          ],
        ),
      ),
    ),
  )

const annotatedSteps = (h: HtmlBuilder<Message>): Html =>
  h.ol(
    [h.Class('flex flex-col gap-10 xl:hidden')],
    pipe(
      ANNOTATIONS,
      Array.sort(
        Order.mapInput(
          Order.Number,
          (annotation: Annotation) => annotation.line,
        ),
      ),
      Array.map(annotation =>
        h.keyed('li')(
          annotation.number,
          [h.Class('flex flex-col gap-3')],
          [
            h.p(
              [h.Class('label text-signal')],
              [`${annotation.number} · ${annotation.kind}`],
            ),
            h.h3(
              [h.Class('text-[1.375rem] leading-7 font-bold tracking-tight')],
              [annotation.title],
            ),
            h.p(
              [h.Class('text-[0.9375rem] leading-[1.55] text-body')],
              annotationText(annotation, h),
            ),
            snippet(annotation.firstLine, annotation.lastLine, h),
          ],
        ),
      ),
    ),
  )

const annotated = (h: HtmlBuilder<Message>): Html =>
  h.section(
    [h.Class('band')],
    [
      h.div(
        [h.Class(`${container} flex flex-col gap-10 py-16 md:gap-16 md:py-28`)],
        [
          sectionHeader('01 · How it reads', 'One program, annotated', h),
          typeKey(h),
          annotatedDesktop(h),
          annotatedSteps(h),
        ],
      ),
    ],
  )

const topics = (h: HtmlBuilder<Message>): Html =>
  h.section(
    [h.Class('border-t border-rule')],
    [
      h.div(
        [h.Class(`${container} flex flex-col gap-10 py-16 md:gap-16 md:py-28`)],
        [
          sectionHeader('02 · Next steps', 'Explore Silk', h),
          h.div(
            [h.Class('grid gap-10 md:grid-cols-3 md:gap-12')],
            Array.map(TOPICS, topic =>
              h.keyed('article')(
                topic.name,
                [h.Class('flex flex-col gap-4 border-t-2 border-ink pt-6')],
                [
                  h.p([h.Class('label text-signal')], [topic.tag]),
                  h.h3(
                    [
                      h.Class(
                        'text-[1.875rem] leading-none font-extrabold tracking-tighter md:text-[2.5rem]',
                      ),
                    ],
                    [topic.name],
                  ),
                  h.p(
                    [h.Class('text-base leading-[1.6] text-body md:text-lg')],
                    [topic.text],
                  ),
                  textLink(topic.link, topic.href, h),
                ],
              ),
            ),
          ),
        ],
      ),
    ],
  )

// CLOSING

const closing = (h: HtmlBuilder<Message>): Html =>
  h.section(
    [h.Class('signal-band')],
    [
      h.div(
        [h.Class(`${container} flex flex-col gap-7 py-18 md:gap-10 md:py-32`)],
        [
          h.p([h.Class('label')], ['Development builds']),
          h.h2(
            [
              h.Class(
                'max-w-[72rem] text-[3.25rem] leading-none font-extrabold tracking-display text-white md:text-[9rem] md:leading-[0.95]',
              ),
            ],
            ['Build your first program.'],
          ),
          h.p(
            [
              h.Class(
                'max-w-[45rem] text-[1.0625rem] leading-[1.55] md:text-[1.375rem]',
              ),
            ],
            [
              'Start with silk init, then change the greeting and run it again. In the tutorial, you’ll build and test an inventory program.',
            ],
          ),
          h.div(
            [
              h.Class(
                'flex flex-col gap-6 pt-2 md:flex-row md:items-center md:justify-between',
              ),
            ],
            [
              h.div(
                [h.Class('flex flex-col gap-2.5 sm:flex-row')],
                [
                  buttonLink('Take the tour', Layout.TOUR_PATH, 'Ink', h),
                  h.a(
                    [
                      h.Href(Layout.TUTORIAL_PATH),
                      h.Class(
                        'inline-flex items-center justify-center rounded border border-white px-6 py-3.5 text-base font-semibold text-white hover:bg-white hover:text-ink',
                      ),
                    ],
                    ['Start the tutorial'],
                  ),
                ],
              ),
              h.a(
                [
                  h.Href(releasesRouter()),
                  h.Class(
                    'inline-flex items-center gap-1.5 font-mono text-[0.8125rem] hover:underline',
                  ),
                ],
                [
                  'Browse downloads and checksums',
                  Icon.arrowRight('size-3.5', h),
                ],
              ),
            ],
          ),
        ],
      ),
    ],
  )

export const view = (model: Model, h: HtmlBuilder<Message>): Html =>
  Layout.page('Home', [hero(model, h), annotated(h), topics(h), closing(h)], h)

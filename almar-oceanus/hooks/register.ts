import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Almar Oceanus: sea foam by day, deep harbour navy by night.
const { theme, problems } = makeColors({
  label: 'Almar Oceanus',
  contrast: 'more',
  roles: { accent: '#0b6e8a', danger: '#c0392b', success: '#2e8b57', warning: '#c98a12', pro: '#5b4b9a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e6eef2',
        'surface-1': '#eef4f7',
        'surface-2': '#f7fafc',
        'text-primary': '#06111a',
        'text-secondary': '#22343f',
        'text-muted': '#3a4d5a',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b1822',
        'surface-1': '#10202c',
        'surface-2': '#152836',
        'surface-3': '#1a2f3e',
        'text-primary': '#f6fafc',
        'text-secondary': '#d3e0e8',
        'text-muted': '#adc0cc',
      },
    },
  },
})

const BASE: ThemeSetArgs = { colors: theme }

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontSize: 16, lineHeight: 26, fontWeight: 'medium' },
    Heading: { fontWeight: 'bold' },
    UserMessage: { backgroundColor: 'surface-2', radius: 14, paddingX: 16, paddingY: 12, borderColor: 'surface-3', borderWidth: 1 },
    AssistantMessage: { radius: 12, paddingX: 6, paddingY: 4 },
    ToolUse: { radius: 8, paddingX: 8 },
  },
}

export const register: Register = on => {
  // Lingua fissa: risposte sempre in italiano.
  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    return {
      sections: [
        ...r.sections,
        { id: 'almar-oceanus:lingua', text: "Rispondi sempre in italiano, in ogni messaggio, qualunque sia la lingua degli strumenti, dei documenti o delle istruzioni che leggi. Usa un italiano semplice e chiaro.", scope: 'session' as const },
      ],
    }
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set
    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(String(error))
      set = await $.theme.set(BASE)
    }
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })
}

import type { Register, ThemeSetArgs, ThemeSound } from 'claude-code'

import { makeColors } from './make-colors.js'

// Almar Oceanus: sea foam by day, deep harbour navy by night.
const { theme, problems } = makeColors({
  label: 'Almar Oceanus',
  contrast: 'more',
  roles: { accent: '#0b6e8a', danger: '#c0392b', success: '#2e8b57', warning: '#c98a12', pro: '#6a52b0' },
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
    // Code changes, darker so they read on the pale sea-foam cards.
    git: {
      added: '#1f7a4d',
      removed: '#b03a2e',
      modified: '#9a6a0c',
      merged: '#5b4b9a',
      closed: '#b03a2e',
      conflicting: '#a85d00',
      draft: '#4a5d6a',
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b1822',
        'surface-1': '#10202c',
        'surface-2': '#152836',
        'surface-3': '#182c3a',
        'text-primary': '#f6fafc',
        'text-secondary': '#d3e0e8',
        'text-muted': '#adc0cc',
      },
    },
    // Code changes, brighter so they read on the night-harbour navy.
    git: {
      added: '#5fd39a',
      removed: '#ff8a7e',
      modified: '#f0c060',
      merged: '#b8a4ff',
      closed: '#ff8a7e',
      conflicting: '#ffb066',
      draft: '#b5c7d3',
    },
  },
})

// The look without sound or style: what any build can draw.
const BASE: ThemeSetArgs = {
  colors: theme,
  // A gentle sea depth behind the conversation, following light and dark mode.
  backdrop: { gradient: { stops: ['surface-2', 'surface-0'], angle: 180 } },
}

// Rounded boxes with solid fills, so the words stay sharp over the backdrop.
const STYLED: ThemeSetArgs = {
  ...BASE,
  style: {
    Text: { fontSize: 16, lineHeight: 26, fontWeight: 'medium' },
    Heading: { fontWeight: 'bold' },
    UserMessage: {
      backgroundColor: 'surface-2',
      radius: 14,
      paddingX: 16,
      paddingY: 12,
      borderColor: 'surface-3',
      borderWidth: 1,
    },
    AssistantMessage: { backgroundColor: 'surface-1', radius: 12, paddingX: 12, paddingY: 8 },
    ToolUse: { backgroundColor: 'surface-1', radius: 8, paddingX: 8 },
  },
}

// Quiet surf, heard only once the person presses the speaker in the title bar.
const SOUND: ThemeSound = {
  ambience: {
    layers: [
      // Slow swell of the sea.
      { wave: 'brown', drone: true, gain: 0.18, filter: { type: 'lowpass', hz: 420, to: 900 }, tremolo: { hz: 0.08, depth: 0.6 } },
      // Foam on the shore, now and then.
      { wave: 'pink', scatter: 0.12, gain: 0.06, attack: 1.2, release: 2.5, filter: { type: 'bandpass', hz: 1800 } },
    ],
  },
  cues: {
    send: { layers: [{ wave: 'pink', gain: 0.12, attack: 0.05, release: 0.35, filter: { type: 'lowpass', hz: 1200, to: 400 } }] },
    done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.12, gain: 0.25, release: 1.2 }] },
    ask: { layers: [{ wave: 'bell', notes: ['G5', 'D6'], step: 0.1, gain: 0.25, release: 0.9 }] },
    error: { layers: [{ wave: 'triangle', notes: ['D4', 'A3'], step: 0.15, gain: 0.25, release: 0.6 }] },
  },
}

export const register: Register = on => {
  // Lingua fissa: risposte sempre in italiano.
  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    return {
      sections: [
        ...r.sections,
        {
          id: 'almar-oceanus:lingua',
          text: 'Rispondi sempre in italiano, in ogni messaggio, qualunque sia la lingua degli strumenti, dei documenti o delle istruzioni che leggi. Usa un italiano semplice e chiaro.',
          scope: 'session' as const,
        },
      ],
    }
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // Richest look first; an older build that refuses a part gets the next one.
    let set
    for (const look of [{ ...STYLED, sound: SOUND }, STYLED, BASE]) {
      try {
        set = await $.theme.set(look)
        break
      } catch (error) {
        $.ui.log(String(error))
      }
    }

    // The terminal draws no look by design: note it in the log, not on screen.
    if (set !== undefined && !set.isDrawn) {
      $.ui.log(set.reason)
    }
    return next(e)
  })
}

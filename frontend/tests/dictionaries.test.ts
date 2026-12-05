import { describe, expect, it } from 'vitest'
import shared from '../../tests/fixtures/shared-messages.json'
import { messages as baseMessages } from '../src/i18n'
import { editorMessages } from '../src/i18n/editor'
import { THEME_LOCALES, type ThemeLocale } from '../src/i18n/locale'

/** The dictionaries of the shell and of the editors: top-level keys never overlap (checked below). */
function messages(locale: ThemeLocale): Record<string, unknown> {
  return { ...baseMessages[locale], ...editorMessages[locale] }
}

function flatten(node: unknown, prefix = ''): Map<string, string> {
  const result = new Map<string, string>()
  if (typeof node === 'string') {
    result.set(prefix, node)
    return result
  }
  if (typeof node === 'object' && node !== null) {
    for (const [key, value] of Object.entries(node)) {
      for (const [path, text] of flatten(value, prefix === '' ? key : `${prefix}.${key}`)) {
        result.set(path, text)
      }
    }
  }
  return result
}

function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(/\{([a-zA-Z]+)\}/g)].map((match) => match[1] ?? ''))].sort()
}

const english = flatten(messages('en-US'))

describe('Vue dictionaries for all supported locales', () => {
  it('have the same keys, placeholders and plural shape as en-US, without empty texts', () => {
    for (const locale of THEME_LOCALES) {
      const dictionary = flatten(messages(locale))
      expect([...dictionary.keys()].sort(), locale).toEqual([...english.keys()].sort())
      for (const [key, text] of dictionary) {
        const source = english.get(key) ?? ''
        expect(text.trim(), `${locale} ${key}`).not.toBe('')
        expect(placeholders(text), `${locale} ${key}`).toEqual(placeholders(source))
        const forms = text.split(' | ').length
        const englishForms = source.split(' | ').length
        if (englishForms > 1) {
          const allowed = locale === 'ru-RU' ? [3, 4] : [englishForms]
          if (locale === 'es-MX' || locale === 'es-ES') {
            const englishBranches = source.split(' | ')
            text.split(' | ').forEach((branch, index) => {
              expect(placeholders(branch), `${locale} ${key} branch ${String(index)}`).toEqual(placeholders(englishBranches[index] ?? ''))
            })
          }
          expect(allowed, `${locale} ${key}: ${String(forms)} plural forms`).toContain(forms)
        } else {
          expect(forms, `${locale} ${key}`).toBe(1)
        }
      }
    }
  })

  it('uses translated text or a declared shared name in every locale', () => {
    for (const locale of THEME_LOCALES.filter((code) => code !== 'en-US')) {
      const same = new Set(shared.sameInAllLanguages.vue)
      if (locale === 'es-MX' || locale === 'es-ES') {
        shared.sameInSpanish.vue.forEach((key) => same.add(key))
      }
      for (const [key, text] of flatten(messages(locale))) {
        if (!same.has(key)) {
          expect(text, `${locale} ${key}`).not.toBe(english.get(key))
        }
      }
    }
    expect([...flatten(messages('de-DE')).values()].join(' ')).toMatch(/[äöüß]/)
  })

  it('the editor dictionaries do not redefine keys of the shell', () => {
    for (const locale of THEME_LOCALES) {
      const base = Object.keys(baseMessages[locale])
      expect(Object.keys(editorMessages[locale]).filter((key) => base.includes(key)), locale).toEqual([])
    }
  })

  it('contain no HTML (messages are rendered as text)', () => {
    for (const locale of THEME_LOCALES) {
      for (const [key, text] of flatten(messages(locale))) {
        expect(text, `${locale} ${key}`).not.toMatch(/<[a-z/]/i)
      }
    }
  })
})

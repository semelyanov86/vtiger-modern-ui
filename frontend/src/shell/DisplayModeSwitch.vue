<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Moon, Sun } from '@lucide/vue'
import { savePreferences } from '../api/client'
import { ApiError } from '../api/guards'
import type { Bootstrap } from '../api/types'
import { announceDisplayMode, useDisplayMode } from '../boot/displayMode'
import { applyTokens, tokensFor } from '../boot/tokens'

const props = defineProps<{ bootstrap: Bootstrap }>()
const { t } = useI18n()
const mode = useDisplayMode(props.bootstrap.appearance.colorMode)
const busy = ref(false)
const error = ref('')

async function toggle(): Promise<void> {
  if (busy.value) return
  busy.value = true
  error.value = ''
  const next = mode.value === 'light' ? 'dark' : 'light'
  try {
    const revision = await savePreferences({ 'appearance.colorMode': next })
    applyTokens(tokensFor({ ...props.bootstrap.appearance, colorMode: next }))
    announceDisplayMode({ mode: next, revision })
  } catch (reason) {
    error.value = t('errors.' + (reason instanceof ApiError ? reason.code : 'MU_UNKNOWN'))
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <button
    type="button" role="switch" class="mu-mode-switch" data-mu-action="color-mode"
    :aria-label="t('displayMode.switchLabel')" :aria-checked="mode === 'dark'" :aria-disabled="busy" :title="t('displayMode.switchLabel')"
    @click.stop="toggle" @keydown.space.stop.prevent="!$event.repeat && toggle()" @keydown.enter.stop.prevent="!$event.repeat && toggle()"
  >
    <Sun :size="14" aria-hidden="true" /><span class="mu-mode-switch__track" aria-hidden="true"><span></span></span><Moon :size="14" aria-hidden="true" />
  </button>
  <span v-if="error" class="mu-mode-error" role="alert">{{ error }}</span>
</template>

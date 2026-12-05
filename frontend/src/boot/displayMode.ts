import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { ColorMode } from '../api/types'

export interface ModeChange { mode: ColorMode; revision: number }

declare global {
  interface WindowEventMap { 'modernui:color-mode': CustomEvent<ModeChange> }
}

export function announceDisplayMode(change: ModeChange): void {
  window.dispatchEvent(new CustomEvent('modernui:color-mode', { detail: change }))
}

/** Keep independently mounted settings, preferences and avatar controls in step without reloading a form. */
export function useDisplayMode(initial: ColorMode, changed?: (change: ModeChange) => void) {
  const mode = ref(initial)
  const update = (event: CustomEvent<ModeChange>): void => {
    mode.value = event.detail.mode
    changed?.(event.detail)
  }
  onMounted(() => { window.addEventListener('modernui:color-mode', update); })
  onBeforeUnmount(() => { window.removeEventListener('modernui:color-mode', update); })
  return mode
}

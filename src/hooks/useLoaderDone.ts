import { useSyncExternalStore } from 'react'
import { isLoaderDone, onLoaderDone } from '../lib/loader'

/** True once the page loader has finished, so entrance animations play in view instead of behind it. */
export function useLoaderDone() {
  return useSyncExternalStore(onLoaderDone, isLoaderDone, () => false)
}

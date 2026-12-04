import { createAudioEngine } from '@fc/audio';

/** The one sound output every page shares. Nothing is made until a page calls `unlock` from a click, tap or key. */
export const engine = createAudioEngine();

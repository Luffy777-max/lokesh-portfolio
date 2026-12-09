import { HotspotScreenPos } from '../types/portfolio';

type Listener = (hotspots: HotspotScreenPos[]) => void;

let latest: HotspotScreenPos[] = [];
const listeners = new Set<Listener>();

/**
 * The 3D canvas reprojects its hotspot anchors on every animation frame.
 * Routing that through React state re-rendered the whole `App` tree ~22x/s,
 * so the positions are published here instead and the overlay writes them
 * straight to the DOM.
 */
export const hotspotStore = {
  publish(next: HotspotScreenPos[]): void {
    latest = next;
    listeners.forEach((listener) => listener(next));
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    listener(latest);
    return () => {
      listeners.delete(listener);
    };
  },
  get(): HotspotScreenPos[] {
    return latest;
  },
};

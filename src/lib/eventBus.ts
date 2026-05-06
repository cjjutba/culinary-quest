/**
 * Tiny typed event bus used for React <-> Phaser communication.
 * Hand-rolled to avoid an extra dependency.
 */
export type GameEvents = {
  'phaser:ready': void;
  'phaser:sceneChange': { from: string; to: string };
  'phaser:exit': void;
  'react:pause': void;
  'react:resume': void;
  'analytics:attempt': {
    saveSlotIndex: number;
    timestamp: number;
    note: string;
  };
};

type Handler<T> = (payload: T) => void;
type EventName = keyof GameEvents;

class EventBus {
  private listeners = new Map<EventName, Set<Handler<unknown>>>();

  on<E extends EventName>(event: E, handler: Handler<GameEvents[E]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler as Handler<unknown>);
    return () => this.off(event, handler);
  }

  off<E extends EventName>(event: E, handler: Handler<GameEvents[E]>): void {
    const set = this.listeners.get(event);
    if (!set) return;
    set.delete(handler as Handler<unknown>);
  }

  emit<E extends EventName>(event: E, payload: GameEvents[E]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const handler of set) {
      try {
        (handler as Handler<GameEvents[E]>)(payload);
      } catch (err) {
        console.error(`[eventBus] handler for "${String(event)}" threw`, err);
      }
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

export const eventBus = new EventBus();

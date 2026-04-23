type EventHandler<T = unknown> = (payload: T) => void;

interface EventSubscription {
  unsubscribe: () => void;
}

type AnyHandler = EventHandler<unknown>;

class EventBusImpl {
  private handlers: Map<string, Set<AnyHandler>> = new Map();

  on<T = unknown>(event: string, handler: EventHandler<T>): EventSubscription {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler as AnyHandler);

    return {
      unsubscribe: () => this.off(event, handler as AnyHandler),
    };
  }

  off(event: string, handler: AnyHandler): void {
    const handlers = this.handlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  emit<T = unknown>(event: string, payload: T): void {
    const handlers = this.handlers.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          (handler as EventHandler<T>)(payload);
        } catch (error) {
          console.error(`Event handler error for "${event}":`, error);
        }
      });
    }
  }

  once<T = unknown>(event: string, handler: EventHandler<T>): EventSubscription {
    const subscription = this.on<T>(event, (payload) => {
      subscription.unsubscribe();
      handler(payload);
    });
    return subscription;
  }

  removeAll(event?: string): void {
    if (event) {
      this.handlers.delete(event);
    } else {
      this.handlers.clear();
    }
  }

  listenerCount(event: string): number {
    return this.handlers.get(event)?.size || 0;
  }
}

export const eventBus = new EventBusImpl();

export type { EventSubscription };
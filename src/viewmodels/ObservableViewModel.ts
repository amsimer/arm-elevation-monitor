/** Callback invoked after every state change. */
export type StateListener = () => void;

/**
 * Base class for all ViewModels: holds immutable screen state and notifies
 * subscribers when it changes. Contains no React code, so ViewModels can be
 * unit tested directly; the View connects through `useViewModelState`.
 */
export abstract class ObservableViewModel<TState extends object> {
  private currentState: TState;
  private readonly listeners = new Set<StateListener>();

  protected constructor(initialState: TState) {
    this.currentState = initialState;
  }

  /** The latest state. A new object after every change, never mutated. */
  get state(): TState {
    return this.currentState;
  }

  /**
   * Registers a listener for state changes.
   * @returns a function that removes the listener again.
   */
  subscribe = (listener: StateListener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Merges `changes` into a new state object and notifies all listeners. */
  protected setState(changes: Partial<TState>): void {
    this.currentState = { ...this.currentState, ...changes };
    this.listeners.forEach((listener) => listener());
  }
}

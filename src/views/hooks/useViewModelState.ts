import { useSyncExternalStore } from "react";

import type { ObservableViewModel } from "@/viewmodels/ObservableViewModel";

/**
 * Connects a ViewModel to a component: returns its current state and
 * re-renders the component whenever the ViewModel calls setState.
 * This is the only place where React meets the ViewModels.
 */
export function useViewModelState<TState extends object>(
  viewModel: ObservableViewModel<TState>,
): TState {
  return useSyncExternalStore(viewModel.subscribe, () => viewModel.state);
}

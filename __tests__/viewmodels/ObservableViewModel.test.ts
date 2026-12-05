import { ObservableViewModel } from "@/viewmodels/ObservableViewModel";

class CounterViewModel extends ObservableViewModel<{ count: number }> {
  constructor() {
    super({ count: 0 });
  }
  increment() {
    this.setState({ count: this.state.count + 1 });
  }
}

describe("ObservableViewModel", () => {
  // O1
  test("setState_notifiesListeners_untilTheyUnsubscribe", () => {
    const viewModel = new CounterViewModel();
    const listener = jest.fn();
    const unsubscribe = viewModel.subscribe(listener);

    viewModel.increment();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(viewModel.state).toEqual({ count: 1 });

    unsubscribe();
    viewModel.increment();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

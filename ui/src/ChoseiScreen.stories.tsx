import { ChoseiScreen, type ScreenState } from "./ChoseiScreen.js";

const meta = {
  title: "Chosei/ChoseiScreen",
  component: ChoseiScreen,
  args: { forcedState: "empty" as ScreenState },
  parameters: { layout: "fullscreen" },
};
export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const AllStates = {
  render: () => (
    <div className="chosei-storybook-grid">
      {states.map((state) => (
        <div key={state} data-awai-theme="light" data-state={state}>
          <ChoseiScreen forcedState={state} />
        </div>
      ))}
    </div>
  ),
};

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <ChoseiScreen forcedState={state} />
          </div>
        )),
      )}
    </div>
  ),
};

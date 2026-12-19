import { ActionButton, Dialog } from "@osdk/react-components/primitives";
import { Card, Field, Heading, Navigation, Stack } from "@awai/ui/react";
import type { ScreenState } from "./ChoseiScreen.js";

const meta = {
  title: "Chosei/ChoseiParts",
  component: Card,
  parameters: { layout: "padded" },
};
export default meta;

const states: ScreenState[] = ["loading", "empty", "denied", "error", "stale", "unknown"];

export const LightAndDark = {
  render: () => (
    <div>
      {(["light", "dark"] as const).flatMap((theme) =>
        states.map((state) => (
          <div key={`${theme}-${state}`} data-awai-theme={theme} data-state={state}>
            <Card>
              <Stack>
                <Heading level={2}>日程調整の部品（{state}）</Heading>
                <Field id={`chosei-field-${theme}-${state}`} label="日程調整の名前">
                  {(attributes) => <input {...attributes} defaultValue="月例の打ち合わせ" />}
                </Field>
                <Dialog isOpen onOpenChange={() => undefined} title={`日程調整を編集（${state}）`} footer={<ActionButton variant="primary">保存する</ActionButton>}>
                  <p>候補の日時を確かめます。</p>
                </Dialog>
                <Navigation label="調整の画面" current="chosei" items={[{ id: "chosei", label: "調整", href: "#chosei" }]} />
              </Stack>
            </Card>
          </div>
        )),
      )}
    </div>
  ),
};

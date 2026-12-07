import preview from "../../../.storybook/preview";
import type { ComponentProps } from 'react';
import { OdinDoubleSlider } from './index';

const PlacementOptionsList: ComponentProps<typeof OdinDoubleSlider>["tooltipPosition"][] = [
  "auto",
  "auto-end",
  "auto-start",
  "bottom",
  "bottom-end",
  "bottom-start",
  "left",
  "left-end",
  "left-start",
  "right",
  "right-end",
  "right-start",
  "top",
  "top-end",
  "top-start"
]

const meta = preview.meta({
  component: OdinDoubleSlider,
  argTypes : {
    tooltipPosition: {
      options: PlacementOptionsList
    }
  }
});

/** Default appearance of the Double Slider */
export const Default = meta.story();

/** Double Slider with Title */
export const WithTitle = meta.story({
  args: {
    title: "Demo Double Sliders"
  }
});

/** Double slider without the Min and Max Labels */
export const WithoutLabels = meta.story({
  args: {
    showMinMaxValues: false
  }
})

/** Disabled Double slider */
export const Disabled = meta.story({
  args: {
    disabled: true
  }
});
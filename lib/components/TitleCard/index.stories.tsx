import preview from '../../../.storybook/preview';

import { TitleCard } from './index';


const meta = preview.meta({
  component: TitleCard,
  argTypes: {
    children: {
      options: ['Normal', 'Bold', 'Italic'],
      mapping: {
        Normal: (<span>Normal</span>),
        Bold: (<b>Bold</b>),
        Italic: (<i>Italic</i>),
      },
      control: { type: 'radio' },
      table: {
        type: {
          summary: "ReactNode"
        }
      }
    }
  }
});


export const Default = meta.story({
  args: {
    title: "Story"
  }
});

export const Titleless = meta.story({
  args: {
    title: undefined
  }
})
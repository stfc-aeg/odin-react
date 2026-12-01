import type { Meta, StoryObj } from '@storybook/react-vite';

import { EndpointHexInput } from './EndpointHexInput';
import { transformMockCode, resetMockData, useAdapterEndpoint } from '../AdapterEndpoint/index.mock';
import { expect, spyOn } from 'storybook/test';

const meta = {
  component: EndpointHexInput,
  args: {
    endpoint: undefined,
    fullpath: "num_val",

  },
  argTypes: {
    endpoint: {
      table: {
        readonly: true
      }
    },
    fullpath: {
      table: {
        type: {
          summary: "string",
          detail: "Typescript can validate the path based on the AdapterEndpoint's Tree"
        }
      }
    },
    value: {
      table: {
        readonly: true
      },
      description: "Unused for Textbox, will always read from Adapter instead to display Parameter"
    }
  },
  parameters: {
    docs: {
      source: {
        transform: transformMockCode,
        language: "tsx"
      }
    }
  },
  render: (args) => {
    args.endpoint = useAdapterEndpoint("test", "http://localhost:1338");
    return <EndpointHexInput {...args} />
  },
  beforeEach: async () => {
    resetMockData();
  }
} satisfies Meta<typeof EndpointHexInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
  play: async ({ args, canvas, userEvent }) => {
    const put = spyOn(args.endpoint, "put").mockName("endpoint.put");
    const input = canvas.getByRole("textbox");
    const dropdown = canvas.getByRole("button");

    await expect(input).toHaveDisplayValue(args.endpoint.data?.num_val as string);

    await userEvent.clear(input);
    await userEvent.type(input, "52");
    await expect(put).not.toHaveBeenCalled();
    await userEvent.keyboard("[Enter]");

    await expect(put).toHaveBeenCalledWith({ value: 52 }, "num_val");

    await userEvent.click(dropdown);
    const hexButton = canvas.getByText("Hexadecimal");

    await userEvent.click(hexButton);
    await expect(input).toHaveDisplayValue(args.endpoint.data!.num_val!.toString(16));

    await userEvent.clear(input);
    await userEvent.type(input, "1A");
    await userEvent.keyboard("[Enter]");
    await expect(put).toHaveBeenCalledWith({ value: parseInt("1A", 16) }, "num_val");

  }
};
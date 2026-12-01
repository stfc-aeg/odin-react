import type { Meta, StoryObj } from '@storybook/react-vite';

import { EndpointHexInput } from './EndpointHexInput';
import { transformMockCode, useAdapterEndpoint } from '../AdapterEndpoint/index.mock';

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
  }
} satisfies Meta<typeof EndpointHexInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {},
};
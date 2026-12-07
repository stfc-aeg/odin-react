import preview from "../../../.storybook/preview";

import { HexInput } from './index';
import { InputGroup } from 'react-bootstrap';

const meta = preview.meta({
  component: HexInput,
  args: {
    value: 250,
    defaultBase: 16
  }
});

/** Default useage of the HexInput Component */
export const Default = meta.story({});

/** The Inline property can be used to render as part of a parent InputGroup */
export const Inline = meta.story({
  args: {
    inline: true
  },
  render: (args) => {
    return (
      <InputGroup>
        <InputGroup.Text>Hexadecimal Input</InputGroup.Text>
        <HexInput {...args} />
      </InputGroup>)
  }
});

/** Because of the way the HexInput is rendered, it can't be wrapped in a FloatingLabel component as standard. Set the FloatingLabel property to provide one.  */
export const FloatingLabel = meta.story({

  args: {
    floatingLabel: "Hexadecimal Input"
  }
});

/** The Min, Max, and Step properties of the standard Form.Control component also work with the HexInput */
export const MinMaxAndStep = meta.story({

  args: {
    min: 0,
    max: 2 ** 8,
    step: 8
  }
});

export const OnChangeHandler = meta.story({
  args: {
    onChange: (event) => console.log("STORY CHANGE", event.target.value)
  }
});
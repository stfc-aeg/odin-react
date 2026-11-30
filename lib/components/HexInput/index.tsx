import { useState, useRef, useEffect, ComponentProps } from "react";
import { Dropdown, DropdownButton, FloatingLabel, Form, FormControlProps, InputGroup } from "react-bootstrap";

type BaseOptions = 16 | 10 | 2;

interface HexInputProps extends FormControlProps {
  value?: number;
  /** Starting Base for the input */
  defaultBase?: BaseOptions;
  /** Optional floating label text for the input*/
  floatingLabel?: string;
  /**
   * Set to true to render the input and dropdown separatly, so they can be included in a parent InputGroup or Form.
   */
  inline?: boolean;
}

/**
 * Special Input box that can show a numerical value in standard Decimal, Hexadecimal, or Binary, with an integrated dropdown for selection.
 */
const HexInput = ({ defaultBase = 10, floatingLabel, value = 0, inline = false, onChange, onKeyDown, ...rest }: HexInputProps) => {

  const [base, setBase] = useState(defaultBase);
  const [val, setVal] = useState(value ?? 0);
  const [buttonTitle, setTitle] = useState(defaultBase == 10 ? "Decimal" : defaultBase == 16 ? "Hexidecimal" : "Binary");

  const min = rest.min != undefined ? Number(rest.min) : undefined;
  const max = rest.max != undefined ? Number(rest.max) : undefined;
  const step = Number(rest.step ?? 1);

  const component = useRef<HTMLInputElement>(null);

  const onChangeHandler: FormControlProps["onChange"] = (event) => {

    const target = event.target as HTMLInputElement;
    const strippedVal = target.value.replace("0x", "0").replace("0b", "0");
    const val = strippedVal ? parseInt(strippedVal, base) : 0;
    setVal(val);

    if (onChange != null) {
      //trigger the onChange event from props, with the parsed value
      target.value = val.toString();
      onChange(event);
    }

  }

  const stepDownVal = (prev: number) => {
    return Math.max(min ?? prev - step, prev - step);
  }

  const stepUpVal = (prev: number) => {
    return Math.min(max ?? prev + step, prev + step);
  }

  const onKeyDownHandler: FormControlProps["onKeyDown"] = (event) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setVal(stepDownVal);
        break
      case "ArrowUp":
        event.preventDefault();
        setVal(stepUpVal);
        break;
    }

    if (onKeyDown) {
      onKeyDown(event);
    }
  }

  const onSelectHandler: ComponentProps<typeof DropdownButton>["onSelect"] = (eventKey) => {
    const newBase = parseInt(eventKey ?? "10") as BaseOptions;
    setBase(newBase);
    setTitle(newBase == 10 ? "Decimal" : newBase == 16 ? "Hexadecimal" : "Binary");

  }

  // Gotta declare the scroll handler in a UseEffect, as doing it the normal way means we can't stop
  // the default action when scrolling, which is to scroll the page.
  useEffect(() => {
    /**
   * Provide the ability to use the mouse wheel to increment/decrement the value, like a standard number input field
   */    
    const onScrollHandler = (event: WheelEvent) => {
      event.preventDefault();
      if (document.activeElement == component.current) {
        const direction = event.deltaY;
        if (direction > 0) {
          setVal(stepDownVal);
        } else {
          setVal(stepUpVal);
        }
      }
    }

    const input = component.current;

    if(input) {
      input.addEventListener("wheel", onScrollHandler, {passive: false});
    }

    return () => {
      input?.removeEventListener("wheel", onScrollHandler);
    }

  }, [stepDownVal, stepUpVal])

  const BaseSelector = (
    <DropdownButton title={buttonTitle} onSelect={onSelectHandler} flip>
      <Dropdown.Item eventKey={10} key="dec" active={base == 10}>
        Decimal
      </Dropdown.Item>
      <Dropdown.Item eventKey={16} key="hex" active={base == 16}>
        Hexadecimal
      </Dropdown.Item>
      <Dropdown.Item eventKey={2} key="bin" active={base == 2}>
        Binary
      </Dropdown.Item>
    </DropdownButton>
  )

  const InputBox = (
    <>
      {floatingLabel ?
        <FloatingLabel label={floatingLabel}>
          <Form.Control ref={component} value={val.toString(base).toUpperCase()}
            onChange={onChangeHandler} onKeyDown={onKeyDownHandler}
            {...rest} />
        </FloatingLabel>
        :
        <Form.Control ref={component} value={val.toString(base).toUpperCase()}
          onChange={onChangeHandler} onKeyDown={onKeyDownHandler}
          {...rest} />
      }
    </>
  )

  if (inline) {
    return (
      <>
        {base != 10 &&
          <InputGroup.Text>{base == 16 ? "0x" : "0b"}</InputGroup.Text>}
        {InputBox}
        {BaseSelector}
      </>
    )
  } else {
    return (
      <InputGroup size={rest.size}>
        {base != 10 &&
          <InputGroup.Text>{base == 16 ? "0x" : "0b"}</InputGroup.Text>}
        {InputBox}
        {BaseSelector}
      </InputGroup>
    )
  }
}

export { HexInput }
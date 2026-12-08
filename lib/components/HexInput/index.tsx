import React, { useState, useRef, useEffect, ComponentProps, ComponentPropsWithRef } from "react";
import { Dropdown, DropdownButton, FloatingLabel, Form, FormControlProps, InputGroup } from "react-bootstrap";

type BaseOptions = 16 | 10 | 2;

interface HexInputProps extends FormControlProps {
  value?: number;
  /** Starting Base for the input */
  defaultBase?: BaseOptions;
  /** List of Bases to provide options for. */
  allowedBases?: BaseOptions[];
  /** Optional floating label text for the input*/
  floatingLabel?: string;
  /**
   * Set to true to render the input and dropdown separatly, so they can be included in a parent InputGroup or Form.
   */
  inline?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

/**
 * Special Input box that can show a numerical value in standard Decimal, Hexadecimal, or Binary, with an integrated dropdown for selection.
 */
const HexInput = ({ defaultBase = 16, allowedBases = [2, 10, 16], floatingLabel, value = 0, inline = false, onChange, onKeyDown, ref, ...rest }: HexInputProps) => {

  const [base, setBase] = useState(allowedBases.includes(defaultBase) ? defaultBase : allowedBases[0]);
  const [val, setVal] = useState(value ?? 0);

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
    const val = Math.max(min ?? prev - step, prev - step);
    return Math.min(val, max ?? val);
  }

  const stepUpVal = (prev: number) => {
    const val = Math.min(max ?? prev + step, prev + step);
    return Math.max(val, min ?? val);
  }

  const onKeyDownHandler: FormControlProps["onKeyDown"] = (event) => {
    switch (event.key) {
      case "ArrowDown":
        {
          event.preventDefault();
          const newVal = stepDownVal(val);
          if (newVal != val) {
            setVal(newVal);
            if (onChange != null) {
              const newEvent: React.ChangeEvent<HTMLInputElement> = Object.assign(
                event as unknown as React.ChangeEvent<HTMLInputElement>,
                {
                  target: Object.assign(event.target, { value: newVal }),
                }
              )

              onChange(newEvent);
            }
          }
          break;
        }
      case "ArrowUp":
        {
          event.preventDefault();
          const newVal = stepUpVal(val);
          if (newVal != val) {
            setVal(newVal);
            if (onChange != null) {
              const newEvent: React.ChangeEvent<HTMLInputElement> = Object.assign(
                event as unknown as React.ChangeEvent<HTMLInputElement>,
                {
                  target: Object.assign(event.target, { value: newVal }),
                }
              )

              onChange(newEvent);
            }
          }
          break;
        }
    }

    if (onKeyDown) {
      onKeyDown(
        Object.assign(
          event, { target: Object.assign(event.target, { value: val }) }
        )
      );
    }
  }

  const onSelectHandler: ComponentProps<typeof DropdownButton>["onSelect"] = (eventKey) => {
    const newBase = parseInt(eventKey ?? "10") as BaseOptions;
    setBase(newBase);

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
        let newVal = val;
        if (direction > 0) {
          newVal = stepDownVal(val);
        } else {
          newVal = stepUpVal(val);
        }
        if (newVal != val) {
          setVal(newVal);
          if (onChange != null) {
            const newEvent: React.ChangeEvent<HTMLInputElement> = Object.assign(
              {
                target: Object.assign(component.current!, { value: newVal }),
              },
              event,
              {
                currentTarget: component.current!,
                nativeEvent: event,
                isDefaultPrevented: () => true,
                isPropagationStopped: () => true,
                persist: () => { }
              },
            )
            onChange(newEvent);
          }
        }
      }
    }

    const input = component.current;

    if (input) {
      input.addEventListener("wheel", onScrollHandler, { passive: false });
    }

    return () => {
      input?.removeEventListener("wheel", onScrollHandler);
    }

  }, [stepDownVal, stepUpVal]);

  useEffect(() => {
    setVal(value)
  }, [value]);

  const BaseSelector = (
    allowedBases.length == 1 ? <InputGroup.Text>{base == 10 ? "0d" : base == 16 ? "0x" : "0b"}</InputGroup.Text> :
    <DropdownButton title={base == 10 ? "0d" : base == 16 ? "0x" : "0b"} onSelect={onSelectHandler} disabled={allowedBases.length == 1}>
      {allowedBases.includes(10) &&
        <Dropdown.Item eventKey={10} key="dec" active={base == 10}>
          Decimal
        </Dropdown.Item>
      }
      {allowedBases.includes(16) &&
        <Dropdown.Item eventKey={16} key="hex" active={base == 16}>
          Hexadecimal
        </Dropdown.Item>
      }
      {allowedBases.includes(2) &&
        <Dropdown.Item eventKey={2} key="bin" active={base == 2}>
          Binary
        </Dropdown.Item>
      }
    </DropdownButton>
  )

  const assignRefs = (element: HTMLInputElement) => {
    component.current = element;
    if (typeof ref === "function") {
      ref(element);
    } else if (ref != null) {
      ref.current = element;
    }
  }

  const InputBox = (
    <>
      {floatingLabel ?
        <FloatingLabel label={floatingLabel}>
          <Form.Control ref={assignRefs} value={val.toString(base).toUpperCase()}
            onChange={onChangeHandler} onKeyDown={onKeyDownHandler}
            {...rest} />
        </FloatingLabel>
        :
        <Form.Control ref={assignRefs} value={val.toString(base).toUpperCase()}
          onChange={onChangeHandler} onKeyDown={onKeyDownHandler}
          {...rest} />
      }
    </>
  )

  if (inline) {
    return (
      <>
        {BaseSelector}
        {InputBox}

      </>
    )
  } else {
    return (
      <InputGroup size={rest.size}>
        {BaseSelector}
        {InputBox}
      </InputGroup>
    )
  }
}

export { HexInput };
export type { HexInputProps };
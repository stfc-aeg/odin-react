import { CSSProperties, useEffect, useRef, useState } from "react";
import { getValueFromPath } from "../AdapterEndpoint";
import type { MetadataValue, ParamTree } from '../AdapterEndpoint/AdapterEndpoint.types';
import { HexInput, type HexInputProps } from "../HexInput";
import { type ArgType, type EndpointProps, useRequestHandler } from "./util";


type EndpointHexInputProps<PreArgs extends ArgType, PostArgs extends ArgType, Tree extends Record<Extract<keyof Tree, string>, ParamTree>> =
  EndpointProps<PreArgs, PostArgs, Tree> & Omit<HexInputProps, keyof EndpointProps<PreArgs, PostArgs, Tree>>;


/**
 * Specialised Hex Input component designed to perform PUT requests to a parameter in an Odin Control Adapter when the value is set.
 * 
 * Based on the HexInput component, so all props available on that component can also be set here.
 * No matter what base the HexInput is displaying in, the value sent to the endpoint will be in decimal.
 */


const EndpointHexInput = <PreArgs extends ArgType, PostArgs extends ArgType, Tree extends Record<Extract<keyof Tree, string>, ParamTree>>(
  { endpoint, fullpath, value, disabled, min, max,
    pre_method, pre_args,
    post_method, post_args,
    ...rest }: EndpointHexInputProps<PreArgs, PostArgs, Tree>
) => {

  const { requestHandler, data: endVal, disable } = useRequestHandler({
    endpoint, fullpath, value, disabled, pre_method, pre_args, post_method, post_args
  });

  const metaData: MetadataValue | undefined = getValueFromPath(endpoint.metadata, fullpath);
  const [editing, setEditing] = useState(false);
  const [compVal, setCompVal] = useState<number>(0);

  const compMin = min ?? metaData?.min;
  const compMax = max ?? metaData?.max;

  const component = useRef<HTMLInputElement>(null);

  const style: CSSProperties = editing ? { backgroundColor: "var(--bs-highlight-bg)" } : {};

  const onChangeHandler: HexInputProps["onChange"] = (event) => {
    const val = Number((event.target as HTMLInputElement).value);
    setCompVal(val);
    setEditing(!(val == endVal));
  }

  const onEnterHandler: HexInputProps["onKeyUp"] = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      const target = event.target as HTMLInputElement;
      const val = Number(target.value);
      requestHandler(val);
      setEditing(false);
    }
  }
 
  useEffect(() => {
    //Endpoint Value changed, update component value if need be.
    const newVal = getValueFromPath<HexInputProps["value"]>(endpoint.data, fullpath);

    // check if the component is not currently active
    if (document.activeElement !== component.current && !editing && typeof newVal !== "undefined") {
      setCompVal(newVal);
    }

  }, [endpoint.data, fullpath, editing, endVal]);

  return (
    <HexInput ref={component} onChange={onChangeHandler} onKeyDown={onEnterHandler} value={compVal}
      min={compMin} max={compMax} disabled={disable} style={style} {...rest} />
  )
}

export { EndpointHexInput }
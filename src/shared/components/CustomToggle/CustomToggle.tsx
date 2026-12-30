import * as React from "react";
import { ToggleButton, ToggleButtonProps } from "primereact/togglebutton";

// Shared toggle button built on PrimeReact.
const CustomToggle: React.FC<ToggleButtonProps> = (props) => (
  <ToggleButton {...props} />
);

export default CustomToggle;

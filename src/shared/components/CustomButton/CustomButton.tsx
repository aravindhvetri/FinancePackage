import * as React from "react";
import { Button, ButtonProps } from "primereact/button";

// Shared button built on PrimeReact.
const CustomButton: React.FC<ButtonProps> = (props) => <Button {...props} />;

export default CustomButton;

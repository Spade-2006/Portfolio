import React from "react";

export type ContainerWidth = "default" | "narrow" | "wide" | "full";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: ContainerWidth;
  children: React.ReactNode;
}

const widthStyles: Record<ContainerWidth, string> = {
  default: "max-w-[var(--max-content-width)]",
  narrow: "max-w-[var(--max-content-width-narrow)]",
  wide: "max-w-[var(--max-content-width-wide)]",
  full: "max-w-full",
};

export function Container({
  children,
  width = "default",
  className = "",
  ...props
}: ContainerProps) {
  return (
    <div
      className={`w-full mx-auto px-[var(--container-padding-x)] ${widthStyles[width]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}


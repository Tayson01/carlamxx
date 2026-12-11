import "react";

declare module "react" {
  // Lets style objects carry CSS custom properties (style={{ "--p": 0.5 }}) without casts.
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}

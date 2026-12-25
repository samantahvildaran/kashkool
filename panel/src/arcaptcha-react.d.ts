declare module "arcaptcha-react" {
  import { ComponentType } from "react";

  interface ArcaptchaWidgetProps {
    "site-key": string;
    callback?: (token: string) => void;
    invisible?: boolean;
    theme?: "light" | "dark";
    lang?: string;
  }

  interface ArcaptchaWidgetHandle {
    execute: () => Promise<string>;
    resetCaptcha: () => void;
  }

  export const ArcaptchaWidget: ComponentType<ArcaptchaWidgetProps>;
}

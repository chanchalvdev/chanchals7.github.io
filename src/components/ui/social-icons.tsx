import type { SVGProps } from "react";
import { Github, Linkedin, Youtube } from "lucide-react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

/** The X mark, drawn in the same outline style as the lucide icons. */
export function XIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 4h4.6L20 20h-4.6z" />
      <path d="M19.6 4l-6.7 7.6M11.1 12.4L4.4 20" />
    </svg>
  );
}

/** Medium's three-ellipse mark, outlined. */
export function MediumIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="7.5" cy="12" r="4.75" />
      <ellipse cx="16.25" cy="12" rx="2.25" ry="4.5" />
      <ellipse cx="21" cy="12" rx="0.75" ry="4" />
    </svg>
  );
}

export const socialIcons = {
  github: Github,
  linkedin: Linkedin,
  x: XIcon,
  medium: MediumIcon,
  youtube: Youtube,
} as const;

export type SocialKey = keyof typeof socialIcons;

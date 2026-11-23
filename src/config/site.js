import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";

/** Single source of truth for personal details shown across the desktop. */
export const SITE = {
  name: "Charuhas Reddy Balam",
  shortName: "CHARUHAS",
  role: "Software Developer",
  logoTag: "SOFTWARE DEVELOPER",
  email: "charuhasreddybalam@gmail.com",
  resume: {
    href: "/resume.pdf",
    fileName: "Charuhas_Reddy_Balam_Resume.pdf",
  },
};

export const SOCIALS = [
  { label: "GitHub", href: "https://github.com/charuhas10", Icon: FaGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/charuhas-reddy", Icon: FaLinkedin },
  { label: "X / Twitter", href: "https://twitter.com/CharuhasReddy", Icon: FaXTwitter },
];

/** Layout constants shared by JS (geometry) and CSS (via custom properties). */
export const TASKBAR_HEIGHT = 36;
export const MOBILE_QUERY = "(max-width: 768px)";
export const FINE_POINTER_QUERY = "(pointer: fine)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

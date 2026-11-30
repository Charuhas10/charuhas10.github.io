import { lazy } from "react";
import {
  BriefcaseIcon,
  ChipIcon,
  DocumentIcon,
  EnvelopeIcon,
  FloppyIcon,
  FolderIcon,
  NewspaperIcon,
  TerminalIcon,
} from "../icons/PixelIcons.jsx";

/**
 * Single source of truth for desktop windows: desktop icons, start menu, taskbar,
 * URL keys and window chrome are all derived from this list (order = display order).
 */
export const PANELS = [
  {
    id: "about",
    label: "About",
    title: "ABOUT.TXT",
    Icon: DocumentIcon,
    load: () => import("../components/AboutPanel.jsx"),
    defaultSize: { w: 560, h: 400 },
  },
  {
    id: "work",
    label: "Work",
    title: "WORK",
    Icon: FolderIcon,
    load: () => import("../components/Work.jsx"),
    defaultSize: { w: 720, h: 520 },
  },
  {
    id: "experience",
    label: "Experience",
    title: "EXPERIENCE.LOG",
    Icon: BriefcaseIcon,
    load: () => import("../components/Experience.jsx"),
    defaultSize: { w: 680, h: 520 },
  },
  {
    id: "skills",
    label: "Skills",
    title: "SKILLS.SYS",
    Icon: ChipIcon,
    load: () => import("../components/Skills.jsx"),
    defaultSize: { w: 620, h: 480 },
  },
  {
    id: "resume",
    label: "Resume",
    title: "RESUME.PDF",
    Icon: FloppyIcon,
    load: () => import("../components/ResumeSection.jsx"),
    defaultSize: { w: 560, h: 380 },
  },
  {
    id: "press",
    label: "Press",
    title: "PRESS",
    Icon: NewspaperIcon,
    load: () => import("../components/Press.jsx"),
    defaultSize: { w: 620, h: 460 },
  },
  {
    id: "contact",
    label: "Contact",
    title: "CONTACT.EXE",
    Icon: EnvelopeIcon,
    load: () => import("../components/Contact.jsx"),
    defaultSize: { w: 440, h: 300 },
  },
  {
    id: "terminal",
    label: "Terminal",
    title: "TERMINAL.EXE",
    Icon: TerminalIcon,
    load: () => import("../components/Terminal.jsx"),
    defaultSize: { w: 640, h: 400 },
  },
];

/**
 * Lazy window components, cached per id. A failed chunk load is cached by React.lazy forever,
 * so `resetPanelComponent` drops the cache entry to let "Retry" fetch again.
 */
const componentCache = new Map();

export function getPanelComponent(id) {
  if (!componentCache.has(id)) componentCache.set(id, lazy(PANELS_BY_ID[id].load));
  return componentCache.get(id);
}

export function resetPanelComponent(id) {
  componentCache.delete(id);
}

export const PANEL_IDS = PANELS.map((p) => p.id);
export const PANELS_BY_ID = Object.fromEntries(PANELS.map((p) => [p.id, p]));

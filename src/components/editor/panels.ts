export const PANELS = ["Hierarchy", "Viewport"] as const;

export type PanelName = (typeof PANELS)[number];

export interface EditorLayoutProps {
    onOpenSettings: () => void;
}

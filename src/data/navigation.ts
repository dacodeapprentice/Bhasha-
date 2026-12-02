export type NavSectionId = 'welcome';

export interface NavItem {
  id: NavSectionId;
  label: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'welcome', label: 'Welcome' },
];

export const PRIMARY_ACTION_LABEL = 'Start Learning';

export interface NavConfigItem {
  id: string;
  name: string;
  code?: () => void;
  load?: () => Promise<{ default: unknown }>;
  children?: this[];
}

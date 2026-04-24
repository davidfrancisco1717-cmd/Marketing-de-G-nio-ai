export interface ToolField {
  key: string;
  label: string;
  type: "text" | "textarea" | "select";
  placeholder?: string;
  options?: string[];
}

export interface Tool {
  id: string;
  name: string;
  icon: string;
  color: string;
  cat: "video" | "social" | "copy" | "strategy";
  desc: string;
  badge?: "hot" | "new";
  fields: ToolField[];
  prompt: (fields: Record<string, string>) => string;
}

export interface User {
  name: string;
  email: string;
  plan: "free" | "starter" | "pro" | "ultimate";
  gens: number;
  maxGens: number;
}

export interface HistoryItem {
  id: number;
  tool: string;
  icon: string;
  preview: string;
  content: string;
  ts: string;
}

export interface AppState {
  user: User | null;
  history: HistoryItem[];
  currentTool: Tool | null;
  currentFilterCat: "video" | "social" | "copy" | "strategy" | null;
  currentPage: "tools" | "history" | "pricing";
}

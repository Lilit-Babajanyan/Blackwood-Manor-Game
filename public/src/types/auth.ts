export interface Player {
  id: number;
  username: string;
  email: string;
}
export interface AuthResponse {
  user: Player | null;
}
export interface Discovery {
  clueId: string;
  discoveredAt: string;
}
export interface CluesResponse {
  clues: string[];
  discoveries: Discovery[];
}
export interface Verdict {
  correct: boolean;
  explanation?: string;
}

export interface AppContext {
  refreshToken: number;
  bumpRefresh: () => void;
}

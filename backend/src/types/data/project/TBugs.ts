export const TBugStatusConsts = ["notTreated", "checked", "found", "fixed", "patched"] as const;
export type TBugStatus = (typeof TBugStatusConsts)[number];

export const TBugLogTypeConsts = ["note", "checked", "found", "blocked", "fixed", "patched"] as const;
export type TBugLogType = (typeof TBugLogTypeConsts)[number];

export interface IBugLog {
  uid: string;
  type: TBugLogType;
  description: string;
  created: Date | string;
}

export interface IBug {
  uid: string;
  project: string;
  number: number;
  name: string;
  description: string;
  importance: number;
  difficulty: number;
  bestResolve: Date | string;
  status: TBugStatus;
  images: string[];
  logs: IBugLog[];
  created: Date | string;
}
export type Field = {
  key: string;
  label: string;
  type: string;
  required: boolean;
  choices: string[];
};
export type Register = {
  title: string;
  tagLabel: string;
  fields: Field[];
  dueField: string | null;
};
export type Catalog = {
  registers: Record<string, Register>;
  metricUnits: Record<string, string>;
  references: Record<string, string>;
};
export type Entry = {
  id: string;
  site_id: string;
  case_no: string;
  kind: string;
  tag: string;
  recorded_on: string;
  state: string;
  fields: Record<string, string>;
  notes: string;
  assessment?: string;
  followup_on?: string;
  filename?: string;
  sha256?: string;
  canReview: boolean;
  reviewer_name?: string;
  author_name: string;
  review_note?: string;
  reviewed_at?: string;
  permit?: string;
  permit_id?: string;
  observation?: string;
  observation_id?: string;
  action?: string;
  action_id?: string;
};
export type RegisterPage = {
  rows: Entry[];
  more: boolean;
  siteView: boolean;
  canWrite: boolean;
};
export type Summary = {
  flows: {
    kind: string;
    shifts: number;
    inflow: number;
    treated: number;
    reuse: number;
    discharge: number;
  }[];
  esg: { id: string; tag: string; fields: Record<string, string> }[];
  trees: Record<string, number>;
  due: {
    id: string;
    kind: string;
    tag: string;
    status?: string;
    followup_on: string;
  }[];
};
export function siteDate() {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

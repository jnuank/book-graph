export type Kind = 'book' | 'concept';

/** SBI をひとつ分。ひとつの気になった箇所 */
export type Observation = {
  id: string;
  // ---- 事実の側 ----
  situation: string; // S: どの場面・どの議論で
  who: string; // 誰の声か
  mode: 'quote' | 'paraphrase';
  what: string; // B: 書いてあったこと ← 唯一の必須項目
  page: string;
  // ---- 解釈の側 ----
  impact: string; // I: 自分が思ったこと。[[...]] を書ける
};

export type Note = {
  id: string;
  kind: Kind;
  title: string;
  author: string;
  body: string;
  obs: Observation[];
  createdAt: number;
  updatedAt: number;
};

export const WHO_PRESETS = ['著者', '登場人物', '著者が引いている人', '訳者'] as const;

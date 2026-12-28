export type FAQSectionQA = {
  question: string;
  answer: string;
  note?: string;
  type: 'text' | 'html' | 'list';
};

export type FAQSection = {
  title: string;
  description?: string;
  qa: Array<FAQSectionQA>;
};

export type InstructionsSection = {
  title: string;
  items: Array<string>;
  note?: string;
}

export type CareSection = {
  title: string;
  content?: string;
  listDescription?: string;
  list?: Array<string>;
  note?: string;
}

export type Artist = {
  slug: string;
  name: string;
  alias: string;
  since: number;
  specialties: Array<string>;
  instagram: string;
  picture: string;
  textSide: 'left' | 'right';
  /** CSS `object-position` that keeps the artist's face in frame when the photo is cropped. */
  focus: string;
}

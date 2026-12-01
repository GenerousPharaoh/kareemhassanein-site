// Notes are stored as typed blocks so the page can typeset them and build the contents list.
//
// Inline text supports two marks: **strong** and [a link](/path).

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string; id: string; kicker?: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; label: string; text: string };

export type Note = {
  slug: string;
  title: string;
  /**
   * A shorter title for search results, when the title plus " · Kareem Hassanein" runs past
   * about 60 characters and Google would cut it mid-sentence. The page heading keeps `title`.
   */
  searchTitle?: string;
  /** One line for the index, the page standfirst and the meta description. */
  summary: string;
  /** Who it is written for, shown above the title. */
  audience: string;
  /** Valid HTML month string for <time>, and the label shown. */
  month: string;
  monthLabel: string;
  /** The day it went live, YYYY-MM-DD, for the Article structured data. */
  published: string;
  /** Slugs of the cases the note comes from, in order. */
  cases: string[];
  /** The sentence beside the website check at the end of the note. */
  check: string;
  body: Block[];
};

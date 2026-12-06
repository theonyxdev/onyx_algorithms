/** One algorithm, as scripts/build-content.mjs collects it from algorithms/<category>/<slug>/. */
export interface Algorithm {
  readonly slug: string;
  readonly number: number;
  readonly title: string;
  /** The title in the genitive, for "Сыграть против …". */
  readonly opponent: string;
  /** The one the home page invites you to play: the character of the latest video. */
  readonly featured: boolean;
  readonly category: string;
  /** The character line from the video: "Враг, который уже знает дорогу". */
  readonly character: string;
  readonly tagline: string;
  /** The character's colour, used for the avatar, accents and glows. */
  readonly color: string;
  readonly tags: readonly string[];
  readonly facts: readonly Fact[];
  /** README.md rendered to HTML at build time. */
  readonly overviewHtml: string;
  /** implementation.md split around the <!-- code --> slot. */
  readonly implementation: {readonly beforeHtml: string; readonly afterHtml: string};
  readonly code: readonly CodeFile[];
  /** Folder name in visualizations/, or null when there is no game yet. */
  readonly visualization: string | null;
}

export interface Fact {
  readonly label: string;
  readonly value: string;
}

export interface CodeFile {
  readonly lang: string;
  readonly label: string;
  readonly file: string;
  /** Path in the repository, for the GitHub link. */
  readonly path: string;
  readonly source: string;
  /** Highlighted <pre>, built at build time. */
  readonly html: string;
}

export interface Upcoming {
  readonly number: number;
  readonly title: string;
  readonly category: string;
  readonly character: string;
}

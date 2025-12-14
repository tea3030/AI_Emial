export type RssSourceId = "venturebeat" | "mittr" | "towardsai" | "ainews";

export type RssSource = {
  id: RssSourceId;
  name: string;
  feedUrl: string;
  weight: number;
};

export type RawRssItem = {
  title?: string;
  link?: string;
  guid?: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  "content:encoded"?: string;
  creator?: string;
  categories?: string[];
  // rss-parser allows arbitrary props
  [k: string]: unknown;
};

export type CandidateArticle = {
  source: RssSource;
  title: string;
  link: string;
  publishedAtKstISO: string;
  textForScoring: string;
  raw: RawRssItem;
};

export type RankedArticle = CandidateArticle & {
  score: number;
  scoreReasons: string[];
  topicKey?: string;
};

export type DigestItem = RankedArticle & {
  koTitle: string;
  koSummary: string; // 2~3 lines
};



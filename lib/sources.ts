import type { RssSource } from "./types.js";

export const SOURCES: RssSource[] = [
  {
    id: "venturebeat",
    name: "VentureBeat – AI",
    feedUrl: "https://venturebeat.com/category/ai/feed/",
    weight: 4
  },
  {
    id: "mittr",
    name: "MIT Technology Review – AI",
    feedUrl: "https://www.technologyreview.com/topic/artificial-intelligence/feed/",
    weight: 5
  },
  {
    id: "towardsai",
    name: "Towards AI",
    feedUrl: "https://towardsai.net/feed",
    weight: 2
  },
  {
    id: "ainews",
    name: "AI News",
    feedUrl: "https://artificialintelligence-news.com/feed/",
    weight: 3
  }
];



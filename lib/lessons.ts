// Published reels from the daily AI engineering lesson series, newest first.
// Updated after every post: add the new reel at the top with its direct /reel/ link.
export type Lesson = {
  day: number | null; // topic-bank day; null for reels outside the 100-day series
  series?: "ai" | "fde"; // "fde" = 100-day Forward Deployed Engineer roadmap; default "ai"
  title: string;
  date: string; // YYYY-MM-DD, Philippine time
  url: string; // direct link to the reel
  resource?: string; // the free repo the lesson recommends
};

export const reelsTab = "https://www.facebook.com/profile.php?id=61596426017464&sk=reels_tab";

export const lessons: Lesson[] = [
  {
    day: 8,
    title: "Is your AI judge fair?",
    date: "2026-12-09",
    url: "https://www.facebook.com/reel/2289233334976380",
    resource: "https://github.com/openai/openai-cookbook",
  },
  {
    day: 5,
    series: "fde",
    title: "My four gaps",
    date: "2026-12-09",
    url: "https://www.facebook.com/reel/1881406799712677",
    resource: "https://github.com/microsoft/mcp-for-beginners",
  },
  {
    day: 7,
    title: "What runs an AI agent?",
    date: "2026-12-08",
    url: "https://www.facebook.com/reel/1861431795205002",
    resource: "https://github.com/huggingface/agents-course",
  },
  {
    day: 4,
    series: "fde",
    title: "The six-step loop",
    date: "2026-12-08",
    url: "https://www.facebook.com/reel/1961079015270767",
    resource: "https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works",
  },
  {
    day: 6,
    title: "Keyword, vector or both?",
    date: "2026-12-07",
    url: "https://www.facebook.com/reel/1417295013558826",
    resource: "https://github.com/NirDiamant/RAG_Techniques",
  },
  {
    day: 3,
    series: "fde",
    title: "Tickets vs outcomes",
    date: "2026-12-07",
    url: "https://www.facebook.com/reel/1571470701451578",
    resource: "https://basecamp.com/shapeup",
  },
  {
    day: 2,
    series: "fde",
    title: "My 6-phase map",
    date: "2026-12-06",
    url: "https://www.facebook.com/reel/1162868576296875",
    resource: "https://github.com/anthropics/claude-cookbooks",
  },
  {
    day: 5,
    title: "Bias vs variance",
    date: "2026-12-06",
    url: "https://www.facebook.com/reel/2617872888618274",
    resource: "https://github.com/microsoft/ML-For-Beginners",
  },
  {
    day: 1,
    series: "fde",
    title: "What is a Forward Deployed Engineer?",
    date: "2026-12-05",
    url: "https://www.facebook.com/reel/1161669279609370",
    resource: "https://anthropic.skilljar.com/",
  },
  {
    day: 4,
    title: "How do you defend against prompt injection?",
    date: "2026-12-05",
    url: "https://www.facebook.com/reel/1011784348143373",
    resource: "https://github.com/dair-ai/Prompt-Engineering-Guide",
  },
  {
    day: 3,
    title: "How do you evaluate a RAG chatbot?",
    date: "2026-11-25",
    url: "https://www.facebook.com/reel/1948244869473826",
    resource: "https://github.com/vibrantlabsai/ragas",
  },
  {
    day: 2,
    title: "Agent or chain: when is an agent the wrong call?",
    date: "2026-11-24",
    url: "https://www.facebook.com/reel/1136967828918877",
    resource: "https://github.com/microsoft/ai-agents-for-beginners",
  },
  {
    day: 1,
    title: "Where does a RAG pipeline break?",
    date: "2026-11-23",
    url: "https://www.facebook.com/reel/2006955749983242",
    resource: "https://github.com/anthropics/claude-cookbooks",
  },
  {
    day: null,
    title: "5 checks before AI answers your customers",
    date: "2026-11-23",
    url: "https://www.facebook.com/reel/1469974655090544",
  },
  {
    day: null,
    title: "A mech peregrine, built in code",
    date: "2026-11-22",
    url: "https://www.facebook.com/reel/4558023927846820",
  },
];

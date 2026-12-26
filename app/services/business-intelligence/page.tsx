import type { Metadata } from "next";
import { ServicePage, type ServiceContent } from "../../components/ServicePage";
import { CustomerMap } from "../../components/CustomerMap";

export const metadata: Metadata = {
  title: "Sales and cash forecasts | Plainstate Digital",
  description:
    "AI-powered business intelligence built on your own numbers: every customer sorted by value and habit, trends spotted early, what's coming next and answers in plain English.",
};

const content: ServiceContent = {
  eyebrow: "Sales and cash forecasts",
  title: "Your business is full of patterns.",
  titleAccent: "We find them for you.",
  intro:
    "AI built on your own numbers sorts every customer by value and habit, spots trends while there's still time to act, tells you what's coming next and answers your questions in plain English.",
  outcomes: [
    {
      title: "Know who your customers really are",
      body: "Every customer sorted by what they're worth and how they buy, so you know who to protect, who to grow, and who to win back.",
    },
    {
      title: "Catch trends while they're small",
      body: "A regular starts skipping. A big client pays slower. It watches the recent pace, not just the yearly total, so you hear about it early.",
    },
    {
      title: "Plan what's coming",
      body: "Who's likely to book next month, what it adds up to, and when you'll need an extra crew or more cash on hand.",
    },
    {
      title: "Ask anything, get a next step",
      body: "Ask in plain English. Get the answer, the reason behind it, and what to do about it.",
    },
  ],
  story: <CustomerMap />,
  hood: {
    title: "AI models, working on your own sales and customers.",
    points: [
      { title: "Pattern finding", body: "AI models group every customer by what they spend, how often they buy and how that's changing." },
      { title: "Forecasting", body: "Each forecast is rebuilt as new invoices and payments land, with your seasons taken into account." },
      { title: "Plain-English questions", body: "A language model turns your question into the right lookup and writes the answer back in plain English." },
    ],
  },
  weekTitle: "A week with your numbers watched.",
  week: [
    {
      day: "Mon",
      time: "7:00 AM",
      title: "Your briefing lands",
      body: "Revenue is on pace, three weekly customers skipped visits, and spring requests are starting early.",
    },
    {
      day: "Tue",
      time: "10:40 AM",
      title: "A heads-up",
      body: "Maria has skipped 3 of her last 5 visits. Worth a call today, before she cancels.",
    },
    {
      day: "Wed",
      time: "2:15 PM",
      title: "You ask a question",
      body: "\u201cWho are my most valuable customers?\u201d Your top 20, sorted by group, with what to do for each.",
    },
    {
      day: "Fri",
      time: "4:30 PM",
      title: "A look ahead",
      body: "Seasonal requests are up. Plan an extra crew for the first three weeks of March.",
    },
  ],
  trustTitle: "Built on your numbers, not the internet.",
  trust: [
    {
      title: "Your numbers, your definitions",
      body: "It works from your own systems, and we agree on what each number means, so revenue is revenue everywhere.",
    },
    {
      title: "Every answer shows its sources",
      body: "You can see exactly where a number came from, so you can trust it or check it.",
    },
    {
      title: "Lives in your accounts",
      body: "Your data stays in accounts set up in your name. Only the small team that builds and maintains it can get in.",
    },
    {
      title: "Not a generic chatbot",
      body: "General chat tools know the internet. This one knows your business.",
    },
  ],
  starts: [
    {
      title: "A customer health check",
      body: "Every customer sorted by value and habit, with the ones slipping away flagged.",
    },
    {
      title: "A weekly cash outlook",
      body: "The next few weeks of cash, with a heads-up before anything gets tight.",
    },
    {
      title: "A seasonal plan",
      body: "What each group of customers is likely to book next month, so crews and supplies are ready.",
    },
  ],
  faqs: [
    {
      q: "Do I need a dashboard or new software?",
      a: "No. You ask questions in plain English and get briefings and alerts where you already work, like email. If you'd like a dashboard too, we can build one.",
    },
    {
      q: "What can I ask it?",
      a: "Anything your numbers can answer: how last month went, who's slipping away, where cash is heading, which customers to call. If the answer depends on something it can't see, it tells you.",
    },
    {
      q: "Will this work for my kind of business?",
      a: "Yes. The example is a landscaping company, but every business has regulars, big occasional buyers, and customers who are drifting away. We find them in yours.",
    },
    {
      q: "What if my numbers are messy?",
      a: "Most are. We start with the numbers behind your biggest decisions and clean those up first, so you're not waiting on perfect.",
    },
  ],
};

export default function Page() {
  return <ServicePage c={content} />;
}

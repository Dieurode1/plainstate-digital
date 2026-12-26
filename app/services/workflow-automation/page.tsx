import type { Metadata } from "next";
import Link from "next/link";
import { ServicePage, type ServiceContent } from "../../components/ServicePage";
import DataFlow from "../../components/DataFlow";

export const metadata: Metadata = {
  title: "Apps that talk to each other | Plainstate Digital",
  description: "AI-powered workflow automation that gets your systems talking: reading files, matching records, agreeing on what each number means and catching mistakes, so every report starts from one version of the truth.",
};

const content: ServiceContent = {
  eyebrow: "Apps that talk to each other",
  title: "Fewer mistakes, faster handoffs",
  titleAccent: "and numbers you can trust.",
  intro: "Every department already has its own system. We get them talking, with AI in the middle reading the files, matching the records, agreeing on what each number means and catching mistakes before they spread. Everything lands in one central place your reports and your team can rely on.",
  outcomes: [
    {
      title: "Enter it once",
      body: "It shows up in every system that needs it, with no retyping in between.",
    },
    {
      title: "One customer, one record",
      body: "The same customer in sales, billing and support is recognized as one, not three.",
    },
    {
      title: "Totals that agree",
      body: "Revenue means one thing everywhere, so finance and sales stop arguing over whose number is right.",
    },
    {
      title: "Mistakes stopped at the door",
      body: "Typos, duplicates and out-of-range numbers get caught before they reach the books.",
    },
  ],
  story: <DataFlow />,
  hood: {
    title: "AI in the middle, not just a pipe.",
    points: [
      { title: "It reads, not just copies", body: "Basic connections only move data that's already in neat fields. AI reads the PDFs, emailed orders and notes in between and turns them into fields." },
      { title: "It judges close calls", body: "A name spelled differently or a vendor with a new address: AI weighs how alike two records are and decides whether they're the same." },
      { title: "Your fixes become rules", body: "When your team settles a close call, that answer is saved as a rule for next time." },
    ],
  },
  weekTitle: "A week with your systems in sync.",
  week: [
    {
      day: "Mon",
      time: "6:00 AM",
      title: "Overnight sync done",
      body: "Weekend orders, payments and new hires are in the central database before anyone logs in.",
    },
    {
      day: "Mon",
      time: "9:12 AM",
      title: "Three records become one",
      body: "A customer who signed up twice and emailed support from a third address is merged.",
    },
    {
      day: "Tue",
      time: "2:40 PM",
      title: "A typo stopped",
      body: "An order for 1,000 units instead of 100 is held and flagged before it hits the books.",
    },
    {
      day: "Wed",
      time: "11:05 AM",
      title: "A contract read",
      body: "A signed PDF from a new client is read, and its pricing and terms land in billing.",
    },
    {
      day: "Thu",
      time: "3:18 AM",
      title: "A quiet break caught",
      body: "The order system renamed a field overnight. It was remapped and logged before the morning reports ran.",
    },
    {
      day: "Fri",
      time: "7:00 AM",
      title: "Reports that match",
      body: "Finance and sales open the same revenue number, and either can trace it back to the deals and invoices behind it.",
    },
  ],
  trustTitle: "Nothing changes without a trail.",
  trust: [
    {
      title: "Your systems stay yours",
      body: "We connect to what you already use. Nothing gets replaced, and your data stays in your own accounts.",
    },
    {
      title: "Every number traces back",
      body: "Click any figure and see the records it came from, plus anything that was fixed along the way.",
    },
    {
      title: "Unsure means it asks",
      body: "When a match or a fix isn't clear, it goes to a person instead of guessing.",
    },
    {
      title: "Watched, not set and forgotten",
      body: "We keep an eye on every connection, so when an app changes, the fix happens before anyone feels it.",
    },
  ],
  starts: [
    {
      title: "One customer list",
      body: "Sales, billing and support records matched into a single, clean list of who your customers are.",
    },
    {
      title: "Paperwork in, data out",
      body: "Invoices, contracts and order forms read automatically and filed into the right systems.",
    },
    {
      title: "One revenue number",
      body: "Sales and finance totals reconciled every day, with a definition everyone agrees on.",
    },
  ],
  faqs: [
    {
      q: "How is this different from 24/7 calls and follow-ups?",
      a: "That service takes on roles, like scheduling or billing. This one is the layer underneath: it keeps information flowing between your systems, clean and in agreement, so everything built on top can rely on it.",
    },
    {
      q: "Our data is a mess. Where do we start?",
      a: (
        <>
          Start with{" "}
          <Link href="/services/data-cleanup" className="text-accent underline-offset-2 hover:underline">
            Clean, organized records
          </Link>
          . It cleans up and organizes what you already have, once. Automation keeps new information arriving clean and organized from then on.
        </>
      ),
    },
    {
      q: "Do I have to replace any of my software?",
      a: "No. We work with the systems you already have and connect them to one central place.",
    },
    {
      q: "We already have some automations. What's different?",
      a: "Basic automations copy data from one place to another. They don't notice duplicates, mixed definitions or a field that changed overnight. This does, and it fixes or flags them.",
    },
    {
      q: "What happens when something breaks?",
      a: "We watch every connection. When an app changes, we get the alert, not you, and the fix is logged.",
    },
    {
      q: "Will my team have to learn anything new?",
      a: "Mostly no. They keep working in the apps they know; the numbers just start agreeing.",
    },
  ],
};

export default function WorkflowAutomationPage() {
  return <ServicePage c={content} />;
}

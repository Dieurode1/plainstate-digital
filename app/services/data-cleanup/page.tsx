import type { Metadata } from "next";
import Link from "next/link";
import { ServicePage, type ServiceContent } from "../../components/ServicePage";
import ReadinessCheck from "../../components/ReadinessCheck";

export const metadata: Metadata = {
  title: "Clean, organized records | Plainstate Digital",
  description:
    "AI-powered data cleanup: we turn the facts buried in emails, PDFs, invoices and spreadsheets into organized records you can search, sort and total, linked to the right customer and job.",
};

const content: ServiceContent = {
  eyebrow: "Clean, organized records",
  title: "Turn messy files and records",
  titleAccent: "into clean, organized data.",
  intro:
    "Most of what your business knows is buried in emails, PDFs, invoices, contracts and spreadsheets, and the rest is full of duplicates and gaps. We clean it up, use AI to pull the facts into organized records linked to the right customer and job, and show you what you can set up first.",
  outcomes: [
    {
      title: "Clean up what you have",
      body: "Duplicate customers merged, gaps filled, dates and names written one way and the books squared away.",
    },
    {
      title: "Turn paperwork into records",
      body: "Who, what, how much and when, lifted out of every email, PDF, invoice and contract into fields you can search and add up.",
    },
    {
      title: "Link it all together",
      body: "Every invoice, contract, request and payment tied to the right customer and job, so you see each customer's full story.",
    },
    {
      title: "Give your team clear rules",
      body: "Which tools are OK, what customer data never goes into them and who to ask. One page, in plain English.",
    },
  ],
  story: <ReadinessCheck />,
  hood: {
    title: "AI does the reading. People check the work.",
    points: [
      { title: "Reading", body: "AI reads every email, PDF, scan and contract, whatever the layout, and pulls out who, what, how much and when." },
      { title: "Matching", body: "It recognizes the same customer written three ways and the same date in four formats, and lines them up." },
      { title: "Checking", body: "Our team spot-checks samples from every batch before anything gets merged." },
    ],
  },
  deliverablesTitle: "Clean, organized records you own.",
  deliverablesIntro: "Everything stays in your own accounts, ready for whatever you build next.",
  deliverablesLabel: "What you keep",
  deliverables: [
    {
      title: "Your readiness report",
      body: "What's messy, what it costs you and what it blocks, with real examples from your own records.",
    },
    {
      title: "Clean records",
      body: "One copy of every customer, nothing important left blank and the same fact written the same way everywhere, books included.",
    },
    {
      title: "Your paperwork, organized",
      body: "The facts that used to live only inside documents, now in fields you can sort, search and total.",
    },
    {
      title: "Everything linked",
      body: "Each record tied to its customer and job, with a pointer back to the document it came from.",
    },
    {
      title: "Your first win and team data rules",
      body: "What to set up first, plus a one-page policy on which tools are OK and what stays out of them.",
    },
  ],
  trustTitle: "Honest answers, even when the answer is wait.",
  trust: [
    {
      title: "View-only to start",
      body: "During the check we read your systems and change nothing. Cleanup starts only when you say so.",
    },
    {
      title: "Your data stays yours",
      body: "Clean records live in your own accounts, and you can remove our access any time.",
    },
    {
      title: "Every fact points to its source",
      body: "Each organized record links back to the email, PDF or row it came from, so you can check it yourself.",
    },
    {
      title: "No obligation",
      body: "If it isn't worth it for you yet, we'll say so. The check's cost counts toward cleanup or anything you build with us.",
    },
  ],
  starts: [
    {
      title: "Cleanup check",
      body: "Two weeks. What's messy, what it costs and what to clean up first.",
    },
    {
      title: "Cleanup and organizing",
      body: "Clean records and your paperwork turned into organized data, sized to how much you have.",
    },
    {
      title: "Team data rules",
      body: "Approved tools, a one-page policy and a short session, so customer data stays where it belongs.",
    },
  ],
  faqs: [
    {
      q: "Our data's a mess. Is that a problem?",
      a: "No, that's what this is for. Duplicates, old spreadsheets, a shared inbox nobody can search: most businesses have all of it. Cleaning it up is the job.",
    },
    {
      q: "What do you mean by turning files into data?",
      a: "An emailed request or a PDF invoice holds facts, but only a person reading it can see them. We pull those facts out into fields, like customer, amount and due date, and link them to the right customer and job. People call this structured data. It's what lets software search, add up and act on what your business knows.",
    },
    {
      q: "Can't AI just read our files as they are?",
      a: "It can read them, but it can't trust them. On their own, files don't say which customer is which, whether an invoice was paid or which price sheet is current. Organized, linked records do, and every answer can point back to where it came from.",
    },
    {
      q: "What kinds of files can you work with?",
      a: "Emails, PDFs, scans, invoices, receipts, contracts, forms, spreadsheets and payment exports, plus the customer lists and books already in your systems.",
    },
    {
      q: "What do you need from my team?",
      a: "A few hours: a kickoff call, short talks with the people who do the work and quick spot-checks while we clean up.",
    },
    {
      q: "Do you need my passwords?",
      a: "No. You give us view-only access through your own accounts, and you can turn it off any time.",
    },
    {
      q: "How is this different from \"Apps that talk to each other\"?",
      a: (
        <>
          This is the one-time project: cleaning up and organizing what you already have.{" "}
          <Link href="/services/workflow-automation" className="text-accent underline-offset-2 hover:underline">
            Apps that talk to each other
          </Link>{" "}
          keeps new emails and documents arriving organized from then on.
        </>
      ),
    },
  ],
};

export default function AiReadinessPage() {
  return <ServicePage c={content} />;
}

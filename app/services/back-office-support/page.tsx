import type { Metadata } from "next";
import { ServicePage, type ServiceContent } from "../../components/ServicePage";
import AgentChain from "../../components/AgentChain";

export const metadata: Metadata = {
  title: "24/7 calls and follow-ups | Plainstate Digital",
  description: "AI assistants that answer leads, keep the schedule straight, get invoices out and chase paperwork, so nothing falls through the cracks.",
};

const content: ServiceContent = {
  eyebrow: "24/7 calls and follow-ups",
  title: "A team that works around the clock,",
  titleAccent: "so yours doesn't have to.",
  intro: "Think of it as AI assistants for the work that eats your nights and weekends: answering new leads, keeping the schedule straight, getting invoices out and chasing paperwork. Each assistant owns its piece, and when plans change, they keep each other in the loop. It's more capacity without more payroll. You get a short summary and only the calls that need you.",
  outcomes: [
    {
      title: "Never miss a lead",
      body: "Every inquiry gets a reply in minutes, day or night, and a visit on your calendar. When someone wants a person, they get you.",
    },
    {
      title: "Extra work gets paid",
      body: "Changes get priced, signed and added to the next invoice before anyone forgets.",
    },
    {
      title: "Get paid sooner",
      body: "Invoices go out complete and on time, and the follow-ups don't slip.",
    },
    {
      title: "Nothing falls through the cracks",
      body: "When the weather or a client changes the plan, the schedule, the crew, the client and the invoice all update together.",
    },
  ],
  story: <AgentChain />,
  hood: {
    title: "AI assistants, often called AI agents.",
    points: [
      { title: "One role each", body: "Each assistant is an AI agent with a single job, like the front desk, scheduling or billing." },
      { title: "Reads, then decides", body: "It reads calls, texts, emails and documents as they arrive and works out the next step for its role." },
      { title: "Remembers the job", body: "It keeps the history of every customer and job it touches, so nobody has to repeat themselves." },
    ],
  },
  weekTitle: "From first call to final payment.",
  week: [
    {
      day: "First call",
      time: "Front desk",
      title: "Leads that don't go cold",
      body: "The right questions asked and photos collected while the lead is still hot.",
    },
    {
      day: "Estimate",
      time: "Estimator",
      title: "A ballpark before you drive out",
      body: "Drafted from their photos and similar jobs you've done, ready for you to adjust.",
    },
    {
      day: "Contract",
      time: "Compliance",
      title: "Paperwork checked before day one",
      body: "Insurance and licenses confirmed for every crew.",
    },
    {
      day: "Build",
      time: "Scheduler + Site log",
      title: "Crews and deliveries kept in step",
      body: "Daily logs written from photos and voice notes, and the schedule reshuffled the moment something slips.",
    },
    {
      day: "Changes",
      time: "Change orders",
      title: "Priced and signed up front",
      body: "Every add-on gets a number and a signature, so there's nothing to argue about later.",
    },
    {
      day: "Draws",
      time: "Billing",
      title: "Draws that go out clean",
      body: "Built from the logs and approved changes, and checked against the contract.",
    },
    {
      day: "Closeout",
      time: "Billing + Compliance",
      title: "The last check doesn't stall",
      body: "Final invoice, lien waivers and warranty details wrapped up so the job closes clean.",
    },
  ],
  trustTitle: "You set the rules. They follow them.",
  trust: [
    {
      title: "Built on how you work",
      body: "They follow your prices, your contracts and the way you already run jobs.",
    },
    {
      title: "Limits you choose",
      body: "Anything over your limit, and anything that moves money, comes to you first.",
    },
    {
      title: "Every step on the record",
      body: "Each action is written down in plain English, so you can see who did what and why.",
    },
    {
      title: "A person is always one step away",
      body: "Customers can reach you whenever they ask, and you can step into any conversation.",
    },
  ],
  starts: [
    {
      title: "An always-on front desk",
      body: "Your phone and inbox, covered. New inquiries get handled, and clients stay posted without you texting from the job site.",
    },
    {
      title: "Billing that doesn't slip",
      body: "Finished work turns into invoices, and every overdue one gets a polite nudge on schedule.",
    },
    {
      title: "Paperwork that stays current",
      body: "Daily logs, insurance certificates and renewals tracked and requested before anything lapses.",
    },
  ],
  faqs: [
    {
      q: "What can the assistants see, and is my information safe?",
      a: "Each assistant only gets the access its job needs, and your information stays in your own accounts. When we set it up, we'll walk you through exactly what each one can see.",
    },
    {
      q: "How is this different from a chatbot or regular automation?",
      a: "A chatbot answers questions. Regular automation repeats the same step. These assistants each take on a full role, like billing or scheduling, decide what comes next and coordinate with each other when something changes.",
    },
    {
      q: "Will this work for my kind of business?",
      a: "Yes, if your week has leads to answer, jobs to schedule, invoices to send and paperwork to keep up with. On the free review, we'll map out which assistants would help you first.",
    },
    {
      q: "What if an assistant gets something wrong?",
      a: "It works inside the limits you set, so a mistake stays small and easy to spot. Correct it, and we update its rules so it doesn't happen again.",
    },
    {
      q: "Will my customers know it's AI?",
      a: "Yes. Messages come from your business and say they were sent by your assistant. You choose how it sounds.",
    },
  ],
};

export default function BackOfficeSupportPage() {
  return <ServicePage c={content} />;
}

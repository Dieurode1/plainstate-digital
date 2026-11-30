import type { Metadata } from "next";
import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import AgentChain from "../../components/AgentChain";

export const metadata: Metadata = {
  title: "AI agents | Plainstate Digital",
  description:
    "AI agents that each take a piece of the work and hand it off to each other when something changes.",
};

export default function AiAgentsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <AgentChain />
      </main>
      <SiteFooter />
    </>
  );
}

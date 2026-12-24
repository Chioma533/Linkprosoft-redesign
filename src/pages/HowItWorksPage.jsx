import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  FilePlus2,
  LockKeyhole,
  MessageCircle,
  Search,
  ShieldCheck,
  UserRound,
  UserRoundPlus,
  WalletCards,
} from "lucide-react";
import Footer from "../components/landing/Footer";
import Navbar from "../layouts/landing/Navbar";

const EMPLOYER_STEPS = [
  { number: "01", title: "Post a job", description: "Describe the work, set your budget in a few simple steps, and publish your job.", Icon: FilePlus2 },
  { number: "02", title: "Choose your pro", description: "Compare applications, profiles, ratings and verification badges, then accept the professional you trust.", Icon: UserRoundPlus },
  { number: "03", title: "Fund escrow", description: "Pay into escrow to confirm the hire. Your money stays protected and your private chat with the professional opens.", Icon: ShieldCheck, highlight: true },
  { number: "04", title: "Approve & release", description: "Track progress, approve the finished work and release payment. If something goes wrong, open a dispute.", Icon: CheckCircle2 },
];

const PROFESSIONAL_STEPS = [
  { title: "Create your profile", description: "Add your skills, rates and past work, then complete ID verification to earn your verified badge.", Icon: UserRound },
  { title: "Find and apply", description: "Browse open jobs in your category and send a proposal with your price and timeline.", Icon: Search },
  { title: "Deliver the work", description: "Once escrow is funded, you’re cleared to start. Keep every update and message on Linkprosoft.", Icon: BriefcaseBusiness },
  { title: "Withdraw earnings", description: "When the employer approves, payment lands in your wallet, ready to withdraw to your bank account.", Icon: WalletCards },
];

const PROTECTION_STEPS = [
  { title: "Employer funds escrow", description: "Payment is secured through Paystack before work begins.", Icon: LockKeyhole },
  { title: "Work starts, chat opens", description: "Funds are held while you talk and work together.", Icon: MessageCircle },
  { title: "Employer approves the work", description: "Review the delivery and approve, or raise a dispute.", Icon: CheckCircle2 },
  { title: "Professional gets paid", description: "Funds are released to the professional’s wallet.", Icon: WalletCards },
];

const FAQ_ITEMS = [
  { question: "When does my money leave my account?", answer: "Only when you hire. After you accept a professional, you fund escrow through Paystack. The money is held safely and released only when you approve the finished work." },
  { question: "When can I chat with a professional?", answer: "Your private project chat opens once your job is funded in escrow, so you can coordinate the work securely." },
  { question: "How do professionals get verified?", answer: "Professionals complete Linkprosoft’s identity verification process. Verified profiles display a badge so you can make an informed choice." },
  { question: "How do professionals get paid?", answer: "After you approve the completed work, funds are released to the professional’s Linkprosoft wallet, where they can withdraw their earnings." },
  { question: "What if something goes wrong with a job?", answer: "You can open a dispute from the project. Our team reviews the details and helps resolve the issue before escrow funds are released." },
];

const StepCard = ({ step, index, label }) => {
  const { Icon } = step;
  return (
    <article className={`rounded-2xl p-4 shadow-sm ${step.highlight ? "bg-[var(--app-brand)] text-white" : "bg-white text-gray-900"}`}>
      {step.number && <p className={`text-3xl font-semibold ${step.highlight ? "text-sky-900" : "text-gray-300"}`}>{step.number}</p>}
      <span className={`mt-3 grid h-9 w-9 place-items-center rounded-lg ${step.highlight ? "bg-white text-sky-700" : "bg-sky-50 text-sky-700"}`}>
        <Icon aria-hidden="true" className="h-4 w-4" />
      </span>
      <h3 className="mt-3 text-sm font-semibold">{label ? <span className="mb-1 block text-[10px] font-bold uppercase text-sky-700">Step {index + 1}</span> : null}{step.title}</h3>
      <p className={`mt-1 text-xs leading-relaxed ${step.highlight ? "text-white/90" : "text-gray-500"}`}>{step.description}</p>
    </article>
  );
};

const HowItWorksPage = () => {
  const [expandedFaq, setExpandedFaq] = useState(0);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <Navbar />
      <main>
        <section className="bg-gray-50 px-5 py-14 text-center sm:py-16">
          <span className="rounded-full bg-sky-100 px-4 py-1.5 text-xs font-medium text-sky-700">Simple process</span>
          <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
            How Linkprosoft <span className="text-[var(--app-brand)]">works</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-500">
            Whether you’re hiring or offering your skills, every job on Linkprosoft stays structured, protected and simple, from the first post to the final payment.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link to="/signup" className="rounded-full bg-[var(--app-brand)] px-5 py-2.5 text-xs font-medium text-white hover:bg-sky-800">Post a job</Link>
            <Link to="/signup" className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-100">Join as a professional</Link>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-[10px]">
            <a href="#employers" className="rounded-full bg-white px-3 py-1.5 text-gray-600 hover:text-sky-700">For employers</a>
            <a href="#professionals" className="rounded-full bg-white px-3 py-1.5 text-gray-600 hover:text-sky-700">For professionals</a>
            <a href="#protection" className="rounded-full bg-white px-3 py-1.5 text-gray-600 hover:text-sky-700">Payments &amp; protection</a>
          </div>
        </section>

        <section id="employers" className="scroll-mt-20 bg-sky-50 px-5 py-12 sm:py-16">
          <header className="mx-auto mb-8 max-w-xl text-center">
            <span className="rounded-full bg-[var(--app-brand)] px-4 py-1.5 text-xs text-white">For employers</span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Hire in four <span className="text-[var(--app-brand)]">simple steps</span></h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">Post what you need, choose someone you trust, and pay only through protected escrow. No guesswork, no chasing.</p>
          </header>
          <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {EMPLOYER_STEPS.map((step, index) => <StepCard key={step.number} step={step} index={index} />)}
          </div>
        </section>

        <section id="professionals" className="scroll-mt-20 px-5 py-12 sm:py-16">
          <header className="mx-auto mb-8 max-w-xl text-center">
            <span className="rounded-full bg-sky-100 px-4 py-1.5 text-xs text-sky-700">For professionals</span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Get hired and <span className="text-[var(--app-brand)]">get paid</span></h2>
            <p className="mt-3 text-sm leading-relaxed text-gray-500">Build a trusted profile, win the jobs that fit your skills, and get paid securely for the work you deliver.</p>
          </header>
          <div className="mx-auto grid max-w-6xl gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROFESSIONAL_STEPS.map((step, index) => <StepCard key={step.title} step={step} index={index} label />)}
          </div>
        </section>

        <section id="protection" className="scroll-mt-20 px-5 py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="rounded-full bg-sky-100 px-4 py-1.5 text-xs text-sky-700">Payments &amp; protection</span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Your money stays safe <span className="text-[var(--app-brand)]">until the job is done.</span></h2>
              <p className="mt-3 text-sm leading-relaxed text-gray-500">Every hire on Linkprosoft runs through escrow, so employers only release payment for work they’ve approved and professionals know the funds are there.</p>
              <ol className="mt-5 space-y-3 text-sm text-gray-600">
                {["Funds are held securely in escrow", "Chat opens only after escrow is funded", "Disputes are reviewed by our team"].map((item, index) => (
                  <li key={item} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full bg-sky-100 text-xs font-semibold text-sky-700">{index + 1}</span>{item}</li>
                ))}
              </ol>
              <Link to="/signup" className="mt-6 inline-flex rounded-full bg-[var(--app-brand)] px-5 py-2.5 text-xs font-medium text-white hover:bg-sky-800">Post a job</Link>
            </div>
            <ol className="space-y-2 rounded-3xl bg-sky-50 p-4 sm:p-5">
              {PROTECTION_STEPS.map(({ title, description, Icon }, index) => (
                <li key={title} className="flex items-center gap-3 rounded-2xl bg-white p-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-sky-100 text-sky-700"><Icon aria-hidden="true" className="h-4 w-4" /></span>
                  <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{title}</span><span className="mt-0.5 block text-xs text-gray-500">{description}</span></span>
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--app-brand)] text-[10px] font-semibold text-white">{index + 1}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-gray-50 px-5 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">Frequently asked <span className="text-[var(--app-brand)]">questions</span></h2>
            <div className="space-y-2">
              {FAQ_ITEMS.map(({ question, answer }, index) => {
                const isOpen = expandedFaq === index;
                return (
                  <article key={question} className="overflow-hidden rounded-2xl bg-[var(--app-brand)] text-white">
                    <h3>
                      <button type="button" aria-expanded={isOpen} onClick={() => setExpandedFaq(isOpen ? -1 : index)} className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-sm font-semibold sm:px-5">
                        {question}
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-sky-700"><ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} /></span>
                      </button>
                    </h3>
                    {isOpen && <p className="mx-4 border-t border-white/20 py-4 text-xs leading-relaxed text-white/90 sm:mx-5">{answer}</p>}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default HowItWorksPage;

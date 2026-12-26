"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useDocuments } from "@/lib/documents-context";
import { useBusiness, type BusinessState } from "@/lib/business";
import { BusinessProfileForm } from "./profile-form";
import { KnowledgeWorkspace } from "@/components/knowledge/workspace";
import { SetupTest } from "./setup-test";
import { PublishPanel } from "./publish-panel";

import "./onboarding.css";

const guidance = [
  "Folio answers customer questions using information you provide. You’ll test it privately, then share a link or add chat to your website.",
  "Start with one question customers often ask, like “When are you open?” Only add information you’re happy to share with customers.",
  "Select what Folio can use, then try a question before anyone else sees the answer.",
  "Choose how customers will open your chat. You can use either option or both.",
  "Send your link to customers. When someone leaves their contact details, look in Inquiries.",
];
const steps = [
  ["business", "Name your business"],
  ["information", "Add information"],
  ["test", "Test answers"],
  ["publish", "Share your chat"],
  ["done", "Setup complete"],
] as const;
function firstIncomplete(state: BusinessState) {
  if (!state.setup.business_saved) return 0;
  if (!state.setup.ready_sources) return 1;
  if (!state.setup.answer_tested) return 2;
  if (!state.setup.published || !state.setup.completed_at) return 3;
  return 4;
}

export function BusinessOnboarding() {
  const { state, setState, loading, error, refresh } = useBusiness();
  const { documents } = useDocuments();
  const router = useRouter();
  const params = useSearchParams();
  const [dirty, setDirty] = useState(false);
  const hasReady =
    documents.some((source) => source.status === "READY") || Boolean(state?.setup.ready_sources);
  useEffect(() => {
    if (state && !params.has("step"))
      router.replace("/onboarding?step=" + steps[firstIncomplete(state)][0], {
        scroll: false,
      });
  }, [state, params, router]);
  const requested = steps.findIndex(([key]) => key === params.get("step"));
  const canStep = (index: number) =>
    index === 0 ||
    Boolean(
      state?.setup.business_saved &&
        (index === 1 ||
          (hasReady &&
            (index === 2 ||
              (state.setup.answer_tested && !dirty && (index === 3 || state.setup.completed_at))))),
    );
  const step = state
    ? requested >= 0 && canStep(requested)
      ? requested
      : firstIncomplete(state)
    : 0;
  useEffect(() => {
    if (!loading) window.scrollTo(0, 0);
  }, [step, loading]);
  const changed = useCallback(async () => {
    await refresh();
  }, [refresh]);
  function go(index: number) {
    router.push("/onboarding?step=" + steps[index][0], { scroll: false });
  }
  return (
    <div className="folio-workspace min-h-dvh">
      <header className="setup-header">
        <Brand href="/dashboard" />
        <Button variant="ghost" asChild>
          <Link href="/dashboard">Go to home</Link>
        </Button>
      </header>
      <main className="setup-main">
        {state && (
          <div className="setup-intro">
            {step < 4 && <p>Step {step + 1} of 4</p>}
            <h1>{steps[step][1]}</h1>
            <p>{guidance[step]}</p>
          </div>
        )}
        {loading ? (
          <p role="status">Loading your setup…</p>
        ) : error ? (
          <div className="workspace-alert" role="alert">
            <p>{error}</p>
            <Button variant="outline" onClick={() => void refresh()}>
              Try again
            </Button>
          </div>
        ) : (
          state && (
            <div className="setup-layout">
              <nav aria-label="Setup steps">
                <ol>
                  {steps.slice(0, 4).map(([key, label], index) => (
                    <li key={key}>
                      <button
                        type="button"
                        disabled={!canStep(index)}
                        aria-current={index === step ? "step" : undefined}
                        onClick={() => go(index)}
                      >
                        <span>
                          {index < firstIncomplete(state) ? (
                            <Check size={15} aria-hidden="true" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        {label}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="setup-task">
                <div hidden={step !== 0}>
                  <BusinessProfileForm
                    initial={state}
                    submitLabel="Continue to information"
                    guided
                    onSaved={(next) => {
                      setState(next);
                      go(1);
                    }}
                  />
                </div>
                {step === 1 && (
                  <>
                    <KnowledgeWorkspace
                      guided
                      onChanged={changed}
                      businessIntro={
                        state.profile?.description
                          ? {
                              name: state.profile.name,
                              description: state.profile.description,
                            }
                          : undefined
                      }
                    />
                    <div className="setup-step-actions">
                      <Button type="button" variant="ghost" onClick={() => go(0)}>
                        <ChevronLeft size={16} aria-hidden="true" />
                        Back
                      </Button>
                      <Button
                        type="button"
                        disabled={!hasReady}
                        onClick={async () => {
                          await refresh();
                          go(2);
                        }}
                      >
                        Test answers
                        <ChevronRight size={16} aria-hidden="true" />
                      </Button>
                    </div>
                    {!hasReady && (
                      <p role="status" className="workspace-caption">
                        Continue when at least one item is ready.
                      </p>
                    )}
                  </>
                )}
                {step === 2 && (
                  <>
                    <SetupTest onTested={changed} onChanged={changed} onDraftChange={setDirty} />
                    <div className="setup-step-actions">
                      <Button type="button" variant="ghost" onClick={() => go(1)}>
                        <ChevronLeft size={16} aria-hidden="true" />
                        Back
                      </Button>
                      <Button
                        type="button"
                        disabled={!state.setup.answer_tested || dirty}
                        onClick={() => go(3)}
                      >
                        Share your chat
                        <ChevronRight size={16} aria-hidden="true" />
                      </Button>
                    </div>
                  </>
                )}
                {step === 3 && (
                  <>
                    <div className="setup-website">
                      <h2>On your website</h2>
                      <p>
                        Add a chat button to your site. You’ll need access to your site editor or
                        someone who can paste the code.
                      </p>
                      <Button asChild variant="outline">
                        <Link href="/dashboard/chatbot/website">Get website code</Link>
                      </Button>
                    </div>
                    <PublishPanel
                      state={state}
                      dirty={dirty}
                      onChanged={changed}
                      onComplete={() => go(4)}
                    />
                    <Button type="button" variant="ghost" onClick={() => go(2)}>
                      <ChevronLeft size={16} aria-hidden="true" />
                      Back
                    </Button>
                  </>
                )}
                {step === 4 && (
                  <div className="setup-success">
                    <Check size={32} aria-hidden="true" />
                    <h2>{state.profile?.name} is ready.</h2>
                    <div className="workspace-actions">
                      <Button asChild>
                        <Link href="/dashboard">Go to home</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link href="/dashboard/chatbot/website">Add to a website</Link>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}

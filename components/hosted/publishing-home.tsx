"use client";

import { PendingActivationMessage, useActivation } from "@/lib/activation-context";
import { useCallback, useState, useEffect } from "react";
import Link from "next/link";
import { useBusiness } from "@/lib/business";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { ChannelStatus } from "@/components/business/channel-status";
import { SetupTest } from "@/components/business/setup-test";
import { PublishPanel } from "@/components/business/publish-panel";

export function PublishingHome() {
  const { state, loading, error, refresh } = useBusiness();
  const { activation } = useActivation();
  useEffect(() => {
    if (activation?.status === "active") void refresh();
  }, [activation?.status, refresh]);
  const [dirty, setDirty] = useState(false);
  const changed = useCallback(async () => {
    await refresh();
  }, [refresh]);
  return (
    <div className="workspace-page">
      <PageHeader title="Test & publish" />
      {loading ? (
        <p role="status">Loading your assistant…</p>
      ) : error ? (
        <div className="workspace-alert" role="alert">
          <p>{error}</p>
          <Button variant="outline" onClick={() => void refresh()}>
            Try again
          </Button>
        </div>
      ) : state && !state.setup.business_saved ? (
        <section className="workspace-state">
          <h2>Create your customer chat</h2>
          <p>
            Add your business information, test an answer privately, then share a link or add chat
            to your website.
          </p>
          <Button asChild>
            <Link href="/onboarding?step=business">Start setup</Link>
          </Button>
        </section>
      ) : (
        state && (
          <>
            {state.setup.published && <ChannelStatus compact version={Number(dirty)} />}
            <nav className="work-actions md:hidden" aria-label="Chat setup">
              <Button asChild variant="outline">
                <a href="#sharing">Chat link</a>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/chatbot/website">Website code</Link>
              </Button>
            </nav>
            <div className="publishing-flow">
              <SetupTest onTested={changed} onChanged={changed} onDraftChange={setDirty} />
              {activation?.status === "pending" ? (
                <div id="sharing">
                  <PendingActivationMessage />
                </div>
              ) : (
                <PublishPanel state={state} dirty={dirty} onChanged={changed} />
              )}
            </div>
          </>
        )
      )}
    </div>
  );
}

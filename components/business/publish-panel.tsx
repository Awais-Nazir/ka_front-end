"use client";

import { useEffect, useState } from "react";
import { publishingMessage } from "@/lib/publishing";
import Link from "next/link";
import { ArrowUpRight, Copy, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApiClient } from "@/lib/auth-context";
import { handleApiError } from "@/lib/api";
import { visitorOrigin } from "@/lib/folio-seo";
import type { BusinessState } from "@/lib/business";
import type { SetupBot } from "./setup-test";
import { ConfirmButton } from "@/components/ui/confirm-button";

export function PublishPanel({
  state,
  dirty = false,
  onChanged,
  onComplete,
}: {
  state: BusinessState;
  dirty?: boolean;
  onChanged: () => void | Promise<void>;
  onComplete?: () => void | Promise<void>;
}) {
  const api = useApiClient();
  const [bot, setBot] = useState<SetupBot>();
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setChecking(true);
    setError("");
    void api
      .get<SetupBot>("/bot", { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) setBot(data);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(handleApiError(cause).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => controller.abort();
  }, [api, version, state.setup.selected_sources, state.setup.answer_tested,dirty]);
  async function toggle(enabled: boolean) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.put<SetupBot>(
        "/bot/hosted-link",
        { enabled },
        { timeout: 15000 },
      );
      setBot(data);
      await onChanged();
      setNotice(
        enabled ? "Your chat link is live." : "Your chat link is paused.",
      );
    } catch (cause) {
      setError(handleApiError(cause).message);
    } finally {
      setBusy(false);
    }
  }
  async function finish() {
    setBusy(true);
    setError("");
    try {
      await api.post("/business/complete", {}, { timeout: 15000 });
      await onChanged();
      await onComplete?.();
    } catch (cause) {
      setError(handleApiError(cause).message);
    } finally {
      setBusy(false);
    }
  }
  const published = Boolean(
    bot?.enabled &&
      bot.hosted_slug &&
      !bot.paused &&
      bot.can_publish &&
      bot.source_ids.length,
  );
  const share = bot?.hosted_slug
    ? new URL("/c/" + bot.hosted_slug, visitorOrigin(window.location.origin))
        .href
    : "";
  const reason = bot?.paused
    ? publishingMessage(bot.pause_reason)
    : dirty
      ? "Finish testing and apply the draft, or discard it first."
      : !bot
        ? ""
        : !bot.can_publish
          ? "Verify your account email before publishing."
          : !state.setup.selected_sources
            ? "Choose information for visitors first."
            : !state.setup.answer_tested
              ? "Test an answer before publishing."
              : "";
  return (
    <section id="sharing" className="setup-publish">
      <h2>
        <Link2 size={19} aria-hidden="true" />
        Shareable chat link
      </h2>
      {!bot && !error ? <p role="status">Loading publishing status…</p> : null}
      {published ? (
        <>
          <label className="block text-sm">
            Your public link
            <input
              className="folio-field block w-full mt-2 min-h-12 rounded-md border px-3 text-sm"
              value={share}
              readOnly
              onFocus={(e) => e.target.select()}
            />
          </label>
          <div className="workspace-actions">
            <Button
              type="button"
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(share);
                  setNotice("Link copied.");
                } catch {
                  setError(
                    "Copy is unavailable. Select and copy the link above.",
                  );
                }
              }}
            >
              <Copy size={16} aria-hidden="true" />
              Copy link
            </Button>
            <Button asChild variant="outline">
              <a href={share} target="_blank" rel="noopener noreferrer">
                Open chat
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </Button>
          </div>
          <details>
            <summary className="min-h-11 py-3 cursor-pointer text-sm">
              Link settings
            </summary>
            <ConfirmButton
              quiet
              label="Pause chat link"
              description="The chat link and connected WhatsApp replies will pause. An enabled website widget will keep working."
              disabled={busy || dirty}
              onConfirm={() => toggle(false)}
            />
          </details>
          {onComplete && (
            <Button type="button" onClick={() => void finish()} disabled={busy}>
              {busy ? "Finishing…" : "Finish setup"}
            </Button>
          )}
        </>
      ) : (
        <>
          {bot && (
            <>
              <p className="workspace-caption">
                No website or code needed. Send the link by email or message. Anyone with it can ask about your selected information.
              </p>
              <Button
                type="button"
                onClick={() => void toggle(true)}
                disabled={busy || checking || !!reason}
              >
                {busy ? "Publishing…" : "Publish chat link"}
              </Button>
            </>
          )}
        </>
      )}
      {reason && (
        <p role="status" className="workspace-caption">
          {reason} {!bot?.can_publish&&bot&&!bot.paused&&<Link href="/dashboard/settings">Check account settings →</Link>}
        </p>
      )}
      {bot?.paused && (
        <Button
          type="button"
          variant="outline"
          disabled={busy || checking}
          onClick={() => setVersion((v) => v + 1)}
        >
          {checking ? "Checking…" : "Check publishing status"}
        </Button>
      )}
      {error && (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          {!bot && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setError("");
                setVersion((v) => v + 1);
              }}
            >
              Try again
            </Button>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      {!onComplete && (
        <div className="workspace-actions">
          <Button asChild variant="outline">
            <Link href="/dashboard/chatbot/website">Get website code</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/whatsapp">Set up WhatsApp</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/dashboard/settings/appearance">Chat appearance</Link>
          </Button>
        </div>
      )}
    </section>
  );
}

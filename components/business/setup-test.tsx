"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useApiClient, useAuth } from "@/lib/auth-context";
import { useDocuments } from "@/lib/documents-context";
import { handleApiError } from "@/lib/api";
import {
  hostedAnswer,
  HostedRequestError,
  type AskHosted,
  type ConnectHosted,
  type ChatProfile,
  type HostedSession,
} from "@/lib/hosted";
import { HostedConversation } from "@/components/hosted/conversation";
import { notifyUsageChanged } from "@/lib/usage";

export interface SetupBot extends ChatProfile {
  source_ids: string[];
  revision: string;
  hosted_slug: string | null;
  enabled: boolean;
  paused: boolean;
  can_publish: boolean;
}
type Changed = () => void | Promise<void>;
export function SetupTest({
  onTested,
  onChanged,
  onDraftChange,
}: {
  onTested: Changed;
  onChanged?: Changed;
  onDraftChange?: (dirty: boolean) => void;
}) {
  const api = useApiClient();
  const { getToken } = useAuth();
  const { documents, fetchDocuments, error: sourceError } = useDocuments();
  const [bot, setBot] = useState<SetupBot>();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void fetchDocuments();
    setError("");
    void api
      .get<SetupBot>("/bot", { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setBot(data);
          setSelected(data.source_ids);
          onDraftChange?.(false);
          setShowPreview(data.source_ids.length > 0);
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(handleApiError(cause).message);
      });
    return () => controller.abort();
  }, [api, fetchDocuments, version]);
  const changed =
    !!bot &&
    (selected.length !== bot.source_ids.length ||
      selected.some((id) => !bot.source_ids.includes(id)));
  function select(id: string, checked: boolean) {
    const next = checked
      ? [...selected, id]
      : selected.filter((value) => value !== id);
    const dirty =
      !!bot &&
      (next.length !== bot.source_ids.length ||
        next.some((value) => !bot.source_ids.includes(value)));
    setSelected(next);
    setShowPreview(!dirty && !!bot?.source_ids.length);
    onDraftChange?.(dirty);
  }
  async function save() {
    if (!bot || busy) return;
    setBusy(true);
    setError("");
    setShowPreview(false);
    onDraftChange?.(true);
    try {
      const { data } = await api.put<SetupBot>(
        "/bot",
        {
          display_name: bot.display_name,
          greeting: bot.greeting,
          fallback_message: bot.fallback_message,
          subtitle: bot.subtitle,
          source_ids: selected,
          revision: bot.revision,
          confirm_public: true,
        },
        { timeout: 15000 },
      );
      setBot(data);
      await onChanged?.();
      onDraftChange?.(false);
      setShowPreview(data.source_ids.length > 0);
    } catch (cause) {
      setError(handleApiError(cause).message);
    } finally {
      setBusy(false);
    }
  }
  const connect = useCallback<ConnectHosted>(
    async (signal) => {
      try {
        return (
          await api.post<HostedSession>(
            "/bot/preview",
            {},
            { signal, timeout: 15000 },
          )
        ).data;
      } catch (cause) {
        throw new HostedRequestError(handleApiError(cause).message);
      }
    },
    [api],
  );
  const ask = useCallback<AskHosted>(
    async (session, message, signal, onProgress) => {
      try {
        const reply = await hostedAnswer(
          "/bot/preview/chat",
          { session, message },
          signal,
          onProgress,
          getToken,
        );
        await onTested();
        return reply;
      } finally {
        notifyUsageChanged();
      }
    },
    [getToken, onTested],
  );
  const ready = documents.filter((source) => source.status === "READY");
  return (
    <div className="setup-test">
      <section className="setup-sources">
        <h2>Choose information for visitors</h2>
        <p className="workspace-caption">
          Selected text can appear in visitor answers.
        </p>
        {sourceError && (
          <div className="workspace-alert" role="alert">
            <p>{sourceError}</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchDocuments()}
            >
              Retry library
            </Button>
          </div>
        )}
        {!bot && !error && <p role="status">Loading saved selection…</p>}
        {ready.length > 6 && (
          <label className="block text-sm">
            Find a source
            <input
              className="folio-field mt-2 w-full min-h-11 rounded-md border px-3"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
        {ready.length ? (
          <fieldset disabled={busy || !bot || !!sourceError}>
            <legend className="sr-only">Sources visitors may use</legend>
            {ready
              .filter((source) =>
                (source.question || source.original_name)
                  .toLocaleLowerCase()
                  .includes(query.toLocaleLowerCase()),
              )
              .map((source) => (
                <label key={source.id}>
                  <input
                    type="checkbox"
                    checked={selected.includes(source.id)}
                    onChange={(e) => select(source.id, e.target.checked)}
                  />
                  <span dir="auto">
                    {source.question || source.original_name}
                  </span>
                </label>
              ))}
          </fieldset>
        ) : (
          <div className="workspace-state">
            <h3>No sources ready yet</h3>
            <Button asChild variant="outline">
              <Link href="/onboarding?step=information">Add information</Link>
            </Button>
          </div>
        )}
        {changed && (
          <Button
            type="button"
            onClick={() => void save()}
            disabled={busy || !!sourceError}
          >
            {busy ? "Saving…" : "Save & test"}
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
                onClick={() => setVersion((v) => v + 1)}
              >
                Try again
              </Button>
            )}
          </div>
        )}
      </section>
      {showPreview && !changed && bot?.source_ids.length ? (
        <section className="setup-live-test" aria-label="Test your assistant">
          <HostedConversation
            key={bot.revision}
            connect={connect}
            ask={ask}
            preview
          />
        </section>
      ) : null}
    </div>
  );
}

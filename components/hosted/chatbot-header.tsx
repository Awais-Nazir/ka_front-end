import { BackLink, PageHeader } from "@/components/dashboard/page-header";
export function ChatbotHeader({
  view,
}: {
  view: "setup" | "website" | "questions";
}) {
  return (
    <>
      {view === "website" && (
        <BackLink href="/dashboard/chatbot">Back to Test & publish</BackLink>
      )}
      <PageHeader
        title={
          view === "website"
            ? "Website widget"
            : view === "questions"
              ? "Visitor questions"
              : "Test & publish"
        }
      />
    </>
  );
}

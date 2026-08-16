import { createFileRoute } from "@tanstack/react-router";
import { DEVELOPER_LINKEDIN_URL } from "@/components/SiteFooter";
import { LegalPageShell, LegalSection } from "@/components/LegalPageShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — KuralMind AI" },
      {
        name: "description",
        content:
          "How KuralMind AI handles your questions, session data, and AI processing when you seek Thirukkural guidance.",
      },
      { property: "og:title", content: "Privacy Policy — KuralMind AI" },
      {
        property: "og:description",
        content: "Learn how KuralMind AI collects, uses, and protects information when you use the service.",
      },
    ],
  }),
  component: PrivacyPage,
});

const LAST_UPDATED = "August 3, 2026";

function PrivacyPage() {
  return (
    <LegalPageShell
      title="Privacy Policy"
      intro="KuralMind AI is built for reflective learning. This policy explains what information we handle when you ask a question, receive a Kural, or continue a conversation — and how we keep that use focused on providing guidance, not profiling."
      lastUpdated={LAST_UPDATED}
      activeNav="privacy"
    >
      <LegalSection title="Overview">
        <p>
          KuralMind AI pairs classical Tamil wisdom from the Thirukkural with modern AI to help
          you explore questions in a thoughtful, educational context. We do not require an account
          to use the service, and we do not sell your personal information.
        </p>
      </LegalSection>

      <LegalSection title="Information We Collect" delayMs={40}>
        <p>When you use KuralMind AI, we may process the following information:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-foreground">Questions and messages</strong> — the text you
            submit when seeking a Kural or continuing a conversation.
          </li>
          <li>
            <strong className="text-foreground">Language preference</strong> — such as English,
            Tamil, Hindi, Tanglish, Hinglish, Kannada, Malayalam, Telugu, Marathi, Mandarin Chinese, Danish, Italian, and more, used to tailor responses.
          </li>
          <li>
            <strong className="text-foreground">Conversation context</strong> — recent messages
            in your current session so follow-up replies remain coherent.
          </li>
          <li>
            <strong className="text-foreground">Basic technical data</strong> — standard server
            logs (for example, request timing or error details) needed to operate and secure the
            service.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="How We Store Information" delayMs={80}>
        <p>
          On your device, conversation history for the Wisdom experience is stored in browser{" "}
          <strong className="text-foreground">session storage</strong>. This data is scoped to
          your current browser tab session and is cleared when you close the tab.
        </p>
        <p>
          When you submit a question, your message and relevant session context are sent to our
          backend API so an AI model can generate a response. We do not intentionally build
          long-term personal profiles from your questions.
        </p>
      </LegalSection>

      <LegalSection title="How We Use Information" delayMs={120}>
        <p>We use the information described above solely to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Match your question with a relevant Kural and reflection.</li>
          <li>Provide follow-up guidance within the same conversation.</li>
          <li>Maintain, improve, and secure the service.</li>
        </ul>
        <p>
          We do not use your questions for advertising, and we do not share them with third
          parties for marketing purposes.
        </p>
      </LegalSection>

      <LegalSection title="AI and Third-Party Processing" delayMs={160}>
        <p>
          Responses are generated with the help of AI systems and backend infrastructure that
          process the text you submit. These processors are used only to deliver the service
          described on this site. Do not share sensitive personal information — such as medical
          records, financial account details, or government identifiers — in your questions.
        </p>
      </LegalSection>

      <LegalSection title="Children's Privacy" delayMs={200}>
        <p>
          KuralMind AI is not directed at children under 13, and we do not knowingly collect
          personal information from children. If you believe a child has submitted information
          through the service, please contact us so we can review and address it.
        </p>
      </LegalSection>

      <LegalSection title="Your Choices" delayMs={240}>
        <p>
          Because we do not require accounts, you can limit retained conversation data by closing
          your browser tab, which clears session storage on your device. If you prefer not to
          submit a question, you may browse the About page and public content without providing
          message text.
        </p>
      </LegalSection>

      <LegalSection title="Changes to This Policy" delayMs={280}>
        <p>
          We may update this Privacy Policy from time to time. When we do, we will revise the
          &ldquo;Last updated&rdquo; date at the top of this page. Continued use of KuralMind AI
          after changes are posted constitutes acceptance of the updated policy.
        </p>
      </LegalSection>

      <LegalSection title="Contact" delayMs={320}>
        <p>
          For privacy-related questions or requests, reach out via{" "}
          <a
            href={DEVELOPER_LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold transition hover:text-gold/80"
          >
            Developer LinkedIn
          </a>
          .
        </p>
      </LegalSection>
    </LegalPageShell>
  );
}

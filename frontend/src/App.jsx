import { useEffect, useState } from "react";

export default function App() {
  const [guides, setGuides] = useState([]);
  const [search, setSearch] = useState("");
  const [completedSteps, setCompletedSteps] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // State für den E-Mail-Generator
  const [topic, setTopic] = useState("");
  const [senderName, setSenderName] = useState("Max Mustermann");
  const [emailDraft, setEmailDraft] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadGuides() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/guides");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setGuides(data.guides || []);
    } catch {
      setError("Guides konnten nicht vom Backend geladen werden.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGuides();
  }, []);

  function toggleStep(guideTitle, stepIndex) {
    const key = `${guideTitle}-${stepIndex}`;
    setCompletedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  async function handleGenerateEmail(e) {
    e.preventDefault();
    setGenerating(true);
    setEmailError("");
    setCopied(false);

    try {
      const res = await fetch("/generate-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          sender_name: senderName,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setEmailDraft(data);
    } catch {
      setEmailError("E-Mail-Entwurf konnte nicht erstellt werden.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopyEmail() {
    if (!emailDraft) return;
    const fullText = `Betreff: ${emailDraft.subject}\n\n${emailDraft.body}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
  }

  const filteredGuides = guides.filter((guide) =>
    guide.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-stone-100 p-6 text-stone-800">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="h-2 bg-gradient-to-r from-stone-900 via-red-600 to-amber-400" />
          <div className="p-6">
            <h1 className="text-3xl font-bold tracking-tight text-stone-900">
              German Bureaucracy Helper
            </h1>
            <p className="mt-1 text-stone-600">
              Leitfäden abhaken und formelle E-Mails auf Deutsch erstellen.
            </p>
          </div>
        </header>

        {/* Guides */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-semibold text-stone-900">
              Bureaucracy Guides
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Guide suchen..."
                className="rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
              <button
                onClick={loadGuides}
                className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
              >
                Aktualisieren
              </button>
            </div>
          </div>

          {loading && <p className="text-stone-500">Lade Guides...</p>}
          {error && <p className="text-red-600">{error}</p>}

          {!loading && !error && (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredGuides.map((guide) => {
                const doneCount = guide.steps.filter(
                  (_, idx) => completedSteps[`${guide.title}-${idx}`]
                ).length;

                return (
                  <div
                    key={guide.title}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-semibold text-stone-900">
                        {guide.title}
                      </h3>
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                        {doneCount}/{guide.steps.length} erledigt
                      </span>
                    </div>

                    <ul className="space-y-2 text-sm">
                      {guide.steps.map((step, idx) => {
                        const isDone = !!completedSteps[`${guide.title}-${idx}`];
                        return (
                          <li key={idx}>
                            <label className="flex cursor-pointer items-start gap-2">
                              <input
                                type="checkbox"
                                checked={isDone}
                                onChange={() => toggleStep(guide.title, idx)}
                                className="mt-1 rounded accent-stone-900"
                              />
                              <span
                                className={
                                  isDone
                                    ? "text-stone-400 line-through"
                                    : "text-stone-700"
                                }
                              >
                                {step}
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* E-Mail-Generator */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-stone-900">
            Formelle E-Mail erstellen
          </h2>

          <form onSubmit={handleGenerateEmail} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">
                Thema / Anliegen
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="z. B. Wohnungswechsel oder Anmeldung"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-stone-700">
                Dein Name
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-600"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={generating}
                className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-50"
              >
                {generating ? "Erstelle Entwurf..." : "E-Mail-Entwurf generieren"}
              </button>
            </div>
          </form>

          {emailError && <p className="mt-4 text-sm text-red-600">{emailError}</p>}

          {emailDraft && (
            <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-900">
                  Betreff: {emailDraft.subject}
                </p>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  {copied ? "Kopiert" : "Kopieren"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-sm text-stone-700">
                {emailDraft.body}
              </pre>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
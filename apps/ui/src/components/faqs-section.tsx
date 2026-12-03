const questions = [
  {
    id: "local",
    title: "Does media leave my machine?",
    content: "No. Cuts use local files; nothing uploads to Skelfen to edit.",
  },
  {
    id: "browser",
    title: "What runs it?",
    content: "WebGPU browsers (Chrome, Edge, Arc, Brave) or the Tauri desktop shell.",
  },
  {
    id: "scope",
    title: "What can I cut today?",
    content: "Multi-track A/V, transitions, keyframes, grade nodes, text/shapes, H.264 export.",
  },
];

export function FaqsSection() {
  return (
    <div id="questions" className="mx-auto w-full max-w-[1400px] scroll-mt-24 px-5 md:px-8">
      <div className="grid gap-8 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] md:gap-14">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--landing-frost)] md:text-4xl">
          Three facts
        </h2>
        <div className="divide-y divide-[var(--landing-frost)]/10 border-y border-[var(--landing-frost)]/10">
          {questions.map((item) => (
            <div key={item.id} className="py-5">
              <p className="font-[family-name:var(--font-display)] text-lg text-[var(--landing-frost)]">
                {item.title}
              </p>
              <p className="mt-2 max-w-2xl leading-relaxed text-[var(--landing-steel)]">
                {item.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

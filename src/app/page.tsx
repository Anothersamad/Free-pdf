import Header from "@/components/Header";
import Converter from "@/components/Converter";
import PrivacyBanner from "@/components/PrivacyBanner";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-zinc-200 bg-gradient-to-b from-violet-50 via-white to-white dark:border-zinc-800 dark:from-violet-950/20 dark:via-zinc-950 dark:to-zinc-950">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22%239C92AC%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M0%200h1v1H0z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
          <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-24">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
              Convert Anything.{" "}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Privately.
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
              Images, documents, audio, and video — all converted in your browser using
              WebAssembly. Your files never leave your device.
            </p>
          </div>
        </section>

        {/* Converter */}
        <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <Converter />
        </section>

        {/* Privacy Features */}
        <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
          <PrivacyBanner />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            FreeConvert — 100% client-side, open source file converter
          </p>
          <a
            href="https://github.com/Anothersamad/Free-pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-zinc-500 transition-colors hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}

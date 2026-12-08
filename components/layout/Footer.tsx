export function Footer() {
  return (
    <footer className="border-t border-base-800">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-paper-400 sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} ClipForge AI. All rights reserved.</p>
        <p className="max-w-md">
          ClipForge AI processes only videos you upload and have the rights to use.
          We don&apos;t scrape or download third-party video without authorization.
        </p>
      </div>
    </footer>
  );
}

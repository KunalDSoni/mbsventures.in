import { PillButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section data-theme="dark" className="relative grid min-h-[100svh] place-items-center bg-ultra px-6 text-center text-white">
      <div>
        <p className="t-label text-white/70">Error 404</p>
        <h1 className="t-display mt-6">Page not found.</h1>
        <p className="t-lead mx-auto mt-6 max-w-[28rem] text-white/75">
          The page you were looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-10">
          <PillButton href="/" variant="light">
            Back to home
          </PillButton>
        </div>
      </div>
    </section>
  );
}

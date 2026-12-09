import { PageIntro, Words, Mark } from "@/components/sq/ui";
import { TLink } from "@/components/ui/TLink";

export default function NotFound() {
  return (
    <>
      <PageIntro
        eyebrow="Error 404"
        title={
          <>
            <Words text="This page has" />{" "}
            <Mark kind="underline" i={3} delay={0.9}>
              moved.
            </Mark>
          </>
        }
        lead={
          <p>
            The page you were looking for doesn&apos;t exist. <TLink href="/" className="underline">Back to home</TLink>
          </p>
        }
      />
      <div style={{ height: 120 }} />
    </>
  );
}

import Link from "next/link";
import { Cabinet, Dish, Keyboard, Slow } from "@lucasmarkes/hairline/react";
import { ArrowUpRight, Mail, MapPin, FileText } from "lucide-react";
import {
  about,
  capabilities,
  earlier,
  education,
  experience,
  featured,
  identity,
  listed,
  site,
  skills,
  type Role,
} from "@/lib/content";
import { ButtonLink, Chip, Container, SectionHeader } from "@/components/ui";
import { Reveal } from "@/components/motion";
import { WhenNear } from "@/components/when-near";
import { ProtocolStages } from "@/components/protocol-stages";
import { ProjectCard } from "@/components/project-card";
import { CopyEmail } from "@/components/copy-email";
import { PeregrineMark } from "@/components/peregrine-mark";

const pad = "py-[clamp(5rem,12vw,9rem)]";


export function Work() {
  const [lead, ...rest] = featured;
  return (
    <section id="work" className={`${pad} overflow-x-clip`}>
      <Container>
        <SectionHeader
          index="01"
          title={
            <>
              Selected <em className="text-accent">work</em>
            </>
          }
          lede="Live systems. Real clients. Every strike logged. Each case study covers the trade-offs, how the work is measured, and what happens when it fails."
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {lead && (
            <Reveal className="lg:col-span-3">
              <ProjectCard project={lead} wide />
            </Reveal>
          )}
          {rest.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20">
          <h3 className="label mb-4">More builds</h3>
          <ul className="border-t border-border">
            {listed.map((p) => (
              <li key={p.slug} className="border-b border-border">
                <a
                  href={p.url ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-5 sm:grid-cols-[1.2fr_1.5fr_auto_auto]"
                >
                  <span className="text-lg font-medium">{p.title}</span>
                  <span className="hidden text-muted sm:block">{p.role}</span>
                  <span className="label hidden sm:block">{p.year}</span>
                  <ArrowUpRight
                    size={18}
                    strokeWidth={1.5}
                    className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden
                  />
                  <span className="col-span-2 text-sm text-muted sm:hidden">{p.role}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}

// The Peregrine Protocol: the falcon's hunt mapped onto the human-in-the-loop method.
// Static markup first; the trace only animates where CSS scroll timelines exist.
export function Protocol() {
  return (
    <section id="ai" className={`${pad} border-y border-border bg-surface`}>
      <Container>
        <SectionHeader
          index="02"
          title={
            <>
              The <em className="text-accent">Peregrine</em> Protocol
            </>
          }
          lede="AI that asks first. How I put AI into production without losing control."
        />
        <div className="grid gap-8 lg:grid-cols-12">
          <p className="font-serif text-2xl leading-tight lg:col-span-4">Circle. Lock on. Approve. Dive. Log.</p>
          <div className="lg:col-span-8">
            <p className="text-lg">
              Every AI result carries a confidence and risk score. Safe, certain items move quickly. Anything else stops at a
              person, who can edit, approve or block it, and every state is written to an audit trail.
            </p>
            <p className="mt-5 text-muted">
              I use this pattern in n8n and Microsoft Teams automations, and in Rigsafe, where every write goes through one
              decision service and unconfirmed data waits for a person.
            </p>
            <div className="mt-8 flex flex-wrap gap-1.5">
              {["Claude", "n8n", "Power Automate", "Microsoft Teams", "Entra ID"].map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </div>
        </div>
      </Container>

      <Container>
        <ProtocolStages />
        <div className="mt-16 grid gap-px overflow-hidden rounded-[14px] border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
          {capabilities.map((c, i) => (
            <Reveal key={c.area} delay={i * 0.04} className="bg-surface p-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.08em] text-accent">{c.area}</h3>
              <ul className="mt-4 grid gap-3 text-sm leading-snug text-muted">
                {c.proof.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function RoleItem({ r }: { r: Role }) {
  return (
    <li className="relative grid gap-2 pb-12 pl-8 md:grid-cols-12 md:gap-8 md:pl-0">
      <span className="absolute left-0 top-2.5 size-[9px] -translate-x-[4px] rounded-full border border-accent bg-bg md:left-[calc(25%-4px)] md:translate-x-0" />
      <p className="label pt-1 md:col-span-3 md:pr-10 md:text-right">{r.dates}</p>
      <div className="md:col-span-9 md:pl-8">
        <h3 className="text-xl font-semibold">{r.role}</h3>
        <p className="text-muted">{r.org}</p>
        <ul className="mt-4 grid gap-2 text-[0.97rem] text-muted">
          {r.bullets.map((b) => (
            <li key={b} className="flex gap-3">
              <span className="mt-[0.75em] h-px w-3 shrink-0 bg-border" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function Experience() {
  return (
    <section id="experience" className={pad}>
      <Container>
        <SectionHeader
          index="03"
          title={
            <>
              From Infrastructure to AI: <em className="text-accent">The Flight Path</em>
            </>
          }
          lede="Fifteen years across enterprise support, networks and cloud, then full-stack delivery, and now production AI."
          figure={<Cabinet play label="Line drawing of a server rack whose blades slide out as the pointer passes" />}
        />
        <Reveal>
          <ol className="relative before:absolute before:bottom-12 before:left-0 before:top-3 before:w-px before:bg-border md:before:left-1/4">
            {experience.map((r) => (
              <RoleItem key={r.role + r.org} r={r} />
            ))}
          </ol>
          <details className="group rounded-[14px] border border-border bg-surface md:ml-[25%]">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-6 font-medium [&::-webkit-details-marker]:hidden">
              Earlier career in infrastructure and support
              <span className="text-xl text-muted transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <ul className="grid gap-6 border-t border-border px-6 py-6">
              {earlier.map((r) => (
                <li key={r.org}>
                  <p className="label">{r.dates}</p>
                  <p className="mt-1 font-medium">
                    {r.role} <span className="font-normal text-muted">· {r.org}</span>
                  </p>
                  <p className="mt-1 text-[0.95rem] text-muted">{r.bullets[0]}</p>
                </li>
              ))}
            </ul>
          </details>
        </Reveal>
      </Container>
    </section>
  );
}

export function Stack() {
  return (
    <section id="stack" className={`${pad} border-t border-border`}>
      <Container>
        <SectionHeader
          index="04"
          title={
            <>
              The <em className="text-accent">toolkit</em>
            </>
          }
          lede="Consolidated from shipped work, with growing areas marked as growing."
          figure={<Keyboard play label="Line drawing of a keyboard whose keys sink under the pointer" />}
        />
        <div className="grid border-t border-border">
          {skills.map((g, i) => (
            <Reveal key={g.group} delay={i * 0.03}>
              <div className="grid gap-4 border-b border-border py-6 md:grid-cols-12">
                <h3 className="pt-1 font-mono text-xs uppercase tracking-[0.08em] text-accent md:col-span-3">{g.group}</h3>
                <div className="flex flex-wrap gap-2 md:col-span-9">
                  {g.items.map((s) => (
                    <Chip key={s} className="text-fg/85">
                      {s}
                    </Chip>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {education.map((e) => (
            <div key={e.title} className="rounded-[14px] border border-border p-5">
              <p className="label">{e.dates}</p>
              <p className="mt-1 font-medium">{e.title}</p>
              <p className="text-sm text-muted">{e.org}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className={`${pad} border-t border-border`}>
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label mb-4">
            <span className="text-accent">05</span> /
          </p>
          <h2 className="font-serif text-[clamp(2.25rem,4.5vw,3.5rem)] leading-[1.05]">
            Reliability is <em className="text-accent">the feature</em>
          </h2>
          <figure className="line-figure mt-10 max-w-[26rem]">
            <WhenNear>
              <Slow label="Line drawing of crates riding a conveyor belt through a checking gate" />
            </WhenNear>
            <figcaption className="mt-4 text-sm text-muted">AI moves the work along. Nothing skips the gate.</figcaption>
          </figure>
        </div>
        <div className="space-y-10 lg:col-span-7">
          <Reveal className="space-y-5 text-lg">
            {about.map((p, i) =>
              i === 0 ? (
                <p key={i} className="text-[clamp(1.25rem,2vw,1.6rem)] leading-snug">
                  {p}
                </p>
              ) : (
                <p key={i} className="text-muted">
                  {p}
                </p>
              ),
            )}
          </Reveal>

          <Reveal className="rounded-[14px] border border-border bg-surface p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <PeregrineMark size={36} id="about" glow />
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-accent">Why Rival Peregrine</h3>
            </div>
            <p className="mt-5">{identity.origin}</p>
            <p className="mt-5 font-mono text-sm uppercase tracking-[0.08em] text-muted">{identity.mantra}</p>
            <p className="mt-2 font-mono text-sm text-strike">{identity.signature}</p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className={`${pad} border-t border-border`}>
      <Container>
        <Reveal>
          <p className="label mb-6">
            <span className="text-accent">06</span> / Contact
          </p>
          <div className="grid items-center gap-8 md:grid-cols-12">
            <h2 className="max-w-[16ch] font-serif text-[clamp(2.5rem,5.4vw,4.5rem)] leading-[1.02] md:col-span-8">
              Ready when you are. Let&apos;s put AI to work, <em>safely.</em>
            </h2>
            <div className="line-figure mx-auto w-full max-w-[20rem] md:col-span-4">
              <WhenNear>
                <Dish play label="Line drawing of a dish that turns to face the pointer" />
              </WhenNear>
            </div>
          </div>
          <div className="mt-12 grid gap-8 border-t border-border pt-10 md:grid-cols-3">
            <div>
              <p className="label mb-3 flex items-center gap-2">
                <Mail size={14} strokeWidth={1.5} aria-hidden /> Email
              </p>
              <CopyEmail email={site.email} />
            </div>
            <div>
              <p className="label mb-3 flex items-center gap-2">
                <MapPin size={14} strokeWidth={1.5} aria-hidden /> Based in
              </p>
              <p>{site.location}</p>
              <p className="text-muted">{site.availability}</p>
            </div>
            <div>
              <p className="label mb-3 flex items-center gap-2">
                <FileText size={14} strokeWidth={1.5} aria-hidden /> Résumé
              </p>
              <div className="flex flex-wrap gap-3">
                <ButtonLink href={site.cv} download>
                  Download CV
                </ButtonLink>
                <Link href="/resume" className="inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-fg hover:underline">
                  Read online
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

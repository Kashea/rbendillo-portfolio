import type { Metadata } from "next";
import { Hero } from "@/components/hero/hero";
import { About, Contact, Experience, Protocol, Stack, Work } from "@/components/sections";
import { JsonLd } from "@/components/json-ld";
import { personLd } from "@/lib/structured-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <JsonLd data={personLd} />
      <Hero />
      <Work />
      <Protocol />
      <Experience />
      <Stack />
      <About />
      <Contact />
    </>
  );
}

import { LatentHome } from "@/components/home/latent-home";
import { Navbar } from "@/components/layout/navbar";
import { JsonLd } from "@/components/seo/json-ld";
import { loadHomeData } from "@/lib/home-data";
import { faqSchema, graph, profilePageSchema } from "@/lib/structured-data";

// No metadata export on purpose: the root layout's title, canonical ("/") and
// RSS alternate are already correct for this route. Redeclaring `alternates`
// here would replace the layout's wholesale — it merges per top-level key,
// not deeply — and silently drop the feed link.
export default async function Home() {
  const data = await loadHomeData();

  return (
    <>
      <JsonLd data={graph(profilePageSchema(), faqSchema())} />
      <Navbar />
      {/* The contact section closes the page, so the home has no separate footer. */}
      <LatentHome data={data} />
    </>
  );
}

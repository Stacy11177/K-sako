import { PageMode } from "@/components/PageMode";
import { modeParId } from "@/lib/modes";
import { metadonnees } from "@/lib/seo";

const { nom, description } = modeParId("citation");
export const metadata = metadonnees(`Mode ${nom}`, description, "/citation/");

export default function Page() {
  return <PageMode mode="citation" />;
}

import { PageMode } from "@/components/PageMode";
import { modeParId } from "@/lib/modes";
import { metadonnees } from "@/lib/seo";

const { nom, description } = modeParId("manga");
export const metadata = metadonnees(`Mode ${nom}`, description, "/manga/");

export default function Page() {
  return <PageMode mode="manga" />;
}

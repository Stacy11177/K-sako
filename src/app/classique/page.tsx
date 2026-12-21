import { PageMode } from "@/components/PageMode";
import { modeParId } from "@/lib/modes";
import { metadonnees } from "@/lib/seo";

const { nom, description } = modeParId("classique");
export const metadata = metadonnees(`Mode ${nom}`, description, "/classique/");

export default function Page() {
  return <PageMode mode="classique" />;
}

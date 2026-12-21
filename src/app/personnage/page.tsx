import { PageMode } from "@/components/PageMode";
import { modeParId } from "@/lib/modes";
import { metadonnees } from "@/lib/seo";

const { nom, description } = modeParId("personnage");
export const metadata = metadonnees(`Mode ${nom}`, description, "/personnage/");

export default function Page() {
  return <PageMode mode="personnage" />;
}

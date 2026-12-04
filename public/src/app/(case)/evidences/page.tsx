import { EvidencePage } from "@/components/evidence-page";
import { Protected } from "@/components/protected";
export default function Page() {
  return (
    <Protected>
      <EvidencePage />
    </Protected>
  );
}

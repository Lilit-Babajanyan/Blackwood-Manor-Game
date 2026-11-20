import { EvidencePage } from "@/components/EvidencePage";
import { Protected } from "@/components/Protected";
export default function Page() {
  return (
    <Protected>
      <EvidencePage />
    </Protected>
  );
}

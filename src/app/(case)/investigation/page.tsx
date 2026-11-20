import { Investigation } from "@/components/Investigation";
import { Protected } from "@/components/Protected";
export default function Page() {
  return (
    <Protected>
      <Investigation />
    </Protected>
  );
}

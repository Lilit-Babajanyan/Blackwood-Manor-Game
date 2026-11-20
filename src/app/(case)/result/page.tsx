import { Result } from "@/components/Result";
import { Protected } from "@/components/Protected";
export default function Page() {
  return (
    <Protected>
      <Result />
    </Protected>
  );
}

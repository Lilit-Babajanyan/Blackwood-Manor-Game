import { Result } from "@/components/result";
import { Protected } from "@/components/protected";
export default function Page() {
  return (
    <Protected>
      <Result />
    </Protected>
  );
}

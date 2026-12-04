import { Theory } from "@/components/theory";
import { Protected } from "@/components/protected";
export default function Page() {
  return (
    <Protected>
      <Theory />
    </Protected>
  );
}

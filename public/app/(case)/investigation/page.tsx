import { Investigation } from "@/components/investigation";
import { Protected } from "@/components/protected";
export default function Page() {
  return (
    <Protected>
      <Investigation />
    </Protected>
  );
}

import About from "@/app/(case)/about/page";
import { Protected } from "@/components/Protected";
export default function Page() {
  return (
    <Protected>
      <About />
    </Protected>
  );
}

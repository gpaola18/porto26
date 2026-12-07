import type { Flow } from "@/lib/proto/autoplay";

/** Each key is a `?autoplay=<name>` value. Flows end where they began. */
export const FLOWS: Record<string, Flow> = {
  tour: async (c) => {
    await c.wait(900);
    await c.tap({ text: "Water", exact: true });
    await c.wait(700);
    await c.scroll(260, { ms: 1000 });
    await c.tap({ text: "Water", exact: true });
    await c.wait(500);
    await c.scroll("start", { ms: 900 });
    await c.tap({ text: "Add a plant" });
    await c.wait(1400);
    await c.tap({ text: "Done" });
    await c.wait(600);
  },
};

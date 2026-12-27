import { currentUser, isAdmin } from "@/lib/auth";
import { getPrescriptionImage } from "@/lib/prescriptions";

// Prescription photos are private: only the patient who uploaded one, the
// pharmacy it was sent to, or an admin can load it.
export async function GET(_req: Request, ctx: RouteContext<"/prescriptions/[id]/image">) {
  const user = await currentUser();
  if (!user) return new Response("Not found", { status: 404 });
  const id = Number((await ctx.params).id);
  const p = Number.isInteger(id) ? await getPrescriptionImage(id) : null;
  if (!p || (p.userId !== user.id && p.pharmacyId !== user.id && !isAdmin(user))) return new Response("Not found", { status: 404 });
  return new Response(p.image, {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

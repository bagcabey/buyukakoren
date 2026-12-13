import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminAuth } from "@/lib/auth";
import { appendAuditLog } from "@/lib/security-store";
import { getAllStoreData, getStoreVersion, saveGeneralAssemblies, VersionConflictError } from "@/lib/store";
import { GeneralAssembly } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const [data, version] = await Promise.all([getAllStoreData(false), getStoreVersion()]);
  return NextResponse.json(
    { general_assemblies: data.general_assemblies || [], version },
    { headers: { "Cache-Control": "no-store", "X-Store-Version": String(version) } }
  );
}

export async function PUT(req: Request) {
  const auth = await requireAdminAuth(["yonetici"]);
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = (await req.json()) as { general_assemblies?: GeneralAssembly[]; expected_version?: number };
    if (!Array.isArray(body.general_assemblies)) {
      return NextResponse.json({ error: "Toplantı listesi geçersiz." }, { status: 400 });
    }
    const assemblies = await saveGeneralAssemblies(
      body.general_assemblies,
      typeof body.expected_version === "number" ? body.expected_version : undefined
    );
    await appendAuditLog({
      username: auth.session.sub,
      role: auth.session.role,
      action: "assemblies.update",
      target: "general_assemblies",
      detail: `${assemblies.length} toplantı`,
    });
    revalidatePath("/dernek");
    revalidatePath("/admin");
    revalidatePath("/yonetmenbgc");
    const version = await getStoreVersion();
    return NextResponse.json({ general_assemblies: assemblies, version });
  } catch (err) {
    if (err instanceof VersionConflictError) {
      return NextResponse.json({ error: err.message, current_version: err.currentVersion }, { status: 409 });
    }
    return NextResponse.json({ error: (err as Error).message || "Toplantılar kaydedilemedi." }, { status: 500 });
  }
}

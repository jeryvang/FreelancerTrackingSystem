import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { reportSchema } from "@/lib/validations";
import { validateImageFile } from "@/lib/validations";
import { saveUploadedFile } from "@/lib/upload";

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";

  if (role === "admin" && all) {
    const reports = await prisma.report.findMany({
      include: { user: { select: { id: true, username: true, name: true } } },
      orderBy: { date: "desc" },
    });
    return NextResponse.json(reports);
  }

  const reports = await prisma.report.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(reports);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "freelancer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await req.formData();
  const date = formData.get("date") as string | null;
  const notes = formData.get("notes") as string | null;
  const jobUrl = formData.get("jobUrl") as string | null;
  const jobBudget = formData.get("jobBudget") as string | null;
  const jobDescription = formData.get("jobDescription") as string | null;
  const image = formData.get("image") as File | null;

  const parsed = reportSchema.safeParse({
    date: date ?? undefined,
    notes: notes ?? undefined,
    jobUrl: jobUrl ?? undefined,
    jobBudget: jobBudget ?? undefined,
    jobDescription: jobDescription ?? undefined,
  });
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstError = Object.values(fieldErrors).flat()[0] ?? "Invalid input.";
    return NextResponse.json(
      { error: typeof firstError === "string" ? firstError : firstError[0] },
      { status: 400 }
    );
  }

  if (!image || image.size === 0) {
    return NextResponse.json(
      { error: "Message screenshot is required." },
      { status: 400 }
    );
  }
  const imgValidation = validateImageFile(image);
  if (!imgValidation.ok) {
    return NextResponse.json({ error: imgValidation.error }, { status: 400 });
  }

  try {
    const { path: imagePath } = await saveUploadedFile(image);

    const report = await prisma.report.create({
      data: {
        userId: session.user.id,
        date: new Date(parsed.data.date),
        messageCount: 0,
        notes: parsed.data.notes ?? null,
        jobUrl: parsed.data.jobUrl ?? null,
        jobBudget: parsed.data.jobBudget ?? null,
        jobDescription: parsed.data.jobDescription ?? null,
        imagePath,
      },
    });
    revalidatePath("/freelancer/reports");
    revalidatePath("/freelancer/dashboard");
    revalidatePath("/admin/reports");
    revalidatePath("/admin/dashboard");
    return NextResponse.json(report);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save report.";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

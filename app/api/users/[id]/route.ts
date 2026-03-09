import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await _req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim() || null : undefined;
  if (name === undefined) {
    return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "freelancer") {
    return NextResponse.json({ error: "Freelancer not found" }, { status: 404 });
  }
  await prisma.user.update({
    where: { id },
    data: { name: name ?? null },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  if (id === session.user.id) {
    return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== "freelancer") {
    return NextResponse.json({ error: "Freelancer not found" }, { status: 404 });
  }
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

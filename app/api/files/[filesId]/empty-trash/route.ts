import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ filesId: string }> }
) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { filesId } = await props.params;
        if (!filesId) {
            return NextResponse.json({ error: "File ID is required" }, { status: 400 });
        }
        const [file] = await db.select().from(files).where(and(eq(files.id, filesId), eq(files.userId, userId)))
        if (!file) {
            return NextResponse.json({ error: "File not found" }, { status: 404 });
        }
        const updatedFiles = await db.update(files).set({ isStarred: !file.isStarred }).where(and(eq(files.id, filesId), eq(files.userId, userId))).returning()
        const updatedFile = updatedFiles[0]
        console.log(updatedFile)
        return NextResponse.json(updatedFile)
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

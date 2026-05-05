import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { and, eq, isNull } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const searchParams = req.nextUrl.searchParams;
        const parentId = searchParams.get("parentId");
        const queryUserId = searchParams.get("userId");
        if (!queryUserId || queryUserId !== userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        } 
        let userFiles;
        if(parentId){
          userFiles=  await db.select().from(files).where(and(eq(files.userId, userId), eq(files.parentId, parentId)))
        }else{
         userFiles=   await db.select()
            .from(files).where(
                and(
                    eq(files.userId, userId),
                    isNull(files.parentId)
                )
            )
        }
        return NextResponse.json({ files: userFiles });

    } catch (error) {
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

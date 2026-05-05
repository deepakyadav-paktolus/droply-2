import { files } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: Request) {
    try {
      const { userId } = await auth();
      if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
       const body = await request.json()
       const {name, userId: bodyUserId , parentId} = body
      if(bodyUserId !== userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    if(!name || typeof name !== 'string' || name.trim() === ''){
      return NextResponse.json("Folder name is required ", { status: 400 });
    }
    if (parentId){
      const [parentFolder] = await db.select().from(files).where(and(eq(files.id, parentId), eq(files.userId, userId), eq(files.isFolder, true)))
      if(!parentFolder){
        return  NextResponse.json("Parent folder not found", { status: 404 });
      }
      const folderData ={
        id:uuidv4(),
        name:name.trim(),
        path:`/folder/${userId}/${uuidv4()}`,
        size:0,
        type:'folder',
        fileUrl:'',
        thumbnailUrl:'',
        userId:userId,
        parentId:parentId,
        isFolder:true,
        isStarred:false,
        isTrashed:false,
        createdAt:new Date(),
        updatedAt:new Date()
      } 
      const [newFolder] = await db.insert(files).values(folderData).returning()
      return new Response(JSON.stringify(newFolder), { status: 201 })
    }
  } catch (error) {
    
  }
}

import { ImageKit } from '@imagekit';
import { db } from "@/lib/db";
import { files } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, and, name } from "drizzle-orm";
import { v4 as uuidv4 } from 'uuid';
import { NextRequest, NextResponse } from "next/server";

const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY || '',
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY || '',
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || '',
});

export async function POST(request: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
        const formDate = await request.formData();
        const file = formDate.get('file') as File;
        const formUserId = formDate.get('userId') as string;
        const parentId = formDate.get('parentId') as string || null;
        if (formUserId !== userId) {
            return NextResponse.json({
                error: 'Unauthorized'
            }, { status: 401 })
        }
        if (!file) {
            return NextResponse.json({ error: 'No file Provided' }, { status: 401 })
        }
        if (parentId) {
            await db.select()
                .from(files)
                .where(
                    and(eq(
                        files.id,
                        parentId
                    ),
                        eq(files.userId, userId),
                        eq(files.isFolder, true)
                    )
                )
        }
        if (!parentId) {
            return NextResponse.json({ error: 'parent folder not found' },
                { status: 404 }
            )
        }
        if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
            return NextResponse.json({ error: 'Invalid file type' },
                { status: 400 }
            )
        }
        const buffer = await file.arrayBuffer()
        const fileBuffer = Buffer.from(buffer)
        const folderPath = parentId ? `/droply/${userId}/folder/${parentId}` : `/droply/${userId}`
        const orignalFileName = file.name
        const fileExtension = file.name.split('.').pop() || ''

        const uniqueFileName = `${uuidv4()}.${fileExtension}`
        const uploadResponse = await imagekit.upload({
            file: fileBuffer,
            fileName: uniqueFileName,
            folder: folderPath,
            useUniqueFileName: false,

        })
        const fileDate = {
            name: orignalFileName,
            path: uploadResponse.filePath,
            size: file.size,
            type: file.type,
            fileUrl: uploadResponse.url,
            thumbnailUrl: uploadResponse.thumbnailUrl || null,
            userId:userId,
            parentId:parentId || null,
            isFolder:false,
            isStarred:false,
            isTrashed:false,
        }
        const [newFile] = await db.insert(files).values(fileDate).returning()
        return NextResponse.json(newFile)
    } catch (error) {
        return NextResponse.json({ error: 'failed to upload file' }, { status: 500 })
    }
}
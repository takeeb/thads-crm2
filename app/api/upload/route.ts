
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { uploadFile } from '@/lib/s3'

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const entityType = formData.get('entityType') as string
    const entityId = formData.get('entityId') as string
    const description = formData.get('description') as string || ''

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!entityType || !entityId) {
      return NextResponse.json(
        { error: 'Entity type and ID are required' },
        { status: 400 }
      )
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 10MB' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Upload to S3
    const cloud_storage_path = await uploadFile(buffer, file.name)

    // Save file record to database
    const fileRecord = await prisma.fileUpload.create({
      data: {
        originalName: file.name,
        fileName: file.name,
        fileSize: BigInt(file.size),
        mimeType: file.type,
        cloudStoragePath: cloud_storage_path,
      },
    })

    // Link file to entity
    if (entityType === 'customer') {
      await prisma.customerFile.create({
        data: {
          customerId: entityId,
          fileId: fileRecord.id,
        },
      })
    } else if (entityType === 'product') {
      await prisma.productFile.create({
        data: {
          productId: entityId,
          fileId: fileRecord.id,
        },
      })
    }

    return NextResponse.json({
      success: true,
      file: {
        id: fileRecord.id,
        fileName: fileRecord.fileName,
        originalName: fileRecord.originalName,
        mimeType: fileRecord.mimeType,
        fileSize: fileRecord.fileSize.toString(),
        uploadedAt: fileRecord.uploadedAt,
      },
    }, { status: 201 })

  } catch (error: unknown) {
    console.error('Error uploading file:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

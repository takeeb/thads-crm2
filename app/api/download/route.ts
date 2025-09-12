
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { downloadFile } from '@/lib/s3'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fileId = searchParams.get('fileId')

    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      )
    }

    // Get file record from database
    const fileRecord = await prisma.fileUpload.findUnique({
      where: { id: fileId },
      include: {
        customerFiles: {
          include: {
            customer: {
              select: { id: true, firstName: true, lastName: true }
            }
          }
        },
        productFiles: {
          include: {
            product: {
              select: { id: true, name: true }
            }
          }
        }
      }
    })

    if (!fileRecord) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Generate signed URL for download
    const signedUrl = await downloadFile(fileRecord.cloudStoragePath)

    return NextResponse.json({
      downloadUrl: signedUrl,
      filename: fileRecord.originalName,
      mimeType: fileRecord.mimeType,
      fileSize: fileRecord.fileSize.toString(),
    })

  } catch (error: unknown) {
    console.error('Error generating download URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate download URL' },
      { status: 500 }
    )
  }
}

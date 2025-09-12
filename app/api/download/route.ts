
import { NextRequest, NextResponse } from 'next/server'
import { downloadFile } from '@/lib/s3'

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const key = searchParams.get('key')

    if (!key) {
      return NextResponse.json(
        { error: 'No file key provided' },
        { status: 400 }
      )
    }

    // Generate signed URL for download
    const downloadUrl = await downloadFile(key)

    return NextResponse.json(
      { 
        downloadUrl
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

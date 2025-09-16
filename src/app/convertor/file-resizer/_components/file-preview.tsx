'use client'

import { Button } from '@/components/ui/button'
import { toast } from 'sonner'  // ✅ Sonner toast import

interface FilePreviewProps {
  file: string | Blob | File
}

export default function FilePreview({ file }: FilePreviewProps) {
  const supportedFormats = ['image/jpeg', 'image/png', 'application/pdf', 'text/plain', 'application/zip']

  const downloadFile = () => {
    if (!file) {
      toast.error('No file to download.')
      return
    }

    const link = document.createElement('a')

    // ✅ Enhanced file validation
    if (file && typeof file === 'object' && 'size' in file && 'type' in file) {
      const fileType = (file as File).type

      if (!supportedFormats.includes(fileType)) {
        toast.error(`Unsupported file format: ${fileType}`)
        return
      }

      const fileURL = URL.createObjectURL(file as Blob)
      link.href = fileURL
    } else if (typeof file === 'string') {
      link.href = file
    } else {
      toast.error('Invalid or corrupted file.')
      return
    }

    link.download = 'resized-file'
    link.click()
    toast.success('File downloaded successfully!')
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="text-xl font-bold">Resized File Preview</h2>

      {file && typeof file === 'object' && 'size' in file && 'type' in file ? (
        <p className="text-gray-500">File ready for download.</p>
      ) : (
        <iframe src={file as string} className="w-full h-96 border" />
      )}

      <Button onClick={downloadFile}>Download File</Button>
    </div>
  )
}

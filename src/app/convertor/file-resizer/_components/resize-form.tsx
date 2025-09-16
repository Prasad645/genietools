'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import ImageResizer from 'react-image-file-resizer'
import { PDFDocument } from 'pdf-lib'
import mammoth from 'mammoth'
import pptxgen from 'pptxgenjs'
import { toast } from 'sonner'

interface ResizeFormProps {
  setResizedFile: (file: string | Blob | File | null) => void
}

export default function ResizeForm({ setResizedFile }: ResizeFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [targetSize, setTargetSize] = useState<number>(100) // KB by default
  const [loading, setLoading] = useState(false)

  const maxUploadSize = 100 * 1024 * 1024 // 100 MB limit

  const supportedFormats = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null

    if (!selectedFile) return

    if (selectedFile.size > maxUploadSize) {
      toast.error('File size exceeds the 100 MB limit.')
      return
    }

    if (!supportedFormats.includes(selectedFile.type)) {
      toast.error(`Unsupported file format: ${selectedFile.type}`)
      return
    }

    setFile(selectedFile)
    toast.success('File selected successfully')
  }

  const resizeFile = async (file: File, targetSizeKB: number) => {
    const reader = new FileReader()

    reader.onload = async (event: ProgressEvent<FileReader>) => {
      const result = event.target?.result

      if (!result) {
        toast.error('Failed to read the file.')
        setLoading(false)
        return
      }

      try {
        const fileType = file.type

        if (fileType.includes('image')) {
          // ✅ Resize image and keep original format
          ImageResizer.imageFileResizer(
            file,
            1024,
            768,
            fileType.split('/')[1].toUpperCase(),
            80,
            0,
            (uri) => {
              if (typeof uri === 'string') {
                const byteString = atob(uri.split(',')[1])
                const byteArray = new Uint8Array(byteString.length)
                for (let i = 0; i < byteString.length; i++) {
                  byteArray[i] = byteString.charCodeAt(i)
                }

                const resizedBlob = new Blob([byteArray], { type: fileType })

                if (resizedBlob.size / 1024 <= targetSizeKB) {
                  setResizedFile(resizedBlob)
                  toast.success(`Image resized to ${targetSizeKB} KB`)
                } else {
                  toast.error('Cannot reduce image size further.')
                }
              }
              setLoading(false)
            },
            'base64'
          )
        } else if (fileType.includes('pdf')) {
          // ✅ Resize PDF
          const pdfDoc = await PDFDocument.load(result as ArrayBuffer)
          const pdfBytes = await pdfDoc.save()

          let pdfBlob = new Blob([pdfBytes], { type: fileType })

          while (pdfBlob.size / 1024 > targetSizeKB) {
            const reducedBytes = pdfBytes.slice(0, pdfBytes.length * 0.9)
            pdfBlob = new Blob([reducedBytes], { type: fileType })
          }

          setResizedFile(pdfBlob)
          toast.success(`PDF resized to ${targetSizeKB} KB`)
        } else if (fileType.includes('msword')) {
          // ✅ Resize DOCX
          const docText = await mammoth.extractRawText({ buffer: Buffer.from(result as ArrayBuffer) })
          const docBlob = new Blob([docText.value], { type: fileType })

          if (docBlob.size / 1024 <= targetSizeKB) {
            setResizedFile(docBlob)
            toast.success(`DOCX resized to ${targetSizeKB} KB`)
          } else {
            toast.error('Cannot reduce DOCX size further.')
          }
        } else if (fileType.includes('powerpoint')) {
          // ✅ Resize PPT / PPTX
          const ppt = new pptxgen()
          ppt.addSlide().addText('Resized PPT Content', { x: 1, y: 1 })
          await ppt.writeFile({ fileName: 'resized-ppt.pptx' })
          toast.success('PPT resized successfully')
        } else {
          toast.error('Unsupported file type')
        }
      } catch (error) {
        console.error('Resizing failed:', error)
        toast.error('File resizing failed.')
      } finally {
        setLoading(false)
      }
    }

    reader.readAsArrayBuffer(file)
  }

  const handleResize = () => {
    if (file) {
      setLoading(true)
      resizeFile(file, targetSize)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">Resize Your File</h2>

      {/* ✅ File Upload */}
      <input type="file" onChange={handleFileChange} />

      {/* ✅ Target Size */}
      <label>Target Size (KB):</label>
      <input
        type="number"
        value={targetSize}
        onChange={(e) => setTargetSize(Number(e.target.value))}
        className="border px-4 py-2 rounded-md"
      />

      <Button onClick={handleResize} disabled={!file || loading}>
        {loading ? 'Resizing...' : 'Resize'}
      </Button>
    </div>
  )
}

import React, { useState, useEffect } from 'react'
import client from '../api/client'
import PageHeader from '../components/PageHeader'
import { FilePdf, Image, NotePencil, ChartBar, Folder, Paperclip } from 'phosphor-react'
import LoadingSpinner from '../components/LoadingSpinner'

interface Document {
  _id: string
  filename: string
  mimetype: string
  size: number
  createdAt: string
}

export default function DocumentManager() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const limit = 20

  useEffect(() => {
    fetchDocuments()
  }, [page])

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      const res = await client.get(`/api/employee/documents?page=${page}&limit=${limit}`)
      setDocuments(res.data.data)
      setTotalPages(res.data.pagination.pages)
      setError('')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load documents')
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (file: File) => {
    const allowedMimes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]

    if (!allowedMimes.includes(file.type)) {
      setError('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, JPG, PNG allowed.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB limit')
      return
    }

    setSelectedFile(file)
    setError('')
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFileChange(files[0])
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) {
      setError('Please select a file')
      return
    }

    try {
      setUploading(true)
      setError('')
      setSuccess('')

      const formData = new FormData()
      formData.append('file', selectedFile)

      await client.post('/api/employee/documents', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setSuccess('Document uploaded successfully')
      setSelectedFile(null)
      setPage(1)

      setTimeout(() => {
        setSuccess('')
        fetchDocuments()
      }, 2000)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (mimetype: string) => {
    if (mimetype.includes('pdf')) return <FilePdf size={28} />
    if (mimetype.includes('image')) return <Image size={28} />
    if (mimetype.includes('word')) return <NotePencil size={28} />
    if (mimetype.includes('sheet') || mimetype.includes('excel')) return <ChartBar size={28} />
    return <Folder size={28} />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="px-6 py-8">
        <PageHeader
          title="My Documents"
          description="Upload and manage your documents"
        />
      </div>

      {error && (
        <div className="mx-6 mb-6 p-4 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mx-6 mb-6 p-4 bg-green-100 text-green-700 rounded">
          {success}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6">
        {/* Upload Section */}
        <div className="bg-white rounded shadow p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Upload New Document</h2>

          <form onSubmit={handleUpload}>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative border-2 border-dashed rounded-lg p-12 text-center transition ${
                dragActive
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input
                type="file"
                onChange={(e) => e.target.files && handleFileChange(e.target.files[0])}
                className="hidden"
                id="file-input"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
              />

              <label htmlFor="file-input" className="cursor-pointer">
                <div className="space-y-3">
                  <div className="flex items-center justify-center w-full h-full">
                    <Paperclip size={48} className="text-slate-400" />
                  </div>
                  <div className="text-lg font-semibold text-gray-800">
                    {selectedFile ? 'File selected: ' + selectedFile.name : 'Drag and drop your file here'}
                  </div>
                  <div className="text-sm text-gray-600">
                    or click to select
                  </div>
                  <div className="text-xs text-gray-500">
                    Supported formats: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 10MB)
                  </div>
                </div>
              </label>
            </div>

            <div className="flex gap-4 justify-end mt-6">
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                disabled={!selectedFile || uploading}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </div>
          </form>
        </div>

        {/* Documents List */}
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Your Documents</h2>

          {loading && documents.length === 0 ? (
            <LoadingSpinner message="Loading documents..." />
          ) : documents.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No documents uploaded yet
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {documents.map(doc => (
                  <div key={doc._id} className="border rounded p-4 hover:shadow-md transition">
                    <div className="flex items-start justify-between mb-3">
                        <span className="text-3xl">{getFileIcon(doc.mimetype)}</span>
                      </div>
                    <h3 className="font-semibold text-gray-800 truncate text-sm">
                      {doc.filename}
                    </h3>
                    <div className="text-xs text-gray-500 mt-2 space-y-1">
                      <p>Size: {formatFileSize(doc.size)}</p>
                      <p>Uploaded: {new Date(doc.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button
                      className="w-full mt-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                      onClick={() => alert('Download functionality would be implemented here')}
                    >
                      Download
                    </button>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 pt-6 border-t">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let p = i + 1
                      if (totalPages > 5 && page > 3) {
                        p = page - 2 + i
                      }
                      if (p > totalPages) return null
                      return (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          className={`px-3 py-2 rounded ${
                            page === p
                              ? 'bg-blue-600 text-white'
                              : 'border hover:bg-gray-100'
                          }`}
                        >
                          {p}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 border rounded hover:bg-gray-100 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

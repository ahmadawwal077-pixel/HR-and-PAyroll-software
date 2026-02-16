import React from 'react'

export default function FileUpload({ onChange }: { onChange: (f: File) => void }){
  return (
    <div>
      <input type="file" onChange={e=>{ if (e.target.files && e.target.files[0]) onChange(e.target.files[0]) }} />
    </div>
  )
}

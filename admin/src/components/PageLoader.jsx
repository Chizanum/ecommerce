import React from 'react'
import { LoaderIcon } from 'lucide-react';

function PageLoader() {
  return (
    <div className="flex justify-center items-center h-screen">
      <LoaderIcon className="animate-spin h-10 w-10 text-blue-500" />
    </div>
  )
}

export default PageLoader

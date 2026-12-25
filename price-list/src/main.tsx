import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

// tanstack query
import { QueryClientProvider } from '@tanstack/react-query'
import queryClient from './config/queryClient.ts'

// Toast container
import { Flip, ToastContainer } from 'react-toastify'
import Loader from './components/ui/Loader.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={<Loader />}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
      <ToastContainer
        position="top-right"
        closeOnClick
        rtl
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="dark"
        transition={Flip}
      />
    </Suspense>
  </StrictMode>,
)

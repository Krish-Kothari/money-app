import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from '@/lib/store'
import { Sidebar } from '@/components/Sidebar'
import { MobileNav } from '@/components/MobileNav'
import { Dashboard } from '@/pages/Dashboard'
import { Income } from '@/pages/Income'
import { Expenses } from '@/pages/Expenses'
import { Decisions } from '@/pages/Decisions'

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-background">
          {/* Desktop sidebar */}
          <div className="hidden md:block">
            <Sidebar />
          </div>

          {/* Mobile nav */}
          <div className="block md:hidden">
            <MobileNav />
          </div>

          {/* Main content */}
          <main className="md:ml-[240px] min-h-screen">
            <div className="mx-auto max-w-5xl px-4 py-6 md:px-8 md:py-8 pb-24 md:pb-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/income" element={<Income />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/decisions" element={<Decisions />} />
              </Routes>
            </div>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App

import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import TodosPage from './pages/Todos'

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl p-6">
        <header className="flex items-center justify-between mb-6">
          <a href="/" className="text-xl font-semibold text-slate-800">Todo App</a>
        </header>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h1 className="text-2xl font-semibold mb-2">Not found</h1>
          <p className="text-slate-500">The page you requested does not exist.</p>
        </div>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  { path: '/', element: <TodosPage /> },
  { path: '/todos', element: <TodosPage /> },
  { path: '*', element: <NotFoundPage /> },
])

export default function App() {
  return <RouterProvider router={router} />
}

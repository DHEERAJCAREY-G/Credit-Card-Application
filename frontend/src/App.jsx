import { ApplicationProvider } from './context/ApplicationContext'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import AppRouter from './routes/AppRouter'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ApplicationProvider>
          <AppRouter />
        </ApplicationProvider>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App

import AppRouter from './router/AppRouter'

function App() {
  return (
    <AppRouter
      useHashRouter={import.meta.env.VITE_GITHUB_PAGES === 'true'}
      basename={import.meta.env.BASE_URL}
    />
  )
}

export default App

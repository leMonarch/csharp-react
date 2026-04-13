import { NavLink, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import ItemsPage from './pages/ItemsPage'
import CategoriesPage from './pages/CategoriesPage'

function App() {
  return (
    <div className="app-shell">
      <header className="header">
        <h1>Stack C# + React + MySQL</h1>
        <nav>
          <NavLink to="/">Accueil</NavLink>
          <NavLink to="/items">Items</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/items" element={<ItemsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

import { useEffect, useState } from 'react'

const API_CATEGORIES = '/api/categories'

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState('')
  const [searchName, setSearchName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function fetchCategories() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(API_CATEGORIES)
      if (!response.ok) throw new Error('Erreur categories')
      setCategories(await response.json())
    } catch {
      setError('Impossible de charger les categories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  async function createCategory(event) {
    event.preventDefault()
    if (!newName.trim()) return

    setError('')
    try {
      const response = await fetch(API_CATEGORIES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      })
      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Erreur creation categorie')
      }
      setNewName('')
      await fetchCategories()
    } catch (e) {
      setError(e.message)
    }
  }

  const filteredCategories = categories.filter((category) =>
    (category.name ?? '').toLowerCase().includes(searchName.trim().toLowerCase()),
  )

  return (
    <section>
      <h2>Categories</h2>
      {error ? <p className="error">{error}</p> : null}

      <form className="form" onSubmit={createCategory}>
        <input
          type="text"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="Nouvelle categorie"
        />
        <button type="submit">Ajouter</button>
      </form>

      <form className="form" onSubmit={(event) => event.preventDefault()}>
        <input
          type="search"
          value={searchName}
          onChange={(event) => setSearchName(event.target.value)}
          placeholder="Rechercher par nom (onChange)"
        />
        <button type="button">Rechercher</button>
      </form>

      {loading ? (
        <p>Chargement...</p>
      ) : filteredCategories.length === 0 ? (
        <p className="empty">Aucune categorie trouvee.</p>
      ) : (
        <ul className="list">
          {filteredCategories.map((category) => (
            <li key={category.id} className="item">
              <span>#{category.id}</span>
              <span>{category.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

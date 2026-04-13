import { useEffect, useState } from 'react'
import useDebouncedValue from '../hooks/useDebouncedValue'

const API_ITEMS = '/api/items'
const API_CATEGORIES = '/api/categories'

/** Noms en dur pour le champ « Assigné à » (liste déroulante). */
const ASSIGNE_OPTIONS = ['Alice Dupont', 'Bob Martin', 'Claire Bernard', 'David Leroy']

export default function ItemsPage() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState('1')
  const [dueDate, setDueDate] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [searchName, setSearchName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function fetchCategories() {
    try {
      const response = await fetch(API_CATEGORIES)
      if (!response.ok) throw new Error('Erreur categories')
      setCategories(await response.json())
    } catch {
      setCategories([])
    }
  }

  async function fetchItems() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(API_ITEMS)
      if (!response.ok) {
        throw new Error('Erreur API')
      }
      const data = await response.json()
      setItems(data)
    } catch (e) {
      setError('Impossible de joindre le backend sur http://localhost:5000')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
    fetchItems()
  }, [])

  async function createItem(event) {
    event.preventDefault()
    if (!name.trim()) {
      return
    }

    setError('')
    try {
      setIsSubmitting(true)
      const response = await fetch(API_ITEMS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          isDone: false,
          categoryId: categoryId ? Number(categoryId) : null,
          priority: Number(priority),
          dueDate: dueDate ? `${dueDate}T00:00:00.000Z` : null,
          assignedTo: assignedTo.trim() || null,
        }),
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Erreur creation')
      }

      setName('')
      setDescription('')
      setCategoryId('')
      setPriority('1')
      setDueDate('')
      setAssignedTo('')
      await fetchItems()
    } catch (e) {
      setError(e.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function startEdit(item) {
    setEditingId(item.id)
    setEditForm({
      id: item.id,
      name: item.name ?? '',
      description: item.description ?? '',
      isDone: item.isDone ?? false,
      categoryId: item.categoryId ?? '',
      priority: item.priority ?? 1,
      dueDate: item.dueDate ? String(item.dueDate).slice(0, 10) : '',
      assignedTo: item.assignedTo ?? '',
    })
  }

  async function saveEdit(event) {
    event.preventDefault()
    setError('')
    try {
      const response = await fetch(`${API_ITEMS}/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingId,
          name: editForm.name,
          description: editForm.description || null,
          isDone: Boolean(editForm.isDone),
          categoryId: editForm.categoryId === '' ? null : Number(editForm.categoryId),
          priority: Number(editForm.priority),
          dueDate: editForm.dueDate ? `${editForm.dueDate}T00:00:00.000Z` : null,
          assignedTo: editForm.assignedTo === '' ? null : editForm.assignedTo,
        }),
      })
      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Erreur mise a jour')
      }
      setEditingId(null)
      setEditForm({})
      await fetchItems()
    } catch (e) {
      setError(e.message)
    }
  }

  async function deleteItem(id) {
    setError('')
    try {
      const response = await fetch(`${API_ITEMS}/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Erreur suppression')
      await fetchItems()
    } catch (e) {
      setError(e.message)
    }
  }

  const debouncedSearchName = useDebouncedValue(searchName, 300)

  const filteredItems = items.filter((item) =>
    (item.name ?? '').toLowerCase().includes(debouncedSearchName.trim().toLowerCase()),
  )

  return (
    <section>
      <h2>Items</h2>
      {error && <p className="error">{error}</p>}

      <form className="form" onSubmit={createItem}>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nom de l'item"
        />
        <input
          type="text"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Description (optionnel)"
        />
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
          <option value="">Sans categorie</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="0">Priorite basse</option>
          <option value="1">Priorite normale</option>
          <option value="2">Priorite haute</option>
        </select>
        <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        <select value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)}>
          <option value="">Assigné à (optionnel)</option>
          {ASSIGNE_OPTIONS.map((nom) => (
            <option key={nom} value={nom}>
              {nom}
            </option>
          ))}
        </select>
        <button type="submit" disabled={loading || isSubmitting}>
          {isSubmitting ? 'Envoi...' : 'Ajouter'}
        </button>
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
      ) : items.length === 0 ? (
        <p className="empty">Aucun item. Créez-en un ci-dessus.</p>
      ) : filteredItems.length === 0 ? (
        <p className="empty">Aucun résultat pour cette recherche.</p>
      ) : (
        <ul className="list">
          {filteredItems.map((item) => (
            <li key={item.id} className="item">
              {editingId === item.id ? (
                <form className="form form-inline" onSubmit={saveEdit}>
                  <input
                    type="text"
                    value={editForm.name ?? ''}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="Nom"
                  />
                  <input
                    type="text"
                    value={editForm.description ?? ''}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Description"
                  />
                  <select
                    value={String(editForm.categoryId ?? '')}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, categoryId: event.target.value }))
                    }
                  >
                    <option value="">Sans categorie</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={String(editForm.priority ?? 1)}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, priority: event.target.value }))
                    }
                  >
                    <option value="0">Basse</option>
                    <option value="1">Normale</option>
                    <option value="2">Haute</option>
                  </select>
                  <input
                    type="date"
                    value={editForm.dueDate ?? ''}
                    onChange={(event) => setEditForm((prev) => ({ ...prev, dueDate: event.target.value }))}
                  />
                  <select
                    value={editForm.assignedTo ?? ''}
                    onChange={(event) =>
                      setEditForm((prev) => ({ ...prev, assignedTo: event.target.value }))
                    }
                  >
                    <option value="">Non assigné</option>
                    {ASSIGNE_OPTIONS.map((nom) => (
                      <option key={nom} value={nom}>
                        {nom}
                      </option>
                    ))}
                  </select>
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={Boolean(editForm.isDone)}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, isDone: event.target.checked }))
                      }
                    />
                    Termine
                  </label>
                  <button type="submit">Enregistrer</button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    Annuler
                  </button>
                </form>
              ) : (
                <>
                  <span>
                    #{item.id} - {item.name}
                  </span>
                  <span>{item.category?.name || 'Sans categorie'}</span>
                  <span>Assigné : {item.assignedTo || '—'}</span>
                  <span>Priorite {item.priority}</span>
                  {item.isDone ? <span className="badge">Termine</span> : null}
                  <div className="actions">
                    <button type="button" onClick={() => startEdit(item)}>
                      Modifier
                    </button>
                    <button type="button" className="danger" onClick={() => deleteItem(item.id)}>
                      Supprimer
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

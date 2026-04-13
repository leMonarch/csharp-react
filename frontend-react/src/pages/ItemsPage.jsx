import { useEffect, useState } from 'react'
import useDebouncedValue from '../hooks/useDebouncedValue'

const API_ITEMS = '/api/items'
const API_CATEGORIES = '/api/categories'

/** Noms en dur pour le champ « Assigné à » (liste déroulante). */
const ASSIGNE_OPTIONS = ['Alice Dupont', 'Bob Martin', 'Claire Bernard', 'David Leroy']

const PRIORITY_LABELS = { 0: 'Basse', 1: 'Normale', 2: 'Haute' }

/** L’API renvoie en camelCase ; on accepte aussi PascalCase si jamais la config JSON change. */
function getItemAssignedTo(item) {
  if (!item) return ''
  return item.assignedTo ?? item.AssignedTo ?? ''
}

function AssigneeSelect({ id, value, onChange }) {
  const v = value ?? ''
  const horsListe = v !== '' && !ASSIGNE_OPTIONS.includes(v)
  return (
    <select id={id} value={v} onChange={onChange}>
      <option value="">Non assigné</option>
      {horsListe ? (
        <option value={v}>{v} (hors liste)</option>
      ) : null}
      {ASSIGNE_OPTIONS.map((nom) => (
        <option key={nom} value={nom}>
          {nom}
        </option>
      ))}
    </select>
  )
}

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
      assignedTo: getItemAssignedTo(item),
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
    <section className="items-page">
      <h2>Items</h2>
      {error && <p className="error">{error}</p>}

      <div className="panel">
        <h3 className="panel-heading">Ajouter un item</h3>
        <form className="form-add" onSubmit={createItem}>
          <div className="form-field">
            <label htmlFor="item-name">Nom</label>
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nom de l'item"
              autoComplete="off"
            />
          </div>
          <div className="form-field">
            <label htmlFor="item-desc">Description</label>
            <input
              id="item-desc"
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optionnel"
            />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="item-category">Catégorie</label>
              <select
                id="item-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
              >
                <option value="">Sans catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="item-priority">Priorité</label>
              <select
                id="item-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <option value="0">Basse</option>
                <option value="1">Normale</option>
                <option value="2">Haute</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label htmlFor="item-due">Échéance</label>
              <input
                id="item-due"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="item-assigned">Assigné à</label>
              <AssigneeSelect
                id="item-assigned"
                value={assignedTo}
                onChange={(event) => setAssignedTo(event.target.value)}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" disabled={loading || isSubmitting}>
              {isSubmitting ? 'Envoi...' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>

      <div className="panel panel--search">
        <label htmlFor="search-items" className="field-label">
          Rechercher par nom d&apos;item
        </label>
        <input
          id="search-items"
          type="search"
          value={searchName}
          onChange={(event) => setSearchName(event.target.value)}
          placeholder="Tapez pour filtrer la liste (instantané)"
          autoComplete="off"
        />
      </div>

      {loading ? (
        <p>Chargement...</p>
      ) : items.length === 0 ? (
        <p className="empty">Aucun item. Créez-en un ci-dessus.</p>
      ) : filteredItems.length === 0 ? (
        <p className="empty">Aucun résultat pour cette recherche.</p>
      ) : (
        <ul className="list list--items">
          {filteredItems.map((item) => (
            <li
              key={item.id}
              className={`item${editingId === item.id ? ' item--editing' : ''}`}
            >
              {editingId === item.id ? (
                <form className="form-add form-edit" onSubmit={saveEdit}>
                  <div className="form-field">
                    <label htmlFor={`edit-name-${item.id}`}>Nom</label>
                    <input
                      id={`edit-name-${item.id}`}
                      type="text"
                      value={editForm.name ?? ''}
                      onChange={(event) => setEditForm((prev) => ({ ...prev, name: event.target.value }))}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor={`edit-desc-${item.id}`}>Description</label>
                    <input
                      id={`edit-desc-${item.id}`}
                      type="text"
                      value={editForm.description ?? ''}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, description: event.target.value }))
                      }
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-field">
                      <label htmlFor={`edit-cat-${item.id}`}>Catégorie</label>
                      <select
                        id={`edit-cat-${item.id}`}
                        value={String(editForm.categoryId ?? '')}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, categoryId: event.target.value }))
                        }
                      >
                        <option value="">Sans catégorie</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-prio-${item.id}`}>Priorité</label>
                      <select
                        id={`edit-prio-${item.id}`}
                        value={String(editForm.priority ?? 1)}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, priority: event.target.value }))
                        }
                      >
                        <option value="0">Basse</option>
                        <option value="1">Normale</option>
                        <option value="2">Haute</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-field">
                      <label htmlFor={`edit-due-${item.id}`}>Échéance</label>
                      <input
                        id={`edit-due-${item.id}`}
                        type="date"
                        value={editForm.dueDate ?? ''}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, dueDate: event.target.value }))
                        }
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor={`edit-assign-${item.id}`}>Assigné à</label>
                      <AssigneeSelect
                        id={`edit-assign-${item.id}`}
                        value={editForm.assignedTo ?? ''}
                        onChange={(event) =>
                          setEditForm((prev) => ({ ...prev, assignedTo: event.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <label className="form-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(editForm.isDone)}
                      onChange={(event) =>
                        setEditForm((prev) => ({ ...prev, isDone: event.target.checked }))
                      }
                    />
                    Terminé
                  </label>
                  <div className="form-actions form-actions--split">
                    <button type="submit">Enregistrer</button>
                    <button type="button" className="btn-secondary" onClick={() => setEditingId(null)}>
                      Annuler
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="item-body">
                    <div className="item-head">
                      <span className="item-title">
                        #{item.id} · {item.name}
                      </span>
                      {item.isDone ? <span className="badge">Terminé</span> : null}
                    </div>
                    <div className="item-meta">
                      <span className="item-meta-chip">{item.category?.name || 'Sans catégorie'}</span>
                      <span className="item-meta-chip">
                        Assigné à : {getItemAssignedTo(item) || '—'}
                      </span>
                      <span className="item-meta-chip">
                        Priorité {PRIORITY_LABELS[item.priority] ?? item.priority}
                      </span>
                    </div>
                  </div>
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

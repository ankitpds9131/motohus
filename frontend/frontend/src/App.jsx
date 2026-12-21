import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'https://motohus-334.onrender.com'
).replace(/\/+$/, '')

const EMPTY_BIKE = {
  bikeName: '',
  brand: '',
  price: '',
  model: '',
  color: '',
  bikeImage: '',
}

async function requestApi(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  if (!response.ok) {
    const body = await response.text()
    let message = `Request failed (${response.status}).`
    try {
      const error = JSON.parse(body)
      message = error.detail || error.message || error.error || message
    } catch {
      if (body) message = body
    }
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}

function getBikes() {
  return requestApi('/api/bikes')
}

function getBike(id) {
  return requestApi(`/api/bikes/${id}`)
}

function saveBike(bike, id) {
  return requestApi(id ? `/api/bikes/${id}` : '/api/bikes', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...bike, price: Number(bike.price) }),
  })
}

function deleteBike(id) {
  return requestApi(`/api/bikes/${id}`, { method: 'DELETE' })
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

function BikeArtwork() {
  return (
    <div className="bike-artwork" aria-hidden="true">
      <span className="artwork-glow" />
      <svg viewBox="0 0 420 220" fill="none">
        <circle cx="102" cy="158" r="43" />
        <circle cx="102" cy="158" r="25" />
        <circle cx="321" cy="158" r="43" />
        <circle cx="321" cy="158" r="25" />
        <path d="m102 158 55-66 41 66h-96l48-44h83l42 44h46m-123-66h47l27 22m-115-22 18-16h43m-14 16 22 22m-77-22-12-28m125 50 21-32h36" />
      </svg>
      <span className="artwork-label">RIDE YOUR WAY</span>
    </div>
  )
}

function BikeCard({ bike, index, onEdit, onDelete, deleting }) {
  const [failedImage, setFailedImage] = useState('')

  return (
    <article className="bike-card" style={{ '--card-index': index }}>
      <div className="bike-visual">
        {bike.bikeImage && failedImage !== bike.bikeImage ? (
          <img
            className="bike-image"
            src={bike.bikeImage}
            alt={`${bike.brand} ${bike.bikeName}`}
            onError={() => setFailedImage(bike.bikeImage)}
          />
        ) : (
          <BikeArtwork />
        )}
        <span className="bike-id">BIKE NO. {String(bike.id).padStart(3, '0')}</span>
      </div>
      <div className="bike-info">
        <div className="bike-heading">
          <div>
            <p className="bike-brand">{bike.brand}</p>
            <h3>{bike.bikeName}</h3>
          </div>
          <span className="bike-price">{formatPrice(bike.price)}</span>
        </div>
        <div className="bike-specs">
          <span><i className="spec-mark model-mark" />{bike.model}</span>
          <span><i className="spec-mark color-mark" />{bike.color}</span>
        </div>
        <div className="bike-actions">
          <button className="bike-action" type="button" onClick={() => onEdit(bike.id)}>
            Edit <span aria-hidden="true">↗</span>
          </button>
          <button
            className="bike-action bike-delete-action"
            type="button"
            onClick={() => onDelete(bike.id)}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  )
}

function App() {
  const [bikes, setBikes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [formBike, setFormBike] = useState(EMPTY_BIKE)
  const [editingBikeId, setEditingBikeId] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deletingBikeId, setDeletingBikeId] = useState(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('status')

  async function loadBikes() {
    try {
      setBikes(await getBikes())
      setLoadError('')
    } catch (error) {
      setLoadError(error.message || 'Backend se connect nahi ho pa raha.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    getBikes()
      .then((data) => {
        if (active) setBikes(data)
      })
      .catch((error) => {
        if (active) setLoadError(error.message || 'Backend se connect nahi ho pa raha.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredBikes = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return bikes
    return bikes.filter((bike) =>
      [bike.bikeName, bike.brand, bike.model, bike.color]
        .some((value) => value?.toLowerCase().includes(query)),
    )
  }, [bikes, search])

  function updateField(event) {
    const { name, value } = event.target
    setFormBike((current) => ({ ...current, [name]: value }))
  }

  function openAddModal() {
    setEditingBikeId(null)
    setFormBike(EMPTY_BIKE)
    setFormError('')
    setModalOpen(true)
  }

  async function openEditModal(id) {
    setEditingBikeId(id)
    setFormBike(EMPTY_BIKE)
    setFormError('')
    setModalOpen(true)
    setFormLoading(true)
    try {
      const bike = await getBike(id)
      setFormBike({
        bikeName: bike.bikeName || '',
        brand: bike.brand || '',
        price: String(bike.price ?? ''),
        model: bike.model || '',
        color: bike.color || '',
        bikeImage: bike.bikeImage || '',
      })
    } catch (error) {
      setFormError(error.message || 'Bike details load nahi ho payin.')
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Is bike ko collection se delete karna hai?')) return
    setDeletingBikeId(id)
    setNotice('')
    try {
      await deleteBike(id)
      setBikes((current) => current.filter((bike) => bike.id !== id))
      setNotice('Bike collection se delete ho gayi.')
      setNoticeType('status')
    } catch (error) {
      setNotice(error.message || 'Bike delete nahi ho payi.')
      setNoticeType('error')
    } finally {
      setDeletingBikeId(null)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    setNotice('')
    try {
      const savedBike = await saveBike(formBike, editingBikeId)
      setBikes((current) => editingBikeId
        ? current.map((bike) => bike.id === savedBike.id ? savedBike : bike)
        : [...current, savedBike])
      setFormBike(EMPTY_BIKE)
      setModalOpen(false)
      setEditingBikeId(null)
      setNotice(editingBikeId
        ? `${savedBike.bikeName} update ho gayi.`
        : `${savedBike.bikeName} inventory mein add ho gayi.`)
      setNoticeType('status')
    } catch (error) {
      setFormError(error.message || 'Bike save nahi ho payi. Backend check karein.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="wordmark" href="#" aria-label="Motohaus home">
          <span className="wordmark-symbol">M</span>
          <span>MOTO<span>HAUS</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#collection">Collection</a>
          <a href="#about">Our story</a>
        </nav>
        <button className="top-cta" type="button" onClick={openAddModal}>
          <span>+</span> Add a bike
        </button>
      </header>

      <section className="hero-section" id="about">
        <div className="hero-copy">
          <p className="eyebrow"><span /> THE OPEN ROAD IS CALLING</p>
          <h1>Find your<br />kind of <em>freedom.</em></h1>
          <p className="hero-description">
            A handpicked collection of machines made for the long way around.
            Find the ride that feels like yours.
          </p>
          <a className="hero-link" href="#collection">Explore the collection <span>↓</span></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-sun" />
          <div className="hero-ring hero-ring-one" />
          <div className="hero-ring hero-ring-two" />
          <div className="hero-bike">
            <BikeArtwork />
          </div>
          <p className="hero-vertical">BUILT FOR THE JOURNEY</p>
          <span className="hero-number">01<span> / 03</span></span>
        </div>
        <div className="hero-bottom">
          <span>CURATED MACHINES. TIMELESS STORIES.</span>
          <span>SCROLL TO DISCOVER <b>↓</b></span>
        </div>
      </section>

      <section className="collection-section" id="collection">
        <div className="collection-heading">
          <div>
            <p className="eyebrow"><span /> THE LINEUP</p>
            <h2>Made to <em>move you.</em></h2>
          </div>
          <div className="collection-tools">
            <label className="search-box">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search bikes..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search bikes"
              />
              <kbd>/</kbd>
            </label>
            <button className="add-bike-button" type="button" onClick={openAddModal}>
              <span>+</span> Add bike
            </button>
          </div>
        </div>

        <div className="inventory-meta">
          <span>{loading ? 'LOADING INVENTORY' : `${filteredBikes.length} MACHINES IN THE COLLECTION`}</span>
          <span>01 — {String(filteredBikes.length).padStart(2, '0')}</span>
        </div>

        {loadError && (
          <div className="state-panel error-panel" role="alert">
            <p>{loadError}</p>
            <button type="button" onClick={() => {
              setLoading(true)
              setLoadError('')
              loadBikes()
            }}>Try again</button>
          </div>
        )}

        {loading && (
          <div className="bike-grid" aria-label="Loading bikes">
            {[1, 2].map((item) => <div className="bike-skeleton" key={item} />)}
          </div>
        )}

        {!loading && !loadError && filteredBikes.length > 0 && (
          <div className="bike-grid">
            {filteredBikes.map((bike, index) => (
              <BikeCard
                key={bike.id}
                bike={bike}
                index={index}
                onEdit={openEditModal}
                onDelete={handleDelete}
                deleting={deletingBikeId === bike.id}
              />
            ))}
          </div>
        )}

        {!loading && !loadError && filteredBikes.length === 0 && (
          <div className="state-panel empty-panel">
            <span className="empty-icon">↗</span>
            <h3>{search ? 'No bikes match that search.' : 'Your next ride starts here.'}</h3>
            <p>{search ? 'Try another name, brand, model or color.' : 'Add a bike to start building your collection.'}</p>
            {!search && <button type="button" onClick={openAddModal}>Add your first bike <span>+</span></button>}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <a className="wordmark footer-mark" href="#">
          <span className="wordmark-symbol">M</span>
          <span>MOTO<span>HAUS</span></span>
        </a>
        <p>For the roads that stay with you.</p>
        <span>© 2025 MOTOHAUS</span>
      </footer>

      {notice && (
        <div className={`toast${noticeType === 'error' ? ' toast-error' : ''}`} role={noticeType}>
          {notice}
          <button type="button" onClick={() => setNotice('')} aria-label="Dismiss">×</button>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving && !formLoading) setModalOpen(false)
        }}>
          <section className="bike-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div>
                <p className="eyebrow"><span /> GROW THE COLLECTION</p>
                <h2 id="modal-title">{editingBikeId ? 'Edit your' : 'Add a'} <em>machine.</em></h2>
              </div>
              <button className="modal-close" type="button" onClick={() => {
                setModalOpen(false)
                setEditingBikeId(null)
              }} disabled={saving || formLoading} aria-label="Close dialog">×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <label>Bike name<input name="bikeName" value={formBike.bikeName} onChange={updateField} placeholder="e.g. Classic 350" required /></label>
                <label>Brand<input name="brand" value={formBike.brand} onChange={updateField} placeholder="e.g. Royal Enfield" required /></label>
                <label>Price (₹)<input name="price" type="number" min="1" step="0.01" value={formBike.price} onChange={updateField} placeholder="195000" required /></label>
                <label>Model / year<input name="model" value={formBike.model} onChange={updateField} placeholder="e.g. 2025" required /></label>
                <label>Color<input name="color" value={formBike.color} onChange={updateField} placeholder="e.g. Matte black" required /></label>
                <label className="full-field">Image URL <span className="optional-label">OPTIONAL</span><input name="bikeImage" type="url" value={formBike.bikeImage} onChange={updateField} placeholder="https://..." /></label>
              </div>
              {formLoading && <p className="form-error" role="status">Loading bike details...</p>}
              {formError && <p className="form-error" role="alert">{formError}</p>}
              <div className="form-footer">
                <p>Saved directly to your bike inventory.</p>
                <button className="submit-bike" type="submit" disabled={saving || formLoading}>
                  {saving ? 'Saving...' : editingBikeId ? 'Save changes' : 'Add to collection'} <span>↗</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

export default App

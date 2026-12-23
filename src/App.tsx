
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa6'
import { supabase } from './supabase'
import './App.css'

type SiteSettings = {
  name: string
  church: string
  slogan: string
  logoImage: string
  heroTitle: string
  heroDescription: string
  heroImage: string
  liveImage: string
  liveTitle: string
  liveDescription: string
  donateText: string
  donateUrl: string
  verse: string
  verseReference: string
  facebook: string
  instagram: string
  whatsapp: string
  youtube: string
}

type NavigationItem = {
  id: string
  parent_id: string | null
  label: string
  url: string
  sort_order: number
  is_visible: boolean
  open_in_new_tab: boolean
}

type ContentSection = {
  id?: string
  section_key: string
  title: string
  subtitle: string
  content: string
  image_url: string
  button_text: string
  button_url: string
  is_visible: boolean
  sort_order: number
  settings: Record<string, unknown>
}

type ImageField = 'heroImage' | 'liveImage' | 'logoImage'

const defaults: SiteSettings = {
  name: 'OLINTE',
  church: 'Iglesia de Dios E.C.',
  slogan: 'Somos comunidad, Somos familia',
  logoImage:
    'https://yhicbxntpfxndmntfjci.supabase.co/storage/v1/object/public/imagenes-olinte/LOGO.png',
  heroTitle: 'Bienvenidos a',
  heroDescription: 'Un lugar para adorar, crecer y servir a Dios en familia.',
  heroImage:
    'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=2000&q=85',
  liveImage:
    'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=900&q=85',
  liveTitle: 'En Vivo Ahora',
  liveDescription: '¡Únete a nuestra transmisión!',
  donateText: 'Ofrenda',
  donateUrl: '#donaciones',
  verse:
    'Porque yo sé los planes que tengo para ustedes, dice el Señor, planes de bienestar y no de mal, para darles un futuro y una esperanza.',
  verseReference: 'Jeremías 29:11',
  facebook: '#redes',
  instagram: '#redes',
  whatsapp: '#redes',
  youtube: '#redes',
}

const defaultNavigation: NavigationItem[] = [
  { id: 'inicio', parent_id: null, label: 'Inicio', url: '#inicio', sort_order: 1, is_visible: true, open_in_new_tab: false },
  { id: 'nosotros', parent_id: null, label: 'Nosotros', url: '#nosotros', sort_order: 2, is_visible: true, open_in_new_tab: false },
  { id: 'ubicacion', parent_id: null, label: 'Nuestra Ubicación', url: '#nuestra-ubicacion', sort_order: 3, is_visible: true, open_in_new_tab: false },
  { id: 'ministerios', parent_id: null, label: 'Ministerios', url: '#ministerios', sort_order: 4, is_visible: true, open_in_new_tab: false },
  { id: 'eventos', parent_id: null, label: 'Eventos', url: '#eventos', sort_order: 5, is_visible: true, open_in_new_tab: false },
  { id: 'predicaciones', parent_id: null, label: 'Predicaciones', url: '#predicaciones', sort_order: 6, is_visible: true, open_in_new_tab: false },
  { id: 'contacto', parent_id: null, label: 'Contacto', url: '#contacto', sort_order: 7, is_visible: true, open_in_new_tab: false },
]

const sections = [
  { icon: '♟', title: 'Quiénes Somos', description: 'Conoce nuestra iglesia, nuestra visión y misión.', link: 'Conocer más', href: '#nosotros' },
  { icon: '✝', title: 'Ministerios', description: 'Sirviendo juntos en cada área de la iglesia.', link: 'Ver ministerios', href: '#ministerios' },
  { icon: '▦', title: 'Eventos', description: 'Entérate de nuestras actividades y reuniones.', link: 'Ver calendario', href: '#eventos' },
  { icon: '▤', title: 'Predicaciones', description: 'Escucha y comparte la Palabra de Dios.', link: 'Ver mensajes', href: '#predicaciones' },
  { icon: '✉', title: 'Contacto', description: 'Estamos para servirte. Escríbenos.', link: 'Escríbenos', href: '#contacto' },
]

const emptyContent: ContentSection = {
  section_key: '',
  title: '',
  subtitle: '',
  content: '',
  image_url: '',
  button_text: '',
  button_url: '',
  is_visible: true,
  sort_order: 1,
  settings: {},
}

function slugFromUrl(url: string) {
  if (url.startsWith('#')) return url.slice(1).trim()
  return url.replace(/^\/+|\/+$/g, '').split('/').pop() || ''
}

function routeFor(item: NavigationItem, navigation: NavigationItem[]) {
  if (/^(https?:\/\/|mailto:|tel:)/i.test(item.url)) return item.url

  const slug = slugFromUrl(item.url)
  if (!slug || slug === 'inicio') return '/'

  if (item.parent_id) {
    const parent = navigation.find(nav => nav.id === item.parent_id)
    if (parent) {
      const parentSlug = slugFromUrl(parent.url)
      return `/${parentSlug}/${slug}`
    }
  }

  return `/${slug}`
}

function routeForPath(path: string) {
  return path.replace(/\/+$/, '') || '/'
}

function sectionKeyFor(item: NavigationItem) {
  return slugFromUrl(item.url)
}

function SocialLinks({ settings }: { settings: SiteSettings }) {
  return (
    <>
      <a href={settings.facebook} aria-label="Facebook" className="social-icon"><FaFacebookF /></a>
      <a href={settings.instagram} aria-label="Instagram" className="social-icon"><FaInstagram /></a>
      <a href={settings.whatsapp} aria-label="WhatsApp" className="social-icon"><FaWhatsapp /></a>
      <a href={settings.youtube} aria-label="YouTube" className="social-icon"><FaYoutube /></a>
    </>
  )
}

const adminStyles = `
.admin-page{min-height:100vh;background:#f3f5f9;color:#172b4d;font-family:Montserrat,sans-serif}
.admin-header{background:#102b53;color:white;padding:20px 5%;display:flex;align-items:center;justify-content:space-between;gap:15px}
.admin-layout{display:grid;grid-template-columns:240px 1fr;max-width:1450px;margin:auto;min-height:calc(100vh - 75px)}
.admin-sidebar{background:white;padding:25px 16px;border-right:1px solid #e2e6ee}
.admin-sidebar h3{font-size:12px;color:#7b8799;margin:0 0 15px}
.admin-sidebar p{font-size:13px;font-weight:700;padding:12px;border-radius:7px;background:#edf1f7}
.admin-content{padding:35px;max-width:950px;width:100%}
.admin-card{background:white;border:1px solid #e4e8ef;border-radius:13px;padding:25px;margin:20px 0}
.admin-card h2{font-size:18px;margin-bottom:8px;color:#102b53}
.admin-card p{font-size:13px;color:#68758a;margin-bottom:18px;line-height:1.6}
.admin-field{display:flex;flex-direction:column;gap:7px;margin:15px 0}
.admin-field label{font-size:12px;font-weight:700}
.admin-field input,.admin-field textarea,.admin-field select{width:100%;border:1px solid #d8deea;border-radius:7px;padding:12px;font:14px Montserrat,sans-serif;color:#172b4d;background:white}
.admin-field input[type=file]{font-size:12px}
.admin-field textarea{min-height:85px;resize:vertical}
.admin-button{border:0;border-radius:7px;background:#102b53;color:white;padding:12px 20px;font-weight:700;font-family:inherit;cursor:pointer}
.admin-button.red{background:#c51e30}
.admin-button.secondary{background:#e9edf4;color:#102b53}
.admin-button:disabled{opacity:.6;cursor:not-allowed}
.admin-message{padding:12px;border-radius:7px;background:#edf7ef;color:#216c36;font-size:13px;margin:15px 0}
.admin-error{padding:12px;border-radius:7px;background:#fff0f0;color:#a51e2d;font-size:13px;margin:15px 0}
.admin-login{max-width:430px;margin:70px auto;padding:30px;background:white;border-radius:14px;border:1px solid #e2e6ee}
.admin-login h1{font-size:24px;color:#102b53;margin-bottom:8px}
.admin-login p{font-size:13px;color:#68758a;margin-bottom:20px;line-height:1.6}
.admin-actions{display:flex;gap:10px;flex-wrap:wrap}
.admin-image-preview{width:100%;max-width:550px;aspect-ratio:16/9;object-fit:cover;border-radius:9px;border:1px solid #e2e6ee;background:#edf1f7;display:block;margin:12px 0}
.admin-image-help{font-size:12px;color:#68758a;line-height:1.6;margin:8px 0}
.nav-admin-item{border:1px solid #e2e6ee;border-radius:9px;padding:15px;margin:12px 0;background:#fafbfc}
.nav-admin-item strong{font-size:14px}
.nav-admin-item small{display:block;color:#68758a;margin-top:5px;overflow-wrap:anywhere}
.nav-admin-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.nav-admin-check{display:flex;align-items:center;gap:8px;font-size:12px;margin:12px 0}
.nav-admin-check input{width:auto}
.public-page-content{max-width:1100px;margin:55px auto;padding:0 25px 60px;color:#102b53}
.public-page-content h1{font-size:clamp(28px,4vw,42px);margin-bottom:12px}
.public-page-content .page-subtitle{font-size:17px;color:#68758a;margin-bottom:25px}
.public-page-content .page-body{font-size:16px;line-height:1.9;white-space:pre-wrap}
.public-page-content img{max-width:100%;max-height:480px;object-fit:cover;border-radius:12px;margin:25px 0}
.public-page-button{display:inline-block;margin-top:22px;padding:13px 22px;background:#c51e30;color:white;text-decoration:none;border-radius:7px;font-weight:700}
.private-access{font-size:12px;color:#8b95a5;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
.private-access:hover{color:#c51e30}
@media(max-width:700px){.admin-layout{grid-template-columns:1fr}.admin-sidebar{display:none}.admin-content{padding:18px}.admin-card{padding:18px}.admin-header{padding:17px}.admin-login{margin:35px 15px}}
`

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
}) {
  return (
    <div className="admin-field">
      <label>{label}</label>
      {multiline ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} />
      ) : (
        <input value={value} onChange={e => onChange(e.target.value)} />
      )}
    </div>
  )
}

function AdminPanel() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<ImageField | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [settings, setSettings] = useState<SiteSettings>(defaults)

  const [navigation, setNavigation] = useState<NavigationItem[]>([])
  const [navigationLoading, setNavigationLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [navLabel, setNavLabel] = useState('')
  const [navUrl, setNavUrl] = useState('')
  const [navParent, setNavParent] = useState('')
  const [navOrder, setNavOrder] = useState('1')
  const [navVisible, setNavVisible] = useState(true)
  const [navNewTab, setNavNewTab] = useState(false)

  const [contentItems, setContentItems] = useState<ContentSection[]>([])
  const [selectedContentId, setSelectedContentId] = useState('')
  const [contentForm, setContentForm] = useState<ContentSection>(emptyContent)

  useEffect(() => {
    let active = true

    async function checkSession() {
      const { data } = await supabase.auth.getSession()

      if (data.session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.session.user.id)
          .maybeSingle()

        if (active && profile?.role === 'admin') {
          setLoggedIn(true)
          await loadSettings()
          await loadNavigation()
          await loadContentItems()
        } else if (active) {
          await supabase.auth.signOut()
          setError('Esta cuenta no tiene permisos de administrador.')
        }
      }

      if (active) setLoading(false)
    }

    checkSession()
    return () => { active = false }
  }, [])

  async function loadSettings() {
    const { data, error } = await supabase
      .from('site_settings')
      .select('settings')
      .eq('setting_key', 'main')
      .maybeSingle()

    if (error) {
      setError('No se pudieron cargar las configuraciones: ' + error.message)
      return
    }

    if (data?.settings) {
      setSettings({ ...defaults, ...(data.settings as Partial<SiteSettings>) })
    }
  }

  async function loadNavigation() {
    setNavigationLoading(true)
    const { data, error } = await supabase
      .from('navigation_items')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      setError('No se pudo cargar el menú: ' + error.message)
    } else {
      setNavigation((data || []) as NavigationItem[])
    }
    setNavigationLoading(false)
  }

  async function loadContentItems() {
    const { data, error } = await supabase
      .from('content_sections')
      .select('*')
      .order('sort_order', { ascending: true })

    if (error) {
      setError('No se pudieron cargar las páginas: ' + error.message)
      return
    }

    setContentItems((data || []) as ContentSection[])
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email, password })

    if (loginError || !data.user) {
      setError('No se pudo iniciar sesión. Revisa tu correo y contraseña.')
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle()

    if (profileError || profile?.role !== 'admin') {
      await supabase.auth.signOut()
      setError('Tu cuenta no tiene permisos de administrador.')
      setLoading(false)
      return
    }

    setLoggedIn(true)
    await loadSettings()
    await loadNavigation()
    await loadContentItems()
    setLoading(false)
  }

  async function saveSettings() {
    setSaving(true)
    setMessage('')
    setError('')

    const { error } = await supabase
      .from('site_settings')
      .upsert({ setting_key: 'main', settings }, { onConflict: 'setting_key' })

    if (error) setError('No se pudieron guardar los cambios: ' + error.message)
    else setMessage('¡Cambios guardados correctamente!')
    setSaving(false)
  }

  async function uploadImage(field: ImageField, file?: File) {
    if (!file) return

    setMessage('')
    setError('')

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Selecciona una imagen JPG, PNG o WebP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen supera los 5 MB. Reduce su tamaño e inténtalo nuevamente.')
      return
    }

    setUploading(field)

    try {
      const safeName = file.name.normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9.-]/g, '-')

      const filePath = `${field}/${Date.now()}-${safeName}`

      const { error: uploadError } = await supabase.storage
        .from('imagenes-olinte')
        .upload(filePath, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: false,
        })

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('imagenes-olinte').getPublicUrl(filePath)

      setSettings(previous => ({ ...previous, [field]: data.publicUrl }))
      setMessage('Imagen subida correctamente. Presiona "Guardar todos los cambios" para publicarla.')
    } catch (uploadError) {
      const detail = uploadError instanceof Error ? uploadError.message : 'Error desconocido'
      setError('No se pudo subir la imagen: ' + detail)
    } finally {
      setUploading(null)
    }
  }

  function updateField(field: keyof SiteSettings, value: string) {
    setSettings(previous => ({ ...previous, [field]: value }))
  }

  function resetNavForm() {
    setEditingId(null)
    setNavLabel('')
    setNavUrl('')
    setNavParent('')
    setNavOrder(String(navigation.length + 1))
    setNavVisible(true)
    setNavNewTab(false)
  }

  function editNavigation(item: NavigationItem) {
    setEditingId(item.id)
    setNavLabel(item.label)
    setNavUrl(item.url)
    setNavParent(item.parent_id || '')
    setNavOrder(String(item.sort_order))
    setNavVisible(item.is_visible)
    setNavNewTab(item.open_in_new_tab)
    setMessage('')
    setError('')
    document.getElementById('navigation-editor')?.scrollIntoView({ behavior: 'smooth' })
  }

  async function saveNavigationItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')

    const item = {
      label: navLabel.trim(),
      url: navUrl.trim(),
      parent_id: navParent || null,
      sort_order: Number(navOrder) || 1,
      is_visible: navVisible,
      open_in_new_tab: navNewTab,
    }

    if (!item.label || !item.url) {
      setError('Escribe el nombre y el enlace de la opción del menú.')
      return
    }

    if (item.parent_id === editingId) {
      setError('Una opción no puede ser su propio menú principal.')
      return
    }

    setSaving(true)

    const result = editingId
      ? await supabase.from('navigation_items').update(item).eq('id', editingId)
      : await supabase.from('navigation_items').insert(item)

    if (result.error) {
      setError('No se pudo guardar la opción: ' + result.error.message)
    } else {
      setMessage(editingId ? 'Opción actualizada correctamente.' : 'Opción agregada correctamente.')
      resetNavForm()
      await loadNavigation()
    }

    setSaving(false)
  }

  async function deleteNavigationItem(id: string) {
    const hasChildren = navigation.some(item => item.parent_id === id)

    if (hasChildren) {
      setError('Primero mueve o elimina los submenús de esta opción.')
      return
    }

    if (!window.confirm('¿Seguro que deseas eliminar esta opción del menú?')) return

    setMessage('')
    setError('')
    const { error } = await supabase.from('navigation_items').delete().eq('id', id)

    if (error) {
      setError('No se pudo eliminar: ' + error.message)
    } else {
      setMessage('Opción eliminada correctamente.')
      if (editingId === id) resetNavForm()
      await loadNavigation()
    }
  }

  async function toggleNavigationVisibility(item: NavigationItem) {
    const { error } = await supabase
      .from('navigation_items')
      .update({ is_visible: !item.is_visible })
      .eq('id', item.id)

    if (error) setError('No se pudo cambiar la visibilidad: ' + error.message)
    else await loadNavigation()
  }

  function chooseContent(item: NavigationItem) {
    const key = sectionKeyFor(item)
    const existing = contentItems.find(content => content.section_key === key)

    setSelectedContentId(item.id)
    setContentForm(existing ? { ...existing } : {
      ...emptyContent,
      section_key: key,
      title: item.label,
      sort_order: item.sort_order,
    })

    document.getElementById('content-editor')?.scrollIntoView({ behavior: 'smooth' })
  }

  function updateContent(field: keyof ContentSection, value: string | boolean | number) {
    setContentForm(previous => ({ ...previous, [field]: value }))
  }

  async function saveContent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')

    const selectedItem = navigation.find(item => item.id === selectedContentId)
    if (!selectedItem) {
      setError('Selecciona primero una página del menú.')
      return
    }

    const key = sectionKeyFor(selectedItem)
    if (!key) {
      setError('La opción seleccionada necesita un enlace válido.')
      return
    }

    const payload = {
      section_key: key,
      title: contentForm.title.trim() || selectedItem.label,
      subtitle: contentForm.subtitle,
      content: contentForm.content,
      image_url: contentForm.image_url,
      button_text: contentForm.button_text,
      button_url: contentForm.button_url,
      is_visible: contentForm.is_visible,
      sort_order: Number(contentForm.sort_order) || 1,
      settings: contentForm.settings || {},
    }

    setSaving(true)

    const { data: existing, error: findError } = await supabase
      .from('content_sections')
      .select('id')
      .eq('section_key', key)
      .maybeSingle()

    if (findError) {
      setError('No se pudo comprobar la página: ' + findError.message)
      setSaving(false)
      return
    }

    const result = existing?.id
      ? await supabase.from('content_sections').update(payload).eq('id', existing.id)
      : await supabase.from('content_sections').insert(payload)

    if (result.error) {
      setError('No se pudo guardar el contenido: ' + result.error.message)
    } else {
      setMessage('Contenido de la página guardado correctamente.')
      await loadContentItems()
    }

    setSaving(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    setLoggedIn(false)
    setPassword('')
  }

  if (loading) {
    return <div className="admin-page" style={{ padding: 50 }}>Cargando panel de OLINTE...</div>
  }

  if (!loggedIn) {
    return (
      <div className="admin-page">
        <style>{adminStyles}</style>
        <header className="admin-header">
          <strong style={{ fontSize: 23 }}>OLINTE</strong>
          <span style={{ fontSize: 12 }}>Administración privada</span>
        </header>

        <form className="admin-login" onSubmit={handleLogin}>
          <h1>Bienvenido</h1>
          <p>Ingresa con tu cuenta autorizada para administrar el sitio web de la iglesia.</p>

          <div className="admin-field">
            <label>Correo electrónico</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" />
          </div>

          <div className="admin-field">
            <label>Contraseña</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>

          {error && <div className="admin-error">{error}</div>}
          <button className="admin-button red" type="submit" disabled={loading}>Iniciar sesión</button>
        </form>
      </div>
    )
  }

  const parentOptions = navigation.filter(item => !item.parent_id && item.id !== editingId)

  return (
    <div className="admin-page">
      <style>{adminStyles}</style>

      <header className="admin-header">
        <div>
          <strong style={{ fontSize: 23 }}>OLINTE</strong>
          <div style={{ fontSize: 12, opacity: 0.8 }}>Panel de administración</div>
        </div>
        <button className="admin-button secondary" onClick={logout}>Cerrar sesión</button>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <h3>ADMINISTRACIÓN</h3>
          <p>Configuración general</p>
          <p>Menú de navegación</p>
          <p>Contenido de páginas</p>
        </aside>

        <main className="admin-content">
          <h1 style={{ fontSize: 25 }}>Administrar página web</h1>
          <p style={{ fontSize: 13, color: '#68758a', marginTop: 8 }}>
            Administra el menú, las páginas y el contenido de OLINTE.
          </p>

          {message && <div className="admin-message">{message}</div>}
          {error && <div className="admin-error">{error}</div>}

          <section className="admin-card">
            <h2>Menú de navegación</h2>
            <p>
              Agrega opciones principales y submenús. Las nuevas opciones podrán
              tener su propia página de contenido.
            </p>

            {navigationLoading ? (
              <p>Cargando opciones del menú...</p>
            ) : navigation.length === 0 ? (
              <p>No hay opciones guardadas en la tabla de navegación.</p>
            ) : (
              navigation.map(item => (
                <div className="nav-admin-item" key={item.id}>
                  <strong>
                    {item.parent_id ? '↳ ' : ''}
                    {item.label}
                    {!item.is_visible && ' (Oculto)'}
                  </strong>
                  <small>{item.url}</small>
                  <small>Orden: {item.sort_order} · {item.open_in_new_tab ? 'Abre en nueva pestaña' : 'Misma pestaña'}</small>
                  <div className="nav-admin-actions">
                    <button className="admin-button secondary" onClick={() => editNavigation(item)}>Editar</button>
                    <button className="admin-button secondary" onClick={() => toggleNavigationVisibility(item)}>
                      {item.is_visible ? 'Ocultar' : 'Mostrar'}
                    </button>
                    <button className="admin-button secondary" onClick={() => chooseContent(item)}>Editar página</button>
                    <button className="admin-button red" onClick={() => deleteNavigationItem(item.id)}>Eliminar</button>
                  </div>
                </div>
              ))
            )}

            <div id="navigation-editor" style={{ borderTop: '1px solid #e2e6ee', marginTop: 25, paddingTop: 20 }}>
              <h2>{editingId ? 'Editar opción del menú' : 'Agregar opción al menú'}</h2>

              <form onSubmit={saveNavigationItem}>
                <Field label="Nombre que aparecerá en el menú" value={navLabel} onChange={setNavLabel} />
                <Field label="Enlace o dirección (ejemplo: #nuestra-ubicacion)" value={navUrl} onChange={setNavUrl} />

                <div className="admin-field">
                  <label>Tipo de opción</label>
                  <select value={navParent} onChange={e => setNavParent(e.target.value)}>
                    <option value="">Opción principal</option>
                    {parentOptions.map(parent => (
                      <option key={parent.id} value={parent.id}>Submenú de {parent.label}</option>
                    ))}
                  </select>
                </div>

                <Field label="Orden de aparición (número)" value={navOrder} onChange={setNavOrder} />

                <label className="nav-admin-check">
                  <input type="checkbox" checked={navVisible} onChange={e => setNavVisible(e.target.checked)} />
                  Mostrar esta opción en la página
                </label>

                <label className="nav-admin-check">
                  <input type="checkbox" checked={navNewTab} onChange={e => setNavNewTab(e.target.checked)} />
                  Abrir enlace en una pestaña nueva
                </label>

                <div className="admin-actions">
                  <button className="admin-button red" type="submit" disabled={saving}>
                    {saving ? 'Guardando...' : editingId ? 'Actualizar opción' : 'Agregar al menú'}
                  </button>
                  {editingId && (
                    <button className="admin-button secondary" type="button" onClick={resetNavForm}>Cancelar edición</button>
                  )}
                </div>
              </form>
            </div>
          </section>

          <section className="admin-card">
            <h2>Contenido de las páginas</h2>
            <p>
              Selecciona una opción del menú para crear o modificar su página.
              El contenido se guarda en Supabase y no requiere modificar código.
            </p>

            <div className="admin-field">
              <label>Seleccionar página</label>
              <select value={selectedContentId} onChange={e => {
                const item = navigation.find(nav => nav.id === e.target.value)
                if (item) chooseContent(item)
                else setSelectedContentId('')
              }}>
                <option value="">Selecciona una opción del menú</option>
                {navigation.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.parent_id ? '— ' : ''}{item.label}
                  </option>
                ))}
              </select>
            </div>

            {selectedContentId && (
              <form id="content-editor" onSubmit={saveContent}>
                <Field label="Título de la página" value={contentForm.title} onChange={v => updateContent('title', v)} />
                <Field label="Subtítulo" value={contentForm.subtitle} onChange={v => updateContent('subtitle', v)} />
                <Field label="Contenido de la página" value={contentForm.content} onChange={v => updateContent('content', v)} multiline />
                <Field label="Dirección de imagen (URL)" value={contentForm.image_url} onChange={v => updateContent('image_url', v)} />
                <Field label="Texto del botón (opcional)" value={contentForm.button_text} onChange={v => updateContent('button_text', v)} />
                <Field label="Enlace del botón (opcional)" value={contentForm.button_url} onChange={v => updateContent('button_url', v)} />
                <Field label="Orden de aparición" value={String(contentForm.sort_order)} onChange={v => updateContent('sort_order', Number(v) || 1)} />

                <label className="nav-admin-check">
                  <input type="checkbox" checked={contentForm.is_visible} onChange={e => updateContent('is_visible', e.target.checked)} />
                  Publicar el contenido de esta página
                </label>

                <p className="admin-image-help">
                  Identificador interno de esta página: {contentForm.section_key}
                </p>

                <button className="admin-button red" type="submit" disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar contenido de la página'}
                </button>
              </form>
            )}
          </section>

          <section className="admin-card">
            <h2>Identidad de la iglesia</h2>
            <p>Configura el nombre y los textos que identifican a nuestra iglesia.</p>
            <Field label="Nombre corto" value={settings.name} onChange={v => updateField('name', v)} />
            <Field label="Nombre de la iglesia" value={settings.church} onChange={v => updateField('church', v)} />
            <Field label="Lema" value={settings.slogan} onChange={v => updateField('slogan', v)} />
          </section>

          <section className="admin-card">
            <h2>Logo oficial de OLINTE</h2>
            <p>Este logo aparecerá en el encabezado de la web.</p>
            <div className="admin-field">
              <label>Vista previa del logo</label>
              <img src={settings.logoImage} alt="Logo de OLINTE" style={{ width: 200, height: 150, objectFit: 'contain', background: '#f3f5f9', padding: 12, borderRadius: 9, border: '1px solid #e2e6ee' }} />
              <p className="admin-image-help">Selecciona tu logo en formato PNG, JPG o WebP. Máximo 5 MB.</p>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => uploadImage('logoImage', e.target.files?.[0])} disabled={uploading !== null} />
              {uploading === 'logoImage' && <p className="admin-image-help">Subiendo logo...</p>}
            </div>
            <Field label="Dirección del logo (opcional)" value={settings.logoImage} onChange={v => updateField('logoImage', v)} />
          </section>

          <section className="admin-card">
            <h2>Portada principal</h2>
            <p>Modifica los textos y la fotografía de bienvenida.</p>
            <Field label="Título de bienvenida" value={settings.heroTitle} onChange={v => updateField('heroTitle', v)} />
            <Field label="Descripción" value={settings.heroDescription} onChange={v => updateField('heroDescription', v)} multiline />

            <div className="admin-field">
              <label>Fotografía de portada</label>
              <p className="admin-image-help">Recomendado: 1920 × 1080 píxeles. Máximo 5 MB.</p>
              <img className="admin-image-preview" src={settings.heroImage} alt="Vista previa de portada" />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => uploadImage('heroImage', e.target.files?.[0])} disabled={uploading !== null} />
              {uploading === 'heroImage' && <p className="admin-image-help">Subiendo imagen de portada...</p>}
            </div>
            <Field label="Dirección de la imagen de portada (opcional)" value={settings.heroImage} onChange={v => updateField('heroImage', v)} />

            <div className="admin-field">
              <label>Fotografía de transmisión</label>
              <p className="admin-image-help">Recomendado: 1280 × 720 píxeles. Máximo 5 MB.</p>
              <img className="admin-image-preview" src={settings.liveImage} alt="Vista previa de transmisión" />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => uploadImage('liveImage', e.target.files?.[0])} disabled={uploading !== null} />
              {uploading === 'liveImage' && <p className="admin-image-help">Subiendo imagen de transmisión...</p>}
            </div>
            <Field label="Dirección de la imagen de transmisión (opcional)" value={settings.liveImage} onChange={v => updateField('liveImage', v)} />
            <Field label="Título de transmisión" value={settings.liveTitle} onChange={v => updateField('liveTitle', v)} />
            <Field label="Texto de transmisión" value={settings.liveDescription} onChange={v => updateField('liveDescription', v)} />
          </section>

          <section className="admin-card">
            <h2>Botón de ofrendas</h2>
            <p>Configura el texto y el enlace al que dirige.</p>
            <Field label="Texto del botón" value={settings.donateText} onChange={v => updateField('donateText', v)} />
            <Field label="Enlace del botón" value={settings.donateUrl} onChange={v => updateField('donateUrl', v)} />
          </section>

          <section className="admin-card">
            <h2>Versículo bíblico</h2>
            <Field label="Texto del versículo" value={settings.verse} onChange={v => updateField('verse', v)} multiline />
            <Field label="Referencia bíblica" value={settings.verseReference} onChange={v => updateField('verseReference', v)} />
          </section>

          <section className="admin-card">
            <h2>Redes sociales</h2>
            <p>Configura los enlaces de las cuatro redes sociales.</p>
            <Field label="Facebook" value={settings.facebook} onChange={v => updateField('facebook', v)} />
            <Field label="Instagram" value={settings.instagram} onChange={v => updateField('instagram', v)} />
            <Field label="WhatsApp" value={settings.whatsapp} onChange={v => updateField('whatsapp', v)} />
            <Field label="YouTube" value={settings.youtube} onChange={v => updateField('youtube', v)} />
          </section>

          <div className="admin-actions">
            <button className="admin-button red" onClick={saveSettings} disabled={saving || uploading !== null}>
              {saving ? 'Guardando...' : 'Guardar todos los cambios'}
            </button>
            <button className="admin-button secondary" onClick={loadSettings} disabled={saving || uploading !== null}>
              Recargar datos
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}

function PublicSite() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [settings, setSettings] = useState<SiteSettings>(defaults)
  const [navigation, setNavigation] = useState<NavigationItem[]>([])
  const [pageContent, setPageContent] = useState<ContentSection | null>(null)
  const [pageLoading, setPageLoading] = useState(false)
  const [currentPath, setCurrentPath] = useState(routeForPath(window.location.pathname))

  const navigationRef = useRef<HTMLElement>(null)

  useEffect(() => {
    async function loadPublicData() {
      const { data: settingsData, error: settingsError } = await supabase
        .from('site_settings')
        .select('settings')
        .eq('setting_key', 'main')
        .maybeSingle()

      if (!settingsError && settingsData?.settings) {
        setSettings({ ...defaults, ...(settingsData.settings as Partial<SiteSettings>) })
      }

      const { data: navData, error: navError } = await supabase
        .from('navigation_items')
        .select('*')
        .eq('is_visible', true)
        .order('sort_order', { ascending: true })

      if (!navError && navData && navData.length > 0) {
        setNavigation(navData as NavigationItem[])
      }
    }

    loadPublicData()
  }, [])

  const activeNavigation = navigation.length > 0 ? navigation : defaultNavigation

  // En Vivo no aparece en el menú, pero se conserva su tarjeta en Inicio.
  const publicNavigation = activeNavigation.filter(
    item => slugFromUrl(item.url) !== 'en-vivo'
  )

  // Nuestra Ubicación se conserva como página, pero no aparece en el encabezado.
  const topLevelItems = publicNavigation.filter(
    item =>
      !item.parent_id &&
      slugFromUrl(item.url) !== 'nuestra-ubicacion'
  )

  const locationItem = publicNavigation.find(
    item => slugFromUrl(item.url) === 'nuestra-ubicacion'
  )

  const locationHref = locationItem
    ? routeFor(locationItem, publicNavigation)
    : '/nuestra-ubicacion'

  // Cierra los desplegables al hacer clic fuera de los títulos del menú.
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target

      if (
        target instanceof Element &&
        target.closest('.public-nav-dropdown summary')
      ) {
        return
      }

      setOpenDropdown(null)
    }

    document.addEventListener('click', handleOutsideClick)

    return () => {
      document.removeEventListener('click', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    function updatePath() {
      setCurrentPath(routeForPath(window.location.pathname))
    }

    window.addEventListener('popstate', updatePath)
    return () => window.removeEventListener('popstate', updatePath)
  }, [])

  useEffect(() => {
    async function loadPage() {
      if (currentPath === '/') {
        setPageContent(null)
        return
      }

      const currentItem = publicNavigation.find(
        item => routeFor(item, publicNavigation) === currentPath
      )

      if (!currentItem) {
        setPageContent(null)
        return
      }

      const key = sectionKeyFor(currentItem)

      if (!key) {
        setPageContent(null)
        return
      }

      setPageLoading(true)

      const { data, error } = await supabase
        .from('content_sections')
        .select('*')
        .eq('section_key', key)
        .eq('is_visible', true)
        .maybeSingle()

      if (!error && data) {
        setPageContent(data as ContentSection)
      } else {
        setPageContent(null)
      }

      setPageLoading(false)
    }

    loadPage()
  }, [currentPath, navigation])

  function closeNavigation() {
    setMenuOpen(false)
    setOpenDropdown(null)
  }

  function navigateTo(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) return

    if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) return

    event.preventDefault()
    window.history.pushState({}, '', href)
    setCurrentPath(routeForPath(window.location.pathname))
    closeNavigation()
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function renderNavLink(item: NavigationItem) {
    const children = publicNavigation.filter(child => child.parent_id === item.id)
    const href = routeFor(item, publicNavigation)

    if (children.length > 0) {
      return (
        <details
          className="public-nav-dropdown"
          key={item.id}
          open={openDropdown === item.id}
        >
          <summary
            onClick={event => {
              event.preventDefault()
              setOpenDropdown(current => current === item.id ? null : item.id)
            }}
          >
            {item.label} {' '}⌄
          </summary>

          <div className="public-nav-submenu">
            {children.map(child => {
              const childHref = routeFor(child, publicNavigation)

              return (
                <a
                  key={child.id}
                  href={childHref}
                  target={child.open_in_new_tab ? '_blank' : undefined}
                  rel={child.open_in_new_tab ? 'noreferrer' : undefined}
                  onClick={event => {
                    if (!child.open_in_new_tab) navigateTo(event, childHref)
                    closeNavigation()
                  }}
                >
                  {child.label}
                </a>
              )
            })}
          </div>
        </details>
      )
    }

    return (
      <a
        key={item.id}
        href={href}
        target={item.open_in_new_tab ? '_blank' : undefined}
        rel={item.open_in_new_tab ? 'noreferrer' : undefined}
        onClick={event => {
          if (!item.open_in_new_tab) navigateTo(event, href)
          closeNavigation()
        }}
      >
        {item.label}
      </a>
    )
  }

  const isHome = currentPath === '/'

  return (
    <div className="website">
      <style>{`
        .public-nav-dropdown {
          position: relative;
          display: inline-block;
        }

        .public-nav-dropdown summary {
          cursor: pointer;
          list-style: none;
        }

        .public-nav-dropdown summary::-webkit-details-marker {
          display: none;
        }

        .public-nav-submenu {
          position: absolute;
          top: 100%;
          left: 0;
          min-width: 190px;
          background: white;
          box-shadow: 0 8px 25px rgba(0,0,0,.15);
          border-radius: 8px;
          padding: 8px;
          z-index: 100;
          display: flex;
          flex-direction: column;
        }

        .public-nav-submenu a {
          padding: 10px 12px;
          white-space: nowrap;
        }

        .public-nav-submenu a:hover {
          background: #f1f3f7;
        }

        .public-nav-dropdown[open] .public-nav-submenu {
          display: flex;
        }

        /* FRANJA COMPACTA: VERSÍCULO Y UBICACIÓN */

        .home-feature-row {
          width: min(1200px, calc(100% - 48px));
          margin: 12px auto 16px;
          display: grid;
          grid-template-columns: minmax(0, 4fr) minmax(170px, 1fr);
          align-items: stretch;
          gap: 10px;
        }

        /* VERSÍCULO */

        .home-feature-row .verse-banner {
          width: 100%;
          max-width: none;
          min-width: 0;
          min-height: 0;
          height: auto;
          margin: 0;
          padding: 7px 12px;
          box-sizing: border-box;
          display: grid;
          grid-template-columns: 42px 2px minmax(0, 1fr);
          grid-template-rows: 1fr auto;
          align-items: center;
          column-gap: 10px;
          row-gap: 2px;
          border-radius: 9px;
        }

        .home-feature-row .bible-image {
          grid-column: 1;
          grid-row: 1 / 3;
          width: 42px;
          height: 42px;
          overflow: hidden;
          border-radius: 6px;
        }

        .home-feature-row .bible-image img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
        }

        .home-feature-row .verse-divider {
          grid-column: 2;
          grid-row: 1 / 3;
          height: 36px;
          width: 2px;
          margin: 0;
        }

        .home-feature-row .verse-banner blockquote {
          grid-column: 3;
          grid-row: 1;
          margin: 0;
          font-size: clamp(11px, 1vw, 13px);
          line-height: 1.35;
          min-width: 0;
        }

        .home-feature-row .verse-reference {
          grid-column: 3;
          grid-row: 2;
          display: block;
          width: fit-content;
          font-size: 9px;
          padding: 4px 9px;
          margin: 0;
        }

        /* NUESTRA UBICACIÓN */

        .location-card {
          min-width: 0;
          min-height: 56px;
          height: 100%;
          padding: 6px 9px;
          box-sizing: border-box;
          border-radius: 9px;
          background: #102b53;
          color: white;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          text-align: left;
          gap: 7px;
          text-decoration: none;
          transition: background .2s ease, box-shadow .2s ease;
        }

        .location-card:hover {
          background: #183b6c;
          box-shadow: 0 5px 14px rgba(16,43,83,.16);
        }

        .location-card svg {
          width: 27px;
          height: 27px;
          flex: 0 0 27px;
        }

        .location-card .location-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 2px;
        }

        .location-card strong {
          display: block;
          font-size: 11px;
          line-height: 1.2;
          font-weight: 800;
        }

        .location-card small {
          display: block;
          color: rgba(255,255,255,.78);
          font-size: 8px;
          line-height: 1.3;
        }

        .location-card .location-action {
          display: block;
          margin-top: 2px;
          color: white;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        /* TABLETAS */

        @media(max-width:900px) {
          .public-nav-dropdown {
            display: block;
            width: 100%;
          }

          .public-nav-submenu {
            position: static;
            box-shadow: none;
            padding-left: 15px;
          }

          .home-feature-row {
            width: min(calc(100% - 36px), 700px);
            grid-template-columns: minmax(0, 3fr) minmax(150px, 1fr);
            gap: 8px;
          }

          .home-feature-row .verse-banner {
            padding: 7px 9px;
            grid-template-columns: 38px 2px minmax(0, 1fr);
            column-gap: 8px;
          }

          .home-feature-row .bible-image {
            width: 38px;
            height: 38px;
          }

          .home-feature-row .verse-divider {
            height: 33px;
          }

          .home-feature-row .verse-banner blockquote {
            font-size: 11px;
          }

          .location-card {
            min-height: 52px;
            padding: 5px 7px;
            gap: 5px;
          }

          .location-card svg {
            width: 23px;
            height: 23px;
            flex-basis: 23px;
          }

          .location-card strong {
            font-size: 10px;
          }

          .location-card small {
            font-size: 8px;
          }

          .location-card .location-action {
            font-size: 8px;
          }
        }

        /* CELULARES */

        @media(max-width:600px) {
          .home-feature-row {
            width: calc(100% - 30px);
            max-width: 440px;
            margin: 10px auto 14px;
            display: flex;
            flex-direction: column;
            gap: 7px;
          }

          .home-feature-row .verse-banner {
            width: 100%;
            min-height: 0;
            padding: 9px 10px;
            grid-template-columns: 48px 2px minmax(0, 1fr);
            column-gap: 8px;
            row-gap: 3px;
            border-radius: 8px;
          }

          .home-feature-row .bible-image {
            width: 48px;
            height: 48px;
          }

          .home-feature-row .verse-divider {
            height: 42px;
          }

          .home-feature-row .verse-banner blockquote {
            font-size: 10px;
            line-height: 1.35;
          }

          .home-feature-row .verse-reference {
            font-size: 9px;
            padding: 3px 8px;
          }

          .location-card {
            width: 100%;
            min-height: 48px;
            height: auto;
            padding: 6px 10px;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            text-align: left;
            gap: 9px;
            border-radius: 8px;
          }

          .location-card svg {
            width: 26px;
            height: 26px;
            flex: 0 0 26px;
          }

          .location-card .location-info {
            flex: 1;
            min-width: 0;
            flex-direction: column;
            gap: 2px;
          }

          .location-card strong {
            font-size: 11px;
          }

          .location-card small {
            font-size: 8px;
          }

          .location-card .location-action {
            margin: 0 0 0 auto;
            font-size: 9px;
          }
        }

        /* CELULARES PEQUEÑOS */

        @media(max-width:360px) {
          .home-feature-row {
            width: calc(100% - 22px);
          }

          .home-feature-row .verse-banner {
            padding: 8px;
            grid-template-columns: 43px 2px minmax(0, 1fr);
            column-gap: 7px;
          }

          .home-feature-row .bible-image {
            width: 43px;
            height: 43px;
          }

          .home-feature-row .verse-banner blockquote {
            font-size: 9px;
          }

          .location-card {
            gap: 7px;
            padding: 6px 8px;
          }

          .location-card strong {
            font-size: 10px;
          }

          .location-card .location-action {
            font-size: 8px;
          }
        }
      `}</style>

      <header className="header">
        <div className="header-inner">
          <a
            href="/"
            className="brand"
            onClick={event => navigateTo(event, '/')}
          >
            <img src={settings.logoImage} alt={`Logo ${settings.name}`} style={{ width: 58, height: 58, objectFit: 'contain', flexShrink: 0 }} />
            <span className="brand-name">
              <strong>{settings.name}</strong>
              <small>{settings.church}</small>
            </span>
            <span className="brand-divider" />
            <span className="brand-slogan">
              Somos comunidad<br />
              Somos familia
            </span>
          </a>

          <button
            className="menu-toggle"
            onClick={() => {
              setMenuOpen(current => !current)
              if (menuOpen) setOpenDropdown(null)
            }}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
          >
            {menuOpen ? '✕' : '☰'}
          </button>

          <nav
            ref={navigationRef}
            className={`main-nav ${menuOpen ? 'nav-open' : ''}`}
          >
            {topLevelItems.map(renderNavLink)}
          </nav>

          <div className="header-actions">
            <SocialLinks settings={settings} />
            <a href={settings.donateUrl} className="donate-button">{settings.donateText}</a>
          </div>
        </div>
      </header>

      {isHome ? (
        <main>
          <section
            className="hero"
            id="inicio"
            style={{ backgroundImage: `linear-gradient(90deg, rgba(5, 20, 48, .88), rgba(5, 20, 48, .45)), url("${settings.heroImage}")` }}
          >
            <div className="hero-inner">
              <div className="hero-copy">
                <p className="hero-welcome">{settings.heroTitle}</p>
                <h1>{settings.name}</h1>
                <h2>{settings.church}</h2>
                <div className="hero-line" />
                <p className="hero-description">{settings.heroDescription}</p>
                <div className="hero-buttons">
                  <a href="#en-vivo" className="button-red">▶ Ver Transmisión en Vivo →</a>
                  <a href="/eventos" className="button-outline" onClick={event => navigateTo(event, '/eventos')}>▦ Próximos Eventos →</a>
                </div>
              </div>

              <aside className="live-card" id="en-vivo">
                <div className="live-card-title"><span>◉</span> {settings.liveTitle}</div>
                <div className="live-thumbnail">
                  <img src={settings.liveImage} alt="Transmisión de la iglesia" />
                  <a href={settings.youtube} className="play-button" aria-label="Ver transmisión">▶</a>
                </div>
                <div className="live-card-footer">
                  <span className="youtube-label">▶ YouTube</span>
                  <span className="on-air"><i /> EN VIVO</span>
                </div>
                <p>{settings.liveDescription}</p>
              </aside>
            </div>
          </section>

          <section className="quick-links" aria-label="Secciones de la iglesia">
            {sections.map(section => (
              <a
                className="quick-card"
                href={section.href}
                key={section.title}
                onClick={event => navigateTo(event, `/${slugFromUrl(section.href)}`)}
              >
                <span className="quick-icon">{section.icon}</span>
                <h3>{section.title}</h3>
                <p>{section.description}</p>
                <strong>{section.link} <span>→</span></strong>
              </a>
            ))}
          </section>

          {/* Cita bíblica y ubicación compacta */}
          <section className="home-feature-row">
            <div className="verse-banner">
              <div className="bible-image">
                <img
                  src="https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=600&q=85"
                  alt="Biblia abierta"
                />
              </div>

              <div className="verse-divider" />

              <blockquote>“{settings.verse}”</blockquote>

              <span className="verse-reference">
                {settings.verseReference}
              </span>
            </div>

            <a
              className="location-card"
              href={locationHref}
              onClick={event => navigateTo(event, locationHref)}
              aria-label="Conoce nuestra ubicación"
            >
              <svg
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M32 57S12 38.5 12 24.5C12 13.45 20.95 4.5 32 4.5S52 13.45 52 24.5C52 38.5 32 57 32 57Z"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx="32"
                  cy="24"
                  r="7"
                  stroke="currentColor"
                  strokeWidth="4"
                />
              </svg>

              <span className="location-info">
                <strong>Nuestra Ubicación</strong>
                <small>Encuéntranos y visítanos</small>
              </span>

              <span className="location-action">
                Cómo llegar →
              </span>
            </a>
          </section>

          <section className="welcome-extra" id="nosotros">
            <p>BIENVENIDOS A NUESTRA FAMILIA</p>
            <h2>Hay un lugar para ti en {settings.name}</h2>
            <span>Te esperamos para adorar, aprender y crecer juntos en la fe.</span>
          </section>
        </main>
      ) : (
        <main className="public-page-content">
          {pageLoading ? (
            <p>Cargando contenido...</p>
          ) : pageContent ? (
            pageContent.is_visible ? (
              <>
                <h1>{pageContent.title}</h1>
                {pageContent.subtitle && <p className="page-subtitle">{pageContent.subtitle}</p>}
                {pageContent.image_url && <img src={pageContent.image_url} alt={pageContent.title} />}
                {pageContent.content && <div className="page-body">{pageContent.content}</div>}
                {pageContent.button_text && pageContent.button_url && (
                  <a className="public-page-button" href={pageContent.button_url}>
                    {pageContent.button_text}
                  </a>
                )}
              </>
            ) : (
              <p>Esta página no está publicada actualmente.</p>
            )
          ) : (
            <>
              <h1>{publicNavigation.find(item => routeFor(item, publicNavigation) === currentPath)?.label || 'Página'}</h1>
              <p className="page-subtitle">Estamos preparando el contenido de esta página.</p>
            </>
          )}
        </main>
      )}

      <footer className="footer" id="contacto">
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {settings.name} – {settings.church} |
            Todos los derechos reservados.
          </span>

          <span>
            Desarrollado por Heber de León para la obra de Dios.
            {' '}
            <a className="private-access" href="/admin">♙ Acceso privado</a>
          </span>
        </div>
      </footer>
    </div>
  )
}

function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return <AdminPanel />
  }

  return <PublicSite />
}

export default App

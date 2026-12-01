export default function NavBar({ sections, active, onChange }) {
  return (
    <nav className="navbar" aria-label="Secciones">
      <img
        className="navbar-logo"
        src={`${import.meta.env.BASE_URL}logo-unahur-horizontal.png`}
        alt="Universidad Nacional de Hurlingham"
      />
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          className={`nav-tab ${active === s.id ? 'is-active' : ''}`}
          aria-current={active === s.id ? 'page' : undefined}
          onClick={() => onChange(s.id)}
        >
          {s.label}
        </button>
      ))}
    </nav>
  )
}

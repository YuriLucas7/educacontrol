import Icon from './Icon.jsx'

export default function MetricCard({ label, value, note, icon, tone, trend }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon name={icon} size={19} />
      </div>
      <p className="metric-label">{label}</p>
      <div className="metric-bottom">
        <strong>{value}</strong>
        <span className="metric-trend">{trend}</span>
      </div>
      <p className="metric-note">{note}</p>
    </article>
  )
}

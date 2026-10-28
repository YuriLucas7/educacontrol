export default function Avatar({ initials, color = 'blue', small = false }) {
  return (
    <span className={`avatar avatar-${color}${small ? ' avatar-small' : ''}`}>
      {initials}
    </span>
  )
}

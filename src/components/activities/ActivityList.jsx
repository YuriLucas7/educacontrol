import Icon from '../Icon.jsx'
import { formatDue } from '../../utils/formatters.js'

export default function ActivityList({
  activities,
  allowActions = false,
  allowManagement = false,
  isProfessor,
  canManage,
  onReview,
  onEdit,
  onDelete,
}) {
  return (
    <div className="activity-list">
      {activities.map((activity) => (
        <article className="activity-row" key={activity.id}>
          <div className={`activity-symbol ${activity.tone}`}>
            <Icon name="file-text" size={17} />
          </div>
          <div className="activity-info">
            <strong>{activity.title}</strong>
            <span>
              {activity.subject} <b>·</b> {activity.className}
            </span>
          </div>
          <span className="activity-due">{formatDue(activity.due)}</span>
          <span
            className={`status ${activity.status === 'Aprovada' ? 'status-approved' : activity.status === 'Recusada' ? 'status-rejected' : 'status-pending'}`}
          >
            <i />
            {activity.status}
          </span>
          {allowActions && !isProfessor && activity.status === 'Pendente' && (
            <div className="approval-actions">
              <button
                type="button"
                className="text-action approve-action"
                onClick={() => onReview(activity.id, 'Aprovada')}
              >
                Aprovar
              </button>
              <button
                type="button"
                className="text-action reject-action"
                onClick={() => onReview(activity.id, 'Recusada')}
              >
                Recusar
              </button>
            </div>
          )}
          {allowManagement && canManage && (
            <div className="row-actions">
              <button
                className="row-action"
                type="button"
                title="Atualizar avaliação"
                aria-label={`Editar atividade ${activity.title}`}
                onClick={() => onEdit(activity)}
              >
                <Icon name="edit" size={15} />
              </button>
              <button
                className="row-action row-action-delete"
                type="button"
                title="Excluir avaliação"
                aria-label={`Excluir atividade ${activity.title}`}
                onClick={() => onDelete(activity)}
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  )
}

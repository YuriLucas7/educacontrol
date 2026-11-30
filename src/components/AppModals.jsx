import ActivityForm from './activities/ActivityForm.jsx'
import ClassForm from './classes/ClassForm.jsx'
import GradeEntryForm from './grades/GradeEntryForm.jsx'
import Modal from './Modal.jsx'
import StudentForm from './students/StudentForm.jsx'
import SupportModals from './support/SupportModals.jsx'

export default function AppModals({ state, data, actions }) {
  const {
    modal,
    studentToEdit,
    activityToEdit,
    classToEdit,
    gradeToEdit,
    gradeToReview,
    summaryToRecover,
    formError,
  } = state
  const { todayValue, availableClasses, classes, students, activities } = data
  const {
    closeModal,
    addStudent,
    addActivity,
    saveClass,
    submitGradeEntry,
    approveGrade,
    returnGrade,
    reopenGrade,
    saveRecoveryGrade,
  } = actions

  return (
    <>
      <SupportModals state={state} actions={actions} />
      {modal === 'student' && (
        <Modal
          title={studentToEdit ? 'Atualizar estudante' : 'Cadastrar estudante'}
          onClose={closeModal}
        >
          <StudentForm
            student={studentToEdit}
            classes={classes}
            todayValue={todayValue}
            error={formError}
            onSubmit={addStudent}
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal === 'activity' && (
        <Modal
          title={activityToEdit ? 'Atualizar avaliação' : 'Cadastrar avaliação'}
          onClose={closeModal}
        >
          <ActivityForm
            activity={activityToEdit}
            availableClasses={availableClasses}
            error={formError}
            onSubmit={addActivity}
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal === 'class' && (
        <Modal
          title={classToEdit ? 'Atualizar turma' : 'Cadastrar turma'}
          onClose={closeModal}
        >
          <ClassForm
            schoolClass={classToEdit}
            error={formError}
            onSubmit={saveClass}
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal === 'gradeEntry' && (
        <Modal
          title={
            gradeToEdit
              ? 'Ajustar registro acadêmico'
              : 'Registrar nota ou frequência'
          }
          onClose={closeModal}
        >
          <GradeEntryForm
            entry={gradeToEdit}
            students={students}
            activities={activities}
            error={formError}
            onSubmit={submitGradeEntry}
            onCancel={closeModal}
          />
        </Modal>
      )}
      {modal === 'gradeApprove' && gradeToReview && (
        <Modal title="Validar registro acadêmico" onClose={closeModal}>
          <form className="modal-form" onSubmit={approveGrade} noValidate>
            <p className="grade-approval-message">
              Ao validar, o registro acadêmico fica bloqueado para edição. A
              reabertura depende de permissão específica.
            </p>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-quiet"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Confirmar aprovação
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'gradeReturn' && gradeToReview && (
        <Modal title="Solicitar correção do registro" onClose={closeModal}>
          <form className="modal-form" onSubmit={returnGrade} noValidate>
            <label>
              Justificativa
              <textarea
                name="justification"
                minLength="8"
                maxLength="500"
                rows="4"
                placeholder="Explique o que precisa ser corrigido"
                required
              />
            </label>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-quiet"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Devolver para correção
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'gradeReopen' && gradeToReview && (
        <Modal title="Reabrir registro validado" onClose={closeModal}>
          <form className="modal-form" onSubmit={reopenGrade} noValidate>
            <p className="grade-approval-message">
              A reabertura autoriza edição e será registrada com sua
              justificativa.
            </p>
            <label>
              Justificativa da reabertura
              <textarea
                name="justification"
                minLength="8"
                maxLength="500"
                rows="4"
                placeholder="Informe o motivo da reabertura"
                required
              />
            </label>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-quiet"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Autorizar reabertura
              </button>
            </div>
          </form>
        </Modal>
      )}
      {modal === 'recoveryGrade' && summaryToRecover && (
        <Modal
          title={
            summaryToRecover.recoveryGrade === null
              ? 'Lançar nota de recuperação'
              : 'Atualizar nota de recuperação'
          }
          onClose={closeModal}
        >
          <form className="modal-form" onSubmit={saveRecoveryGrade} noValidate>
            <p className="grade-approval-message">
              {
                students.find(
                  (student) => student.id === summaryToRecover.studentId,
                )?.name
              }{' '}
              · {summaryToRecover.className} · {summaryToRecover.subject} ·{' '}
              {summaryToRecover.period}
            </p>
            <p className="recovery-policy-notice" role="note">
              A média final é calculada pela soma da média atual com a nota de
              recuperação, dividida por 2. O aluno é aprovado com média final
              igual ou superior a 6.
            </p>
            <label>
              Nota da recuperação
              <input
                name="grade"
                type="number"
                min="0"
                max="10"
                step="0.01"
                defaultValue={summaryToRecover.recoveryGrade ?? ''}
                required
              />
            </label>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="button button-quiet"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button type="submit" className="button button-primary">
                Salvar nota
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

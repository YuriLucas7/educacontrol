import { defaultAcademicPeriod } from '../config/appData.js'
import GradeEntryForm from './grades/GradeEntryForm.jsx'
import Modal from './Modal.jsx'
import StudentForm from './students/StudentForm.jsx'

export default function AppModals({ state, data, actions }) {
  const { modal, studentToEdit, activityToEdit, gradeToEdit, gradeToReview, summaryToRecover, formError } = state
  const { todayValue, availableClasses, students, activities } = data
  const { closeModal, addStudent, addActivity, submitGradeEntry, approveGrade, returnGrade, reopenGrade, saveRecoveryGrade } = actions

  return <>
    {modal === 'student' && <Modal title={studentToEdit ? 'Editar aluno' : 'Cadastrar aluno'} onClose={closeModal}><StudentForm student={studentToEdit} todayValue={todayValue} error={formError} onSubmit={addStudent} onCancel={closeModal} /></Modal>}
    {modal === 'activity' && <Modal title={activityToEdit ? 'Editar atividade' : 'Criar atividade'} onClose={closeModal}>
      <form className="modal-form" onSubmit={addActivity}>
        <label>Nome da atividade<input name="title" defaultValue={activityToEdit?.title ?? ''} placeholder="Ex.: Exercícios de revisão" minLength="3" maxLength="120" required /></label>
        <label>Disciplina<input name="subject" defaultValue={activityToEdit?.subject ?? ''} placeholder="Ex.: Matemática" minLength="2" maxLength="80" required /></label>
        <label>Turma<select name="className" required defaultValue={activityToEdit?.className ?? ''}><option value="" disabled>Selecione uma turma</option>{activityToEdit?.className && !availableClasses.includes(activityToEdit.className) && <option>{activityToEdit.className}</option>}{availableClasses.map((className) => <option key={className}>{className}</option>)}</select></label>
        <label>Período letivo<select name="period" required defaultValue={activityToEdit?.period ?? defaultAcademicPeriod}><option>2026 · 1º semestre</option><option>2026 · 2º semestre</option><option>2027 · 1º semestre</option><option>2027 · 2º semestre</option></select></label>
        <label className="checkbox-field"><input name="requiredAssessment" type="checkbox" defaultChecked={activityToEdit?.requiredAssessment ?? false} /> Avaliação obrigatória</label>
        <label>Prazo<input name="due" type="datetime-local" defaultValue={activityToEdit?.due?.slice(0, 16) ?? ''} required /></label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button className="button button-primary" type="submit">{activityToEdit ? 'Salvar alterações' : 'Criar atividade'}</button></div>
      </form>
    </Modal>}
    {modal === 'gradeEntry' && <Modal title={gradeToEdit ? 'Editar lançamento' : 'Novo lançamento'} onClose={closeModal}><GradeEntryForm entry={gradeToEdit} students={students} activities={activities} error={formError} onSubmit={submitGradeEntry} onCancel={closeModal} /></Modal>}
    {modal === 'gradeApprove' && gradeToReview && <Modal title="Aprovar lançamento" onClose={closeModal}><form className="modal-form" onSubmit={approveGrade}><p className="grade-approval-message">Ao aprovar, a nota e as faltas ficam bloqueadas para edição. A reabertura depende de permissão específica.</p>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Confirmar aprovação</button></div></form></Modal>}
    {modal === 'gradeReturn' && gradeToReview && <Modal title="Devolver lançamento" onClose={closeModal}><form className="modal-form" onSubmit={returnGrade}><label>Justificativa<textarea name="justification" minLength="8" maxLength="500" rows="4" placeholder="Explique o que precisa ser corrigido" required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Devolver para correção</button></div></form></Modal>}
    {modal === 'gradeReopen' && gradeToReview && <Modal title="Reabrir lançamento aprovado" onClose={closeModal}><form className="modal-form" onSubmit={reopenGrade}><p className="grade-approval-message">A reabertura autoriza edição e será registrada com sua justificativa.</p><label>Justificativa da reabertura<textarea name="justification" minLength="8" maxLength="500" rows="4" placeholder="Informe o motivo da reabertura" required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Autorizar reabertura</button></div></form></Modal>}
    {modal === 'recoveryGrade' && summaryToRecover && <Modal title={summaryToRecover.recoveryGrade === null ? 'Lançar nota de recuperação' : 'Atualizar nota de recuperação'} onClose={closeModal}><form className="modal-form" onSubmit={saveRecoveryGrade}><p className="grade-approval-message">{students.find((student) => student.id === summaryToRecover.studentId)?.name} · {summaryToRecover.className} · {summaryToRecover.subject} · {summaryToRecover.period}</p><p className="recovery-policy-notice" role="note">A fórmula de recuperação não está definida no projeto. A nota será salva, mas a situação permanecerá “Recuperação”.</p><label>Nota da recuperação<input name="grade" type="number" min="0" max="10" step="0.01" defaultValue={summaryToRecover.recoveryGrade ?? ''} required /></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={closeModal}>Cancelar</button><button type="submit" className="button button-primary">Salvar nota</button></div></form></Modal>}
  </>
}

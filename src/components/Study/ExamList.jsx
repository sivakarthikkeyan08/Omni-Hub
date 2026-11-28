import { useState } from 'react'
import { formatDate, getDaysUntil, generateId } from '../../utils/helpers'

export function ExamList({ exams, onUpdate }) {
  const [showModal, setShowModal] = useState(false)
  const [editingExam, setEditingExam] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    cfu: 6,
    date: '',
    grade: '',
    status: 'pending'
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingExam) {
      onUpdate(exams.map(ex =>
        ex.id === editingExam.id ? { ...formData, id: ex.id } : ex
      ))
    } else {
      onUpdate([...exams, { ...formData, id: generateId() }])
    }
    closeModal()
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingExam(null)
    setFormData({ name: '', cfu: 6, date: '', grade: '', status: 'pending' })
  }

  const openEdit = (exam) => {
    setEditingExam(exam)
    setFormData(exam)
    setShowModal(true)
  }

  const deleteExam = (id) => {
    if (confirm('Delete this exam?')) {
      onUpdate(exams.filter(ex => ex.id !== id))
    }
  }

  const sortedExams = [...exams].sort((a, b) => {
    if (a.status === 'pending' && b.status === 'passed') return -1
    if (a.status === 'passed' && b.status === 'pending') return 1
    return new Date(a.date) - new Date(b.date)
  })

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Exam List</h3>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          + Add
        </button>
      </div>

      {exams.length === 0 ? (
        <div className="empty-state">No exams recorded</div>
      ) : (
        <div className="exam-table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Credits</th>
                <th>Date</th>
                <th>Grade</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {sortedExams.map(exam => {
                const daysUntil = exam.date ? getDaysUntil(exam.date) : null
                return (
                  <tr key={exam.id}>
                    <td>{exam.name}</td>
                    <td>{exam.cfu}</td>
                    <td>
                      {exam.date && (
                        <>
                          {formatDate(exam.date)}
                          {exam.status === 'pending' && daysUntil !== null && (
                            <span className={`days-badge ${daysUntil <= 7 ? 'urgent' : ''}`}>
                              {daysUntil > 0 ? `in ${daysUntil}d` : daysUntil === 0 ? 'today' : 'past'}
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td>{exam.grade || '-'}</td>
                    <td>
                      <span className={`badge ${exam.status === 'passed' ? 'badge-success' : 'badge-warning'}`}>
                        {exam.status === 'passed' ? 'Passed' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(exam)}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteExam(exam.id)}>
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal slide-in" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {editingExam ? 'Edit Exam' : 'New Exam'}
              </h3>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Exam Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Credits</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.cfu}
                    onChange={e => setFormData({...formData, cfu: parseInt(e.target.value)})}
                    min="1"
                    max="30"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.date}
                    onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="pending">Pending</option>
                    <option value="passed">Passed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Grade (if passed)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.grade}
                    onChange={e => setFormData({...formData, grade: e.target.value ? parseInt(e.target.value) : ''})}
                    min="18"
                    max="31"
                    disabled={formData.status !== 'passed'}
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingExam ? 'Save' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .exam-table-wrapper {
          overflow-x: auto;
        }
        .days-badge {
          display: inline-block;
          margin-left: 8px;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        .days-badge.urgent {
          color: var(--warning);
          font-weight: 600;
        }
        .action-btns {
          display: flex;
          gap: 8px;
        }
      `}</style>
    </div>
  )
}

export default ExamList

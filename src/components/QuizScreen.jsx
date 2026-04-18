import { useState, useEffect, useRef } from 'react'

const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizScreen({ wave, onComplete, onHome }) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [displayScore, setDisplayScore] = useState(0)
  const scoreRef = useRef(0)

  // Sécurité si les questions ne sont pas encore chargées
  if (!wave || !wave.questions || wave.questions.length === 0) {
    return (
        <div className="quiz" style={{ textAlign: 'center', padding: '50px' }}>
          <p className="home-tagline">Chargement des minéraux...</p>
          <button className="btn-secondary" onClick={onHome} style={{ marginTop: '20px' }}>Retour</button>
        </div>
    )
  }

  useEffect(() => {
    setCurrent(0)
    setSelected(null)
    setDisplayScore(0)
    scoreRef.current = 0
  }, [wave.id])

  const question = wave.questions[current]
  const total = wave.questions.length
  const answered = selected !== null

  // MISE À JOUR : On utilise .answer au lieu de .a
  const isCorrect = selected === question.answer
  const progress = ((current + (answered ? 1 : 0)) / total) * 100

  function handleSelect(idx) {
    if (answered) return
    setSelected(idx)
    // MISE À JOUR : On utilise .answer au lieu de .a
    if (idx === question.answer) {
      scoreRef.current += 1
      setDisplayScore(scoreRef.current)
    }
  }

  function handleNext() {
    if (current + 1 >= total) {
      onComplete({ waveId: wave.id, correct: scoreRef.current, total })
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  function getOptClass(idx) {
    if (!answered) return 'option-btn'
    // MISE À JOUR : .answer au lieu de .a
    if (idx === question.answer) return 'option-btn correct'
    if (idx === selected) return 'option-btn wrong'
    return 'option-btn dimmed'
  }

  return (
      <div className="quiz">
        <div className="quiz-header">
          <button className="back-btn" onClick={onHome}>← Accueil</button>
          <span className="wave-label">{wave.icon} {wave.name}</span>
          <span className="score-label">{displayScore} pts</span>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <p className="q-counter">Question {current + 1} / {total}</p>

        {/* MISE À JOUR : .text au lieu de .q */}
        <h2 className="question-text">{question.text}</h2>

        <div className="options">
          {/* MISE À JOUR : .options au lieu de .opts */}
          {question.options.map((opt, idx) => (
              <button
                  key={idx}
                  className={getOptClass(idx)}
                  onClick={() => handleSelect(idx)}
                  disabled={answered}
              >
                <span className="opt-letter">{LETTERS[idx]}</span>
                <span>{opt}</span>
              </button>
          ))}
        </div>

        {answered && (
            <div className={`feedback ${isCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
              <span className="feedback-icon">{isCorrect ? '✓' : '✗'}</span>
              <p>
                {/* MISE À JOUR : .options et .answer */}
                {!isCorrect && <strong>Bonne réponse : {question.options[question.answer]}. </strong>}
                {/* MISE À JOUR : .explanation au lieu de .expl */}
                {question.explanation}
              </p>
            </div>
        )}

        {answered && (
            <button className="next-btn" onClick={handleNext}>
              {current + 1 >= total ? 'Voir mes résultats 🎯' : 'Question suivante →'}
            </button>
        )}
      </div>
  )
}
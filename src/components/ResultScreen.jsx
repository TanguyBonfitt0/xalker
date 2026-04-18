function getStars(correct, total) {
  const p = correct / total
  if (p >= 0.9) return '⭐⭐⭐'
  if (p >= 0.6) return '⭐⭐'
  return '⭐'
}

function getMessage(correct, total) {
  const p = correct / total
  if (p === 1) return 'Parfait ! Tu es taillé dans le roc ! 🪨'
  if (p >= 0.8) return 'Très solide, comme du granite !'
  if (p >= 0.6) return "Pas mal, tu as de l'éclat !"
  if (p >= 0.4) return "Tu as encore quelques aspérités à polir..."
  return "On va dire que tu es encore à l'état brut 😅"
}

export default function ResultScreen({ waveName, correct, total, onHome, onNextWave, hasNextWave }) {
  const pct = Math.round((correct / total) * 100)

  return (
    <div className="result">
      <p className="result-label">Fin de la vague</p>
      <h2 className="result-wave-name">{waveName}</h2>

      <div className="score-circle">
        <span className="score-big">{correct}</span>
        <span className="score-max">/ {total}</span>
      </div>

      <p className="result-pct">{pct}% de bonnes réponses</p>
      <div className="result-stars">{getStars(correct, total)}</div>
      <p className="result-msg">{getMessage(correct, total)}</p>

      <div className="btn-row">
        <button className="btn-secondary" onClick={onHome}>← Accueil</button>
        {hasNextWave
          ? <button className="btn-primary" onClick={onNextWave}>Vague suivante →</button>
          : <button className="btn-primary" onClick={onHome}>Voir le score final 🎉</button>
        }
      </div>
    </div>
  )
}

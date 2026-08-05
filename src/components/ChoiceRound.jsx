import { useState } from 'react'
import TimedQuestion from './TimedQuestion'

/** Walks a list of multiple-choice questions and reports the answer log. */
export default function ChoiceRound({ questions, seconds, section, onComplete }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState([])

  const handleDone = (result) => {
    const next = [...answers, { ...result, id: questions[index].id }]
    if (index + 1 >= questions.length) {
      onComplete({ answers: next, questions })
    } else {
      setAnswers(next)
      setIndex(index + 1)
    }
  }

  return (
    <TimedQuestion
      key={index}
      question={questions[index]}
      index={index}
      total={questions.length}
      seconds={seconds}
      section={section}
      onDone={handleDone}
    />
  )
}

import { useEffect, useState } from "react";
import { getPokemon, imageOf, useLocalStorage } from "../api";

const newIds = () => {
  const ids = new Set();
  while (ids.size < 4) ids.add(1 + Math.floor(Math.random() * 151));
  return [...ids];
};

export default function Quiz() {
  const [round, setRound] = useState(() => ({ ids: newIds(), answer: Math.floor(Math.random() * 4) }));
  const [options, setOptions] = useState([]);
  const [picked, setPicked] = useState(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useLocalStorage("quizBest", 0);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all(round.ids.map(getPokemon))
      .then((items) => !ignore && setOptions(items))
      .catch((e) => !ignore && setError(e.message));
    return () => { ignore = true; };
  }, [round]);

  const next = () => {
    setOptions([]);
    setPicked(null);
    setError("");
    setRound({ ids: newIds(), answer: Math.floor(Math.random() * 4) });
  };

  const guess = (i) => {
    setPicked(i);
    const score = i === round.answer ? streak + 1 : 0;
    setStreak(score);
    if (score > best) setBest(score);
  };

  const answer = options[round.answer];

  return (
    <main className="page">
      <h2>Who’s that Pokémon?</h2>
      <p>Streak {streak} | Best {best}</p>
      {error && <p className="status">{error} <button onClick={next}>Dobara try karo</button></p>}
      {!error && !answer && <p className="status">Loading…</p>}
      {answer && (
        <>
          <img className={picked === null ? "mystery hidden" : "mystery"} src={imageOf(answer)} alt="Mystery Pokémon" />
          <div className="toolbar">
            {options.map((p, i) => (
              <button key={p.id} disabled={picked !== null} onClick={() => guess(i)}>{p.name}</button>
            ))}
          </div>
          {picked !== null && (
            <p className="status">
              {picked === round.answer ? "Sahi jawab!" : `Galat, ye ${answer.name} hai.`}{" "}
              <button onClick={next}>Next</button>
            </p>
          )}
        </>
      )}
    </main>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { colorOf, imageOf, getJSON, getPokemon, useLocalStorage } from "../api";

// evolution chain ek tree hai, isliye recursion
const stages = (node, level = 0, out = []) => {
  (out[level] ??= []).push(node.species);
  node.evolves_to.forEach((next) => stages(next, level + 1, out));
  return out;
};

export default function Details({ name, showLink }) {
  const [current, setCurrent] = useState(name);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [team, setTeam] = useLocalStorage("team", []);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        setError("");
        const pokemon = await getPokemon(current);
        const species = await getJSON(pokemon.species.url);
        const evo = await getJSON(species.evolution_chain.url);
        if (!ignore) setData({ pokemon, evolution: stages(evo.chain) });
      } catch (e) {
        if (!ignore) setError(e.message);
      }
    }
    load();
    return () => { ignore = true; };
  }, [current]);

  if (error) return <p className="status">{error}</p>;
  if (!data) return <p className="status">Loading…</p>;
  const { pokemon: p, evolution } = data;

  // species ka id use karte hain, kyunki kuch species ka naam pokemon naam se alag hota hai
  const idOf = (s) => s.url.split("/").filter(Boolean).pop();

  return (
    <article className="details" style={{ "--type": colorOf(p) }}>
      <img src={imageOf(p)} alt={p.name} />
      <h2>{p.name}</h2>
      <p className="badge">{p.types.map((t) => t.type.name).join(" / ")}</p>
      <p>Height {p.height / 10} m | Weight {p.weight / 10} kg | Base XP {p.base_experience}</p>
      <p>Abilities: {p.abilities.map((a) => a.ability.name).join(", ")}</p>
      {p.stats.map((s) => (
        <label className="stat" key={s.stat.name}>
          <span>{s.stat.name}</span>
          <meter min="0" max="255" value={s.base_stat} />
          <b>{s.base_stat}</b>
        </label>
      ))}
      <button disabled={!team.includes(p.name) && team.length >= 6}
        onClick={() => setTeam(team.includes(p.name) ? team.filter((n) => n !== p.name) : [...team, p.name])}>
        {team.includes(p.name) ? "Remove from team" : `Add to team (${team.length}/6)`}
      </button>
      <h3>Evolution</h3>
      <div className="evolution">
        {evolution.map((stage, i) => (
          <div key={i}>
            {stage.map((s) => (
              <button key={s.name} onClick={() => setCurrent(idOf(s))}>{s.name}</button>
            ))}
          </div>
        ))}
      </div>
      {showLink && <Link to={`/pokemon/${p.name}`}>Poora page kholo</Link>}
    </article>
  );
}

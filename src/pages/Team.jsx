import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJSON, getPokemon, imageOf, typeColors, useLocalStorage } from "../api";

// attack type ka is Pokémon pe damage multiplier (dono types multiply hote hain)
const multiplier = (member, relations) =>
  member.types.reduce((total, { type }) => {
    const has = (key) => relations[key].some((t) => t.name === type.name);
    if (has("no_damage_to")) return 0;
    if (has("double_damage_to")) return total * 2;
    if (has("half_damage_to")) return total / 2;
    return total;
  }, 1);

export default function Team() {
  const [team, setTeam] = useLocalStorage("team", []);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    Promise.all([
      Promise.all(team.map(getPokemon)),
      Promise.all(Object.keys(typeColors).map((t) => getJSON(`https://pokeapi.co/api/v2/type/${t}`))),
    ])
      .then(([members, types]) => !ignore && setData({ members, types }))
      .catch((e) => !ignore && setError(e.message));
    return () => { ignore = true; };
  }, [team]);

  if (error) return <p className="status">{error}</p>;
  if (!data) return <p className="status">Loading…</p>;
  if (!team.length)
    return <p className="status">Team khali hai. <Link to="/">Pokémon chuno</Link>, card kholo aur “Add to team” dabao.</p>;

  const members = data.members.filter((p) => team.includes(p.name));
  const report = data.types.map((t) => {
    const values = members.map((m) => multiplier(m, t.damage_relations));
    return { name: t.name, weak: values.filter((v) => v > 1).length, safe: values.filter((v) => v < 1).length };
  }).sort((a, b) => b.weak - b.safe - (a.weak - a.safe));

  return (
    <main className="page">
      <h2>My team ({members.length}/6)</h2>
      <ul className="cards">
        {members.map((p) => (
          <li className="pokemon-card" key={p.id} style={{ "--type": typeColors[p.types[0].type.name] }}>
            <Link className="card-main" to={`/pokemon/${p.name}`}>
              <img src={imageOf(p)} alt="" />{p.name}
            </Link>
            <button onClick={() => setTeam(team.filter((n) => n !== p.name))}>Remove</button>
          </li>
        ))}
      </ul>
      <h3 className="status">Attack type ke against team</h3>
      <table className="compare">
        <thead><tr><th>Type</th><th>Weak</th><th>Resist</th></tr></thead>
        <tbody>
          {report.map((r) => (
            <tr key={r.name}>
              <td><span className="badge" style={{ "--type": typeColors[r.name] }}>{r.name}</span></td>
              <td>{r.weak}</td><td>{r.safe}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}

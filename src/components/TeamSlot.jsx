import { useEffect, useState } from "react";
import { colorOf, getPokemon, imageOf } from "../api";

// naam likhte hi us Pokémon ka preview dikhata hai
export default function TeamSlot({ name, label, onChange }) {
  const [found, setFound] = useState({ name: "", pokemon: null });
  const query = name.trim().toLowerCase();

  useEffect(() => {
    if (!query) return;
    let ignore = false;
    const timer = setTimeout(() => {
      getPokemon(query)
        .then((pokemon) => !ignore && setFound({ name: query, pokemon }))
        .catch(() => !ignore && setFound({ name: query, pokemon: null }));
    }, 400);
    return () => { ignore = true; clearTimeout(timer); };
  }, [query]);

  const p = found.name === query ? found.pokemon : null;

  return (
    <div className="pick" style={{ "--type": p ? colorOf(p) : "#8a93ad" }}>
      <div className="pick-art">
        {p ? <img src={imageOf(p)} alt={p.name} /> : <span>?</span>}
      </div>
      <span className="badge">{p ? p.types[0].type.name : "…"}</span>
      <input aria-label={label} value={name} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

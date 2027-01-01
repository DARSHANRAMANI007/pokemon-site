import { colorOf, imageOf, statOf, typeColors } from "../api";

export default function PokemonCard({ pokemon, isFavourite, isCompared, onOpen, onFavourite, onCompare }) {
  return (
    <li className="pokemon-card lite" style={{ "--type": colorOf(pokemon) }}>
      <div className="actions">
        <button aria-pressed={isFavourite} aria-label="Favourite" title="Favourite" onClick={onFavourite}>
          {isFavourite ? "♥" : "♡"}
        </button>
        <button aria-pressed={isCompared} aria-label="Compare" title="Compare" onClick={onCompare}>⇄</button>
      </div>
      <button className="card-main" onClick={onOpen}>
        <span className="art"><img src={imageOf(pokemon)} alt="" loading="lazy" /></span>
        <small>#{String(pokemon.id).padStart(3, "0")}</small>
        <strong>{pokemon.name}</strong>
        <span className="chips">
          {pokemon.types.map((t) => (
            <span key={t.type.name} className="badge" style={{ "--type": typeColors[t.type.name] }}>
              {t.type.name}
            </span>
          ))}
        </span>
        <span className="line">
          <span>HP <b>{statOf(pokemon, "hp")}</b></span>
          <span>Attack <b>{statOf(pokemon, "attack")}</b></span>
          <span>Speed <b>{statOf(pokemon, "speed")}</b></span>
        </span>
      </button>
    </li>
  );
}

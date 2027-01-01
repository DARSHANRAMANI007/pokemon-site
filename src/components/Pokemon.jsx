import { useEffect, useState } from "react";
import PokemonCard from "./PokemonCard";
import Modal from "./Modal";
import Details from "./Details";
import Compare from "./Compare";
import { getJSON, getList, getPokemon, statOf, typeColors } from "../api";

const sorters = {
  id: (a, b) => a.id - b.id,
  name: (a, b) => a.name.localeCompare(b.name),
  attack: (a, b) => statOf(b, "attack") - statOf(a, "attack"),
  speed: (a, b) => statOf(b, "speed") - statOf(a, "speed"),
};

export default function Pokemon({ list, loading, error, loadMore, retry, favourites, toggleFavourite }) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [sort, setSort] = useState("id");
  const [onlyFav, setOnlyFav] = useState(false);
  const [favList, setFavList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [compare, setCompare] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const [found, setFound] = useState({ key: "", items: [], total: 0, error: "" });
  const [limit, setLimit] = useState(24);
  const query = search.trim().toLowerCase();
  const remote = !onlyFav && (query !== "" || type !== "all");
  const key = `${query}|${type}|${limit}`;

  // search ya type filter poore PokeAPI data pe chalta hai, sirf loaded cards pe nahi
  useEffect(() => {
    if (!remote) return;
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const all = type === "all"
          ? (await getList(0, 2000)).results
          : (await getJSON(`https://pokeapi.co/api/v2/type/${type}`)).pokemon.map((x) => x.pokemon);
        const matches = all.filter((p) => p.name.includes(query));
        const items = await Promise.all(matches.slice(0, limit).map((p) => getPokemon(p.name)));
        if (!ignore) setFound({ key, items, total: matches.length, error: "" });
      } catch (e) {
        if (!ignore) setFound({ key, items: [], total: 0, error: e.message });
      }
    }, query ? 400 : 0);
    return () => { ignore = true; clearTimeout(timer); };
  }, [remote, query, type, limit, key]);
  const searching = remote && found.key !== key;

  useEffect(() => {
    let ignore = false;
    Promise.all(favourites.map(getPokemon))
      .then((items) => !ignore && setFavList(items))
      .catch(console.log);
    return () => { ignore = true; };
  }, [favourites]);

  const source = onlyFav ? favList.filter((p) => favourites.includes(p.name)) : remote ? found.items : list;
  const shown = source
    .filter((p) => p.name.includes(query))
    .filter((p) => type === "all" || p.types.some((t) => t.type.name === type))
    .sort(sorters[sort]);

  const toggleCompare = (p) =>
    setCompare((old) =>
      old.some((x) => x.id === p.id) ? old.filter((x) => x.id !== p.id) : [...old.slice(-1), p]
    );

  return (
    <main>
      <div className="toolbar">
        <input aria-label="Search" placeholder="Search Pokémon" value={search}
          onChange={(e) => { setSearch(e.target.value); setLimit(24); }} />
        <select aria-label="Type" value={type} onChange={(e) => { setType(e.target.value); setLimit(24); }}>
          <option value="all">All types</option>
          {Object.keys(typeColors).map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="id">Sort: number</option>
          <option value="name">Sort: naam</option>
          <option value="attack">Sort: attack</option>
          <option value="speed">Sort: speed</option>
        </select>
        <button aria-pressed={onlyFav} onClick={() => setOnlyFav(!onlyFav)}>
          ♥ Favourites ({favourites.length})
        </button>
      </div>

      <ul className="cards">
        {shown.map((p) => (
          <PokemonCard key={p.id} pokemon={p}
            isFavourite={favourites.includes(p.name)}
            isCompared={compare.some((x) => x.id === p.id)}
            onOpen={() => setSelected(p.name)}
            onFavourite={() => toggleFavourite(p.name)}
            onCompare={() => toggleCompare(p)} />
        ))}
        {(loading || searching) &&
          Array.from({ length: 8 }, (_, i) => <li key={"s" + i} className="skeleton" aria-hidden="true" />)}
      </ul>

      {searching && <p className="status">Searching…</p>}
      {remote && found.error && <p className="status">{found.error}</p>}
      {!loading && !searching && !shown.length && <p className="status">Koi Pokémon nahi mila.</p>}
      {error && <p className="status">{error} <button onClick={retry}>Dobara try karo</button></p>}
      {loading && <p className="status">Loading…</p>}
      {!loading && !error && !onlyFav && !remote && <p className="status"><button onClick={loadMore}>Load more</button></p>}

      {remote && !searching && found.items.length < found.total && (
        <p className="status"><button onClick={() => setLimit(limit + 24)}>Load more ({found.items.length}/{found.total})</button></p>
      )}

      {compare.length > 0 && (
        <div className="compare-bar">
          <span>{compare.map((p) => p.name).join(" vs ")}</span>
          <button disabled={compare.length < 2} onClick={() => setShowCompare(true)}>Compare</button>
          <button onClick={() => setCompare([])}>Clear</button>
        </div>
      )}
      {selected && <Modal onClose={() => setSelected(null)}><Details name={selected} showLink /></Modal>}
      {showCompare && compare.length === 2 && (
        <Modal onClose={() => setShowCompare(false)}><Compare pair={compare} /></Modal>
      )}
    </main>
  );
}

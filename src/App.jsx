import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Pokemon from "./components/Pokemon";
import PokemonPage from "./pages/PokemonPage";
import Team from "./pages/Team";
import Quiz from "./pages/Quiz";
import Battle from "./pages/Battle";
import { getList, getPokemon, useLocalStorage } from "./api";

const PAGE = 24;

// har navigation pe location.key badalta hai, isliye home fresh state se khulta hai
function Home(props) {
  const { key } = useLocation();
  return <Pokemon key={key} {...props} />;
}

export default function App() {
  const [dark, setDark] = useLocalStorage("dark", false);
  const [favourites, setFavourites] = useLocalStorage("favourites", []);
  const [list, setList] = useState([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    let ignore = false;
    getList(offset, PAGE)
      .then((data) => Promise.all(data.results.map((p) => getPokemon(p.name))))
      .then((items) => {
        if (ignore) return;
        setList((old) => [...old.slice(0, offset), ...items]);
        setLoading(false);
      })
      .catch((e) => {
        if (ignore) return;
        setError(e.message);
        setLoading(false);
      });
    return () => { ignore = true; };
  }, [offset, attempt]);

  const start = () => { setLoading(true); setError(""); };
  const loadMore = () => { start(); setOffset(list.length); };
  const retry = () => { start(); setAttempt(attempt + 1); };

  const toggleFavourite = (name) =>
    setFavourites((old) =>
      old.includes(name) ? old.filter((n) => n !== name) : [...old, name]
    );

  return (
    <BrowserRouter>
      <div className="container">
        <header>
          <h1><Link to="/" onClick={() => window.scrollTo(0, 0)}>Let’s Catch Pokémon</Link></h1>
          <Link to="/team">My team</Link>
          <Link to="/quiz">Quiz</Link>
          <Link to="/battle">Battle</Link>
          <button onClick={() => setDark(!dark)}>{dark ? "Light mode" : "Dark mode"}</button>
        </header>
        <Routes>
          <Route path="/" element={
            <Home {...{ list, loading, error, loadMore, retry, favourites, toggleFavourite }} />
          } />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/battle" element={<Battle />} />
          <Route path="/team" element={<Team />} />
          <Route path="/pokemon/:name" element={<PokemonPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

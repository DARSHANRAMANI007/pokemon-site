import { Link, useParams } from "react-router-dom";
import Details from "../components/Details";

export default function PokemonPage() {
  const { name } = useParams();
  return (
    <main className="page">
      <Link to="/">Back</Link>
      <Details key={name} name={name} />
    </main>
  );
}

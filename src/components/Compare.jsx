import { imageOf } from "../api";

export default function Compare({ pair }) {
  const [a, b] = pair;
  return (
    <table className="compare">
      <thead>
        <tr>
          <th>Stat</th>
          {pair.map((p) => <th key={p.id}><img src={imageOf(p)} alt="" />{p.name}</th>)}
        </tr>
      </thead>
      <tbody>
        {a.stats.map((s, i) => {
          const x = s.base_stat, y = b.stats[i].base_stat;
          return (
            <tr key={s.stat.name}>
              <td>{s.stat.name}</td>
              <td className={x > y ? "win" : ""}>{x}</td>
              <td className={y > x ? "win" : ""}>{y}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

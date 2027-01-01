import { useEffect, useState } from "react";
import { getJSON, getPokemon, imageOf, typeColors, useLocalStorage } from "../api";
import TeamSlot from "../components/TeamSlot";
import { act, cpuAction, current, fighter, settle } from "../engine";

const randomPokemon = () => getPokemon(1 + Math.floor(Math.random() * 649));
const badges = { burn: "BRN", paralyze: "PAR", freeze: "FRZ" };

export default function Battle() {
  const [myTeam] = useLocalStorage("team", []);
  const [record, setRecord] = useLocalStorage("record", { win: 0, loss: 0 });
  const [muted, setMuted] = useLocalStorage("muted", false);
  const [mode, setMode] = useState("cpu");
  const [level, setLevel] = useState("easy");
  const [names, setNames] = useState([["pikachu", "bulbasaur", "squirtle"], ["charmander", "gengar", "snorlax"]]);
  const [fight, setFight] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const cry = (p) => {
    if (muted || !p.cries?.latest) return;
    const audio = new Audio(p.cries.latest);
    audio.volume = 0.3;
    audio.play().catch(() => {});
  };

  const perform = (action) => {
    const next = act(fight, action);
    cry(current(next.sides[next.actor]).p);
    setFight(next);
  };

  useEffect(() => {
    if (!fight || fight.winner !== null) return;
    if (fight.busy) {
      const timer = setTimeout(() => {
        const done = settle(fight);
        setFight(done);
        if (done.winner !== null && mode === "cpu") {
          const key = done.winner === 0 ? "win" : "loss";
          setRecord((old) => ({ ...old, [key]: old[key] + 1 }));
        }
      }, 2200);
      return () => clearTimeout(timer);
    }
    if (mode !== "cpu" || fight.turn !== 1) return;
    const timer = setTimeout(() => perform(cpuAction(fight, level === "hard")), 1100);
    return () => clearTimeout(timer);
  }, [fight]);

  const load = async (task) => {
    setLoading(true);
    setError("");
    try {
      await task();
    } catch {
      setError("Load nahi hua. Naam ki spelling ya internet check karo.");
    }
    setLoading(false);
  };

  const fill = (side, saved) => load(async () => {
    const list = await Promise.all([0, 1, 2].map((i) => (saved[i] ? getPokemon(saved[i]) : randomPokemon())));
    setNames((old) => old.map((team, s) => (s === side ? list.map((p) => p.name) : team)));
  });

  const start = () => load(async () => {
    const teams = await Promise.all(names.map((team) =>
      Promise.all(team.map(async (n) => {
        if (!n.trim()) throw new Error("empty");
        return fighter(await getPokemon(n.trim().toLowerCase()));
      }))
    ));
    const types = [...new Set(teams.flat().flatMap((m) => m.moves.map((x) => x.type)).filter(Boolean))];
    const data = await Promise.all(types.map((t) => getJSON(`https://pokeapi.co/api/v2/type/${t}`)));
    const speed = (team) => team[0].p.stats[5].base_stat;
    setFight({
      sides: teams.map((team) => ({ team, active: 0, potions: 2 })),
      relations: Object.fromEntries(data.map((d) => [d.name, d.damage_relations])),
      turn: speed(teams[0]) >= speed(teams[1]) ? 0 : 1,
      busy: false, count: 0, winner: null, text: "Battle shuru!",
    });
  });

  const labels = mode === "cpu" ? ["Aap", "Computer"] : ["Player 1", "Player 2"];
  const soundButton = <button aria-pressed={muted} onClick={() => setMuted(!muted)}>{muted ? "Sound off" : "Sound on"}</button>;

  if (!fight)
    return (
      <main className="page">
        <h2>Battle arena</h2>
        <p>Jeet {record.win} | Haar {record.loss}</p>
        <div className="toolbar">
          <select aria-label="Mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="cpu">Vs computer</option>
            <option value="two">2 player</option>
          </select>
          {mode === "cpu" && (
            <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="hard">Hard</option>
            </select>
          )}
          {soundButton}
        </div>
        {names.map((team, side) => (
          <div key={side}>
            {side === 1 && <div className="versus">VS</div>}
            <section className={`squad squad${side}`}>
              <header className="squad-head">
                <strong>{labels[side]}</strong>
                <button disabled={loading} onClick={() => fill(side, [])}>Random</button>
                <button disabled={loading || !myTeam.length} onClick={() => fill(side, myTeam)}>My team</button>
              </header>
              <div className="picks">
                {team.map((n, i) => (
                  <TeamSlot key={i} name={n} label={`${labels[side]} Pokémon ${i + 1}`}
                    onChange={(value) => setNames((old) => old.map((t, s) => (s === side ? t.map((v, j) => (j === i ? value : v)) : t)))} />
                ))}
              </div>
            </section>
          </div>
        ))}
        <button className="start" disabled={loading} onClick={start}>{loading ? "Loading…" : "Start battle"}</button>
        {error && <p className="status">{error}</p>}
      </main>
    );

  const active = fight.busy ? fight.actor : fight.turn;
  const side = fight.sides[active];
  const user = current(side);
  const locked = fight.busy || (mode === "cpu" && active === 1);
  const over = fight.winner !== null;

  return (
    <main className="page">
      <div className="toolbar">
        <button onClick={() => setFight(null)}>Naya battle</button>
        {soundButton}
      </div>
      <div className="field">
        {fight.sides.map((s, i) => {
          const mon = current(s);
          const near = i === active;
          const hit = fight.busy && fight.actor !== i && fight.damage !== null;
          const attacking = fight.busy && fight.actor === i && fight.used !== null;
          const percent = (mon.hp / mon.max) * 100;
          return (
            <div key={i} className={`slot ${near ? "near" : "far"} ${mon.hp === 0 ? "fainted" : ""}`}>
              <div className={near ? "hud active" : "hud"}>
                <strong>{mon.p.name} <em>({labels[i]})</em></strong>
                <i><i style={{ width: `${percent}%`, background: percent > 50 ? "#2f9e55" : percent > 20 ? "#d99a00" : "#d62f3a" }} /></i>
                <small>{mon.hp} / {mon.max} HP {mon.status && <b className={`ailment ${mon.status}`}>{badges[mon.status]}</b>}</small>
                <div className="balls">{s.team.map((m, j) => <span key={j} className={m.hp ? "" : "out"} />)}</div>
              </div>
              <div key={`${fight.count}-${mon.p.id}`} className={`body ${hit ? "hit" : attacking ? "lunge" : ""}`}>
                <img src={imageOf(mon.p)} alt={mon.p.name} />
                {hit && <b className="pop">-{fight.damage}</b>}
              </div>
            </div>
          );
        })}
        {fight.busy && fight.damage !== null && (
          <span key={fight.count} className="orb" style={{ "--type": typeColors[fight.color] ?? "#6b7280" }} />
        )}
      </div>
      <p className="message" aria-live="polite">
        {over ? `${labels[fight.winner]} ki jeet!` : fight.busy || !fight.count ? fight.text : `${labels[active]}: ${user.p.name} ki baari.`}
      </p>
      {!over && (
        <>
          <div className="moves">
            {user.moves.map((m, i) => (
              <button key={m.name} style={{ "--type": typeColors[m.type] ?? "#6b7280" }}
                className={fight.busy && fight.used === i ? "chosen" : ""}
                disabled={locked || user.cd[i] > 0} onClick={() => perform({ kind: "move", i })}>
                {m.name}
                <small>{user.cd[i] && !fight.busy ? `Cooldown: ${user.cd[i]}` : `Power ${m.power * 50} | Hit ${m.acc * 100}%`}</small>
              </button>
            ))}
          </div>
          <div className="toolbar">
            <button disabled={locked || !side.potions || user.hp === user.max} onClick={() => perform({ kind: "potion" })}>
              Potion ({side.potions})
            </button>
            {side.team.map((m, i) => i !== side.active && (
              <button key={i} disabled={locked || !m.hp} onClick={() => perform({ kind: "switch", i })}>
                Switch: {m.p.name} ({m.hp} HP)
              </button>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

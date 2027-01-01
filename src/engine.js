import { statOf } from "./api";
import { movesFor } from "./moves";

const ailments = { fire: ["burn", 0.2], electric: ["paralyze", 0.25], ice: ["freeze", 0.2] };

export const fighter = (p) => {
  const max = statOf(p, "hp") * 3 + 60;
  const moves = movesFor(p);
  return { p, max, hp: max, moves, cd: moves.map(() => 0), status: null };
};
export const current = (side) => side.team[side.active];
export const lost = (side) => side.team.every((m) => m.hp === 0);

export function effect(move, target, relations) {
  if (!move.type) return 1;
  const r = relations[move.type];
  return target.p.types.reduce((total, { type }) => {
    const has = (key) => r[key].some((t) => t.name === type.name);
    return total * (has("no_damage_to") ? 0 : has("double_damage_to") ? 2 : has("half_damage_to") ? 0.5 : 1);
  }, 1);
}

// action: { kind: "move" | "switch" | "potion", i }
export function act(fight, action) {
  const sides = structuredClone(fight.sides);
  const me = fight.turn, side = sides[me], foe = sides[1 - me];
  let user = current(side);
  const target = current(foe);
  const name = user.p.name;
  const next = { ...fight, sides, turn: 1 - me, actor: me, busy: true, count: fight.count + 1, used: null, damage: null };

  user.cd = user.cd.map((n) => Math.max(0, n - 1));
  if (action.kind === "switch") {
    side.active = action.i;
    user = current(side);
    next.text = `${name} wapas! Ab ${user.p.name} maidan me.`;
  } else if (action.kind === "potion") {
    side.potions -= 1;
    user.hp = Math.min(user.max, user.hp + Math.round(user.max / 2));
    next.text = `${name} ne Potion piya, HP wapas aayi.`;
  } else {
    const move = user.moves[action.i];
    next.used = action.i;
    next.color = move.type;
    if (user.status === "freeze" && Math.random() < 0.7) next.text = `${name} jama hua hai, hil nahi paya!`;
    else if (user.status === "paralyze" && Math.random() < 0.25) next.text = `${name} paralyzed hai, attack nahi kar paya!`;
    else {
      if (user.status === "freeze") user.status = null;
      user.cd[action.i] = move.cd;
      if (Math.random() > move.acc) next.text = `${name} ka ${move.name} miss ho gaya!`;
      else {
        const multi = effect(move, target, fight.relations);
        const crit = multi > 0 && Math.random() < 0.1;
        const power = statOf(user.p, move.type ? "special-attack" : "attack");
        const defense = statOf(target.p, move.type ? "special-defense" : "defense");
        next.damage = Math.round(move.power * power * 0.6 * (60 / (60 + defense)) * multi * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.3));
        target.hp = Math.max(0, target.hp - next.damage);
        next.text = `${name} ne ${move.name} use kiya! ${next.damage} damage.`;
        if (crit) next.text += " Critical hit!";
        if (multi > 1) next.text += " Super effective!";
        if (multi < 1) next.text += " Zyada asar nahi.";
        const [status, chance] = ailments[move.type] ?? [];
        if (status && multi > 0 && target.hp && !target.status && Math.random() < chance) {
          target.status = status;
          next.text += ` ${target.p.name} ko ${status} ho gaya!`;
        }
      }
    }
  }
  if (user.status === "burn") {
    user.hp = Math.max(0, user.hp - Math.round(user.max / 16));
    next.text += ` ${user.p.name} burn se jal raha hai.`;
  }
  return next;
}

// animation ke baad: fainted Pokémon ki jagah agla bhejo
export function settle(fight) {
  const sides = fight.sides.map((side) => {
    if (current(side).hp > 0 || lost(side)) return side;
    return { ...side, active: side.team.findIndex((m) => m.hp > 0) };
  });
  const winner = lost(sides[1]) ? 0 : lost(sides[0]) ? 1 : null;
  return { ...fight, sides, winner, busy: false };
}

export function cpuAction(fight, hard) {
  const side = fight.sides[1], target = current(fight.sides[0]), user = current(side);
  const ready = user.moves.map((_, i) => i).filter((i) => !user.cd[i]);
  if (!hard) return { kind: "move", i: ready[Math.floor(Math.random() * ready.length)] };
  if (user.hp < user.max * 0.3 && side.potions) return { kind: "potion" };
  const strong = (m) => m.moves.some((x) => x.type && effect(x, target, fight.relations) > 1);
  const bench = side.team.findIndex((m) => m.hp > 0 && m !== user && strong(m));
  if (bench >= 0 && !strong(user) && user.hp > user.max * 0.5) return { kind: "switch", i: bench };
  const score = (i) => user.moves[i].power * user.moves[i].acc * effect(user.moves[i], target, fight.relations);
  return { kind: "move", i: ready.sort((a, b) => score(b) - score(a))[0] };
}

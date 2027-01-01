// har type ke [special, ultimate] attack
export const typeMoves = {
  normal: ["Body Slam", "Hyper Beam"], fire: ["Flame Wheel", "Fire Blast"],
  water: ["Water Pulse", "Hydro Pump"], grass: ["Razor Leaf", "Solar Beam"],
  electric: ["Thunder Shock", "Thunder"], ice: ["Ice Beam", "Blizzard"],
  fighting: ["Brick Break", "Close Combat"], poison: ["Sludge Bomb", "Gunk Shot"],
  ground: ["Mud Shot", "Earthquake"], flying: ["Wing Attack", "Hurricane"],
  psychic: ["Psybeam", "Psychic"], bug: ["Bug Bite", "Megahorn"],
  rock: ["Rock Slide", "Stone Edge"], ghost: ["Shadow Claw", "Shadow Ball"],
  dragon: ["Dragon Claw", "Outrage"], dark: ["Bite", "Dark Pulse"],
  steel: ["Iron Head", "Meteor Mash"], fairy: ["Dazzling Gleam", "Moonblast"],
};

// cd = kitni apni turns tak attack dobara nahi chalega
export function movesFor(p) {
  const first = p.types[0].type.name;
  const second = p.types[1]?.type.name;
  const list = [
    { name: "Tackle", type: null, power: 0.8, cd: 0, acc: 1 },
    { name: typeMoves[first][0], type: first, power: 1.2, cd: 1, acc: 0.95 },
  ];
  if (second) list.push({ name: typeMoves[second][0], type: second, power: 1.3, cd: 2, acc: 0.9 });
  list.push({ name: typeMoves[first][1], type: first, power: 2, cd: 3, acc: 0.75 });
  return list;
}

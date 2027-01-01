import { useEffect, useState } from "react";

const BASE = "https://pokeapi.co/api/v2";
const cache = new Map();

export function getJSON(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then((res) => {
      if (!res.ok) throw new Error(`Data load nahi hua (${res.status})`);
      return res.json();
    });
    request.catch(() => cache.delete(url));
    cache.set(url, request);
  }
  return cache.get(url);
}
export const getPokemon = (name) => getJSON(`${BASE}/pokemon/${name}`);
export const getList = (offset, limit) => getJSON(`${BASE}/pokemon?offset=${offset}&limit=${limit}`);

export const typeColors = {
  normal: "#8a8a6e", fire: "#e8622c", water: "#3b82d6", grass: "#3f9b4b",
  electric: "#c99700", ice: "#3ca8b8", fighting: "#b93a32", poison: "#8e4aa8",
  ground: "#b08a3e", flying: "#7b83d6", psychic: "#e0527a", bug: "#7f9a1f",
  rock: "#9a8638", ghost: "#655a96", dragon: "#5b45d6", dark: "#5f5048",
  steel: "#7d8ea0", fairy: "#cc6f9c",
};
export const colorOf = (p) => typeColors[p.types[0].type.name] ?? "#6b7280";
export const imageOf = (p) =>
  p.sprites.other["official-artwork"].front_default ||
  p.sprites.other.dream_world.front_default ||
  p.sprites.front_default;
export const statOf = (p, name) => p.stats.find((s) => s.stat.name === name).base_stat;

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

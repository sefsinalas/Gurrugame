import assert from "node:assert/strict";
import { test } from "node:test";
import { strikeEnemy, takeDamage } from "./game.mjs";

test("la defensa absorbe daño sin curar ni superar la vida actual", () => {
  assert.deepEqual(takeDamage(8, 3, 5), { hp: 6, blocked: 3 });
  assert.deepEqual(takeDamage(3, 0, 9), { hp: 0, blocked: 0 });
});

test("el daño perforante ignora defensa y el daño normal la consume", () => {
  assert.deepEqual(strikeEnemy(12, 4, 7), { hp: 9, shield: 0 });
  assert.deepEqual(strikeEnemy(12, 4, 7, true), { hp: 5, shield: 4 });
});

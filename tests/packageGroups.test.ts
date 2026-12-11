import test from "node:test"
import assert from "node:assert/strict"
import { groupPackages } from "../src/lib/packageGroups.ts"

test("ungrouped packages come first, groups keep first-seen order", () => {
  const groups = groupPackages([
    { name: "A", group_name: "Wedding" },
    { name: "B", group_name: null },
    { name: "C", group_name: "Salon" },
    { name: "D", group_name: "Wedding" },
  ])
  assert.equal(groups.length, 3)
  assert.equal(groups[0].name, null)
  assert.deepEqual(groups[0].items.map((p) => p.name), ["B"])
  assert.equal(groups[1].name, "Wedding")
  assert.deepEqual(groups[1].items.map((p) => p.name), ["A", "D"])
  assert.equal(groups[2].name, "Salon")
})

test("blank group labels collapse into ungrouped", () => {
  const groups = groupPackages([{ group_name: "  " }, { group_name: "" }])
  assert.equal(groups.length, 1)
  assert.equal(groups[0].name, null)
  assert.equal(groups[0].items.length, 2)
})

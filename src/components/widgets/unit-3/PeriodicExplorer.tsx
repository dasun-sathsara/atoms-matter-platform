"use client";

import IconTable from "@tabler/icons-react/icons/IconTable";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import {
  elements,
  mainGroups,
  notation,
  romanGroups,
  shellCounts,
} from "@/lib/chemistry/first-twenty";
import { Choices, Lab } from "../controls";

const modes = ["IUPAC groups", "Roman numerals"] as const;
export default function PeriodicExplorer() {
  const [mode, setMode] = useState<(typeof modes)[number]>("IUPAC groups");
  const [selected, setSelected] = useState(2);
  const atom = elements[selected - 1];
  const groupLabel = (group: (typeof mainGroups)[number]) =>
    mode === "IUPAC groups" ? group : romanGroups[mainGroups.indexOf(group)];
  return (
    <Lab title="Periodic table explorer" glyph={IconTable}>
      <Choices
        label="Group headers"
        values={modes}
        current={mode}
        onChange={setMode}
      />
      <table className="element-grid">
        <caption>First 20 elements · select an element</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {mainGroups.map((group) => (
              <th
                className={group === atom.group ? "element-highlight" : ""}
                scope="col"
                key={group}
              >
                {groupLabel(group)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[1, 2, 3, 4].map((period) => (
            <tr key={period}>
              <th
                className={period === atom.period ? "element-highlight" : ""}
                scope="row"
              >
                {period}
              </th>
              {mainGroups.map((group) => {
                const item = elements.find(
                  (el) => el.period === period && el.group === group,
                );
                return (
                  <td
                    key={group}
                    className={
                      period === atom.period || group === atom.group
                        ? "element-highlight"
                        : ""
                    }
                  >
                    {item && (
                      <Toggle
                        asChild
                        pressed={selected === item.z}
                        onPressedChange={(pressed) => {
                          if (pressed) setSelected(item.z);
                        }}
                      >
                        <Button
                          variant="bare"
                          type="button"
                          className="element-cell"
                          data-kind={item.kind}
                          aria-label={`${item.name}, atomic number ${item.z}`}
                        >
                          <small>{item.z}</small>
                          <strong>{item.symbol}</strong>
                        </Button>
                      </Toggle>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="element-key">
        <span data-kind="Metal">Metal</span>
        <span data-kind="Metalloid">Metalloid</span>
        <span data-kind="Non-metal">Non-metal</span>
      </div>
      <div className="lab-readout" aria-live="polite">
        <strong>
          {atom.name} · {notation(selected)}
        </strong>
        <span>
          Period {atom.period} · Group {groupLabel(atom.group)} · {atom.kind}
        </span>
        <span>
          {selected === 2
            ? "Helium’s first shell is full with two electrons. It belongs with the noble gases in Group 18."
            : `${atom.period} occupied shells · ${shellCounts(selected).at(-1)} outer electrons`}
        </span>
      </div>
    </Lab>
  );
}

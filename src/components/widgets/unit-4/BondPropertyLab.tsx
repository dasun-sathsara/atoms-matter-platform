"use client";

import IconBulb from "@tabler/icons-react/icons/IconBulb";
import IconCircuitResistor from "@tabler/icons-react/icons/IconCircuitResistor";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AppIcon } from "@/components/ui/icon";
import { SelectField } from "@/components/ui/select-field";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Lab, LabTabsList } from "../controls";
import { LatticeDiagram } from "./LatticeDiagram";

const samples = [
  {
    label: "Solid NaCl",
    mobile: false,
    description:
      "Na⁺ and Cl⁻ are held in lattice positions. They can vibrate, but cannot transport charge through the solid.",
  },
  {
    label: "Molten NaCl",
    mobile: true,
    description: "The melt contains mobile Na⁺ and Cl⁻. No water is required.",
  },
  {
    label: "Salt water",
    mobile: true,
    description:
      "Dissolved sodium and chloride ions move through water and carry charge.",
  },
  {
    label: "Distilled water",
    mobile: false,
    description:
      "A very small ion concentration is insufficient to light this model bulb.",
  },
  {
    label: "Sugar solution",
    mobile: false,
    description:
      "Dissolved sucrose molecules remain neutral. The model bulb stays off.",
  },
] as const;
const tabs = ["Circuit", "Melting points"] as const;
export default function BondPropertyLab() {
  const [tab, setTab] = useState<(typeof tabs)[number]>(tabs[0]);
  const [sample, setSample] = useState(0),
    [trial, setTrial] = useState(false);
  const [observations, setObservations] = useState<Record<string, boolean>>({});
  const current = samples[sample];
  return (
    <Lab title="Virtual bond-property lab" glyph={IconCircuitResistor}>
      <Tabs
        value={tab}
        className="lab-tabs"
        onValueChange={(next) => {
          const view = tabs.find((view) => view === next);
          if (view) setTab(view);
        }}
      >
        <LabTabsList label="Bond property view" values={tabs} />
        <TabsContent value={tabs[1]}>
          <p>
            Compare named substances under ordinary conditions. The values are
            examples, not a general bonding rule.
          </p>
          <MeltingTable />
        </TabsContent>
        <TabsContent value={tabs[0]}>
          <div className="lab-grid">
            <div className="lab-work">
              <SelectField
                label="Test sample"
                value={String(sample)}
                onValueChange={(value) => {
                  setSample(Number(value));
                  setTrial(false);
                }}
                options={samples.map(({ label }, i) => ({
                  label,
                  value: String(i),
                }))}
              />
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  setTrial(true);
                  setObservations({
                    ...observations,
                    [current.label]: current.mobile,
                  });
                }}
              >
                <AppIcon glyph={IconBulb} size="small" /> Test circuit
              </Button>
              <div className="lab-readout" role="status">
                <strong>
                  {trial
                    ? current.mobile
                      ? "Bulb on"
                      : "Bulb off"
                    : "Circuit open"}
                </strong>
                <span>
                  {trial
                    ? current.description
                    : "Predict the result, then close the virtual circuit."}
                </span>
              </div>
            </div>
            <div className="lab-visual">
              <svg
                role="img"
                aria-label={
                  trial && current.mobile
                    ? "Bulb lit in the closed circuit"
                    : "Bulb unlit in the circuit"
                }
                viewBox="0 0 410 160"
                className="bond-svg"
              >
                <title>Conductivity circuit</title>
                <path
                  d="M44 134V54h127m72 0h123v80M44 134h115m92 0h115"
                  stroke="#41675f"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  d={trial ? "M159 134h92" : "M159 134l83-27"}
                  stroke="#41675f"
                  strokeWidth="4"
                />
                <circle
                  cx="206"
                  cy="54"
                  r="35"
                  stroke={trial && current.mobile ? "#a66a17" : "#788782"}
                  strokeWidth="4"
                  fill={trial && current.mobile ? "#ffe191" : "#f5f7f5"}
                />
                <path
                  d="M191 42l30 24m0-24l-30 24"
                  stroke="#4a5c55"
                  strokeWidth="3"
                />
              </svg>
              {sample === 0 ? (
                <LatticeDiagram />
              ) : (
                <div
                  className={`conductivity-particles ${trial && current.mobile ? "flowing-ions" : ""}`}
                  role="img"
                  aria-label={
                    current.mobile
                      ? "Mobile positive and negative ions"
                      : "Mostly neutral molecules"
                  }
                >
                  {[
                    { id: "salt-a", ion: "+" },
                    { id: "salt-b", ion: "−" },
                    { id: "salt-c", ion: "+" },
                    { id: "salt-d", ion: "−" },
                    { id: "salt-e", ion: "−" },
                    { id: "salt-f", ion: "+" },
                    { id: "salt-g", ion: "−" },
                    { id: "salt-h", ion: "+" },
                  ].map(({ id, ion }, index) => (
                    <span
                      key={id}
                      style={{ animationDelay: `${index * 0.16}s` }}
                    >
                      {current.mobile ? ion : sample === 4 ? "S" : "W"}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          <table>
            <caption>Observations this run</caption>
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Bulb</th>
              </tr>
            </thead>
            <tbody>
              {samples.map((item) => (
                <tr key={item.label}>
                  <th scope="row">{item.label}</th>
                  <td>
                    {observations[item.label] === undefined
                      ? "Not tested"
                      : observations[item.label]
                        ? "On"
                        : "Off"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TabsContent>
      </Tabs>
    </Lab>
  );
}
function MeltingTable() {
  return (
    <table>
      <caption>
        Grade 10 Science · Table 10.5, selected melting points as printed
      </caption>
      <thead>
        <tr>
          <th scope="col">Substance</th>
          <th scope="col">°C</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Sodium chloride</th>
          <td>801</td>
        </tr>
        <tr>
          <th scope="row">Potassium chloride</th>
          <td>776</td>
        </tr>
        <tr>
          <th scope="row">Water</th>
          <td>0</td>
        </tr>
        <tr>
          <th scope="row">Ammonia</th>
          <td>−78</td>
        </tr>
        <tr>
          <th scope="row">Oxygen</th>
          <td>−218</td>
        </tr>
        <tr>
          <th scope="row">Ethanol</th>
          <td>−117</td>
        </tr>
        <tr>
          <th scope="row">Sulfur dioxide</th>
          <td>−73</td>
        </tr>
      </tbody>
    </table>
  );
}

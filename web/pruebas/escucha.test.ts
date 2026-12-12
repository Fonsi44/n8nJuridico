import { expect, test } from "vitest";
import { readFileSync } from "node:fs";

test("los arranques de la web quedan limitados a la máquina local en el puerto 3100", () => {
  const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
  for (const orden of ["dev", "start"])
    expect(scripts[orden]).toBe("next " + orden + " -H 127.0.0.1 -p 3100");
});

import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Link2, Save, Trash2 } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Workbench } from "@/components/sim/Workbench";
import { useBench } from "@/components/sim/useBench";
import { EMPTY_CIRCUIT, type Circuit } from "@/sim/circuit";

type LocalProject = { id: string; name: string; code: string; circuit: Circuit; savedAt: number };
const STORAGE_KEY = "circuit-class-free-build-v1";
const STARTER = `void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n  delay(1000);\n  digitalWrite(13, LOW);\n  delay(1000);\n}`;

function readProjects(): LocalProject[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter(isLocalProject) : [];
  } catch {
    return [];
  }
}
function isLocalProject(value: unknown): value is LocalProject {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<LocalProject>;
  return (
    typeof p.id === "string" &&
    typeof p.name === "string" &&
    typeof p.code === "string" &&
    !!p.circuit &&
    Array.isArray(p.circuit.parts) &&
    Array.isArray(p.circuit.wires)
  );
}
function fromShare(): Partial<LocalProject> | null {
  try {
    const raw = new URLSearchParams(window.location.search).get("project");
    if (!raw || raw.length > 100_000) return null;
    const value: unknown = JSON.parse(raw);
    if (!isLocalProject(value)) return null;
    return value;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/build")({ component: FreeBuild });

function FreeBuild() {
  const shared = useMemo(() => (typeof window === "undefined" ? null : fromShare()), []);
  const bench = useBench({
    boardId: "uno",
    circuit: shared?.circuit ?? EMPTY_CIRCUIT,
    code: shared?.code ?? STARTER,
  });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [name, setName] = useState(shared?.name ?? "My Uno circuit");
  const [notice, setNotice] = useState("");
  const [projects, setProjects] = useState<LocalProject[]>(() =>
    typeof window === "undefined" ? [] : readProjects(),
  );

  const save = () => {
    const project: LocalProject = {
      id: shared?.id ?? crypto.randomUUID(),
      name: name.trim() || "My Uno circuit",
      code: bench.code,
      circuit: bench.circuit,
      savedAt: Date.now(),
    };
    const next = [project, ...projects.filter((item) => item.id !== project.id)].slice(0, 30);
    setProjects(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("Saved on this device.");
    } catch {
      setNotice("Could not save. Device storage may be full.");
    }
  };
  const share = async () => {
    const project: LocalProject = {
      id: crypto.randomUUID(),
      name,
      code: bench.code,
      circuit: bench.circuit,
      savedAt: Date.now(),
    };
    const url = new URL(window.location.href);
    url.searchParams.set("project", JSON.stringify(project));
    if (url.href.length > 100_000) {
      setNotice("This project is too large to share in a link.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url.href);
      setNotice("Share link copied. Anyone with the link can open a copy.");
    } catch {
      setNotice(url.href);
    }
  };
  const exportImage = () => {
    const svg = svgRef.current;
    if (!svg) {
      setNotice("The circuit drawing is not ready yet.");
      return;
    }
    const copy = svg.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", "1200");
    copy.setAttribute("height", "800");
    const source = [svg, ...Array.from(svg.querySelectorAll("*"))];
    const target = [copy, ...Array.from(copy.querySelectorAll("*"))];
    source.forEach((element, index) => {
      const clone = target[index];
      if (!clone) return;
      const style = getComputedStyle(element);
      for (const property of [
        "fill",
        "stroke",
        "stroke-width",
        "font-size",
        "font-weight",
        "font-family",
        "opacity",
      ]) {
        const value = style.getPropertyValue(property);
        if (value) clone.setAttribute(property, value);
      }
    });
    const blob = new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${name.trim().replace(/[^a-z0-9-_]+/gi, "-") || "circuit"}.svg`;
    link.click();
    URL.revokeObjectURL(link.href);
    setNotice("Circuit image downloaded as SVG.");
  };
  const openProject = (project: LocalProject) => {
    setName(project.name);
    bench.load("uno", project.circuit, project.code);
    setNotice(`Opened ${project.name}.`);
  };
  const removeProject = (id: string) => {
    const next = projects.filter((project) => project.id !== id);
    setProjects(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice("Project deleted from this device.");
    } catch {
      setNotice("Could not update device storage.");
    }
  };

  return (
    <main className="mx-auto max-w-[1500px] min-w-0 px-3 py-4 sm:px-5">
      <div className="mb-4 flex min-w-0 flex-wrap items-center gap-2">
        <div className="mr-auto min-w-0">
          <p className="text-sm font-bold uppercase tracking-wide text-primary">
            Free Build · Arduino Uno only
          </p>
          <h1 className="text-2xl font-extrabold">Build a circuit</h1>
          <p className="text-sm text-muted-foreground">
            This is a simplified teaching model, not a physical board, full Arduino compiler, or
            professional circuit design tool.
          </p>
        </div>
        <label className="sr-only" htmlFor="project-name">
          Project name
        </label>
        <input
          id="project-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={60}
          className="h-11 min-w-0 flex-1 rounded-lg border bg-background px-3 sm:flex-none"
        />
        <button
          type="button"
          onClick={save}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-3 font-semibold text-primary-foreground"
        >
          <Save className="size-4" />
          Save
        </button>
        <button
          type="button"
          onClick={() => void share()}
          className="inline-flex h-11 items-center gap-2 rounded-lg border bg-card px-3 font-semibold"
        >
          <Link2 className="size-4" />
          Share
        </button>
        <button
          type="button"
          onClick={exportImage}
          className="inline-flex h-11 items-center gap-2 rounded-lg border bg-card px-3 font-semibold"
        >
          <Download className="size-4" />
          Export image
        </button>
      </div>
      <p role="status" aria-live="polite" className="mb-3 break-all text-sm text-muted-foreground">
        {notice}
      </p>
      <Workbench
        bench={bench}
        learn={
          <div className="space-y-3 rounded-xl border bg-card p-4">
            <h2 className="text-lg font-bold">A guided first build</h2>
            <p>
              The starter sketch blinks the Uno's built-in LED on pin 13. The simulated breadboard
              starts empty, so an added LED will not light until you place it, add a resistor, and
              wire a complete path.
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-sm">
              <li>Open Code to inspect or edit the sketch.</li>
              <li>In Circuit, add parts and tap two pins or holes to connect them with a wire.</li>
              <li>
                Use the controls above the panels to start, pause, restart, or step through the
                program.
              </li>
              <li>
                Read circuit warnings, pin states, variables, and Serial output to understand what
                happened.
              </li>
            </ol>
            <p className="text-sm text-muted-foreground">
              All selectable parts have simplified models, not exact real-world behaviour. Check
              what each part's model does before treating a result as evidence about hardware.
            </p>
            <Link to="/help/simulator" className="font-semibold text-primary underline">
              Read the simulator guide and model limits
            </Link>
          </div>
        }
        allowBoardChange={false}
        svgRef={svgRef}
      />
      <section className="mt-6 rounded-2xl border bg-card p-4" aria-labelledby="saved-projects">
        <h2 id="saved-projects" className="text-lg font-bold">
          Saved on this device
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Saved projects stay in this browser on this device; they are not uploaded to an account. A
          share link contains a copy of the project name, code, and circuit in its URL, so share it
          only with people you want to see that project.
        </p>
        {projects.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No saved projects yet. Save a circuit to keep it here.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {projects.map((project) => (
              <li
                key={project.id}
                className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border p-2"
              >
                <button
                  type="button"
                  onClick={() => openProject(project)}
                  className="min-h-11 min-w-0 flex-1 text-left font-semibold underline"
                >
                  {project.name}
                </button>
                <span className="text-xs text-muted-foreground">
                  {new Date(project.savedAt).toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => removeProject(project.id)}
                  aria-label={`Delete ${project.name}`}
                  className="flex size-11 items-center justify-center rounded-lg border"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

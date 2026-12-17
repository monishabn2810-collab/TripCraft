import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CommandBlockProps {
  id: string;
  label: string;
  command: string;
  copiedId: string | null;
  onCopy: (id: string, text: string) => void;
}

const CommandBlock: React.FC<CommandBlockProps> = ({
  id,
  label,
  command,
  copiedId,
  onCopy,
}) => (
  <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950">
    <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-xs text-slate-400">
      <span className="inline-flex items-center gap-1.5">
        <Terminal className="h-3.5 w-3.5" />
        <span>{label}</span>
      </span>
      <button
        type="button"
        onClick={() => onCopy(id, command)}
        className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
      >
        {copiedId === id ? (
          <>
            <Check className="h-3.5 w-3.5 text-teal-400" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
    <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-slate-100">
      <code>{command}</code>
    </pre>
  </div>
);

export const SetupGuideView: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900">
          Beginner Setup, Solo GitHub &amp; Vercel Deployment Guide
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Step-by-step instructions designed for a single student developer using VS Code, JDK 17 or 21, GitHub, and Vercel.
        </p>
      </div>

      {/* Phase 1: Tools Installation */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          01. Install Required Software &amp; Configure VS Code
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-sm text-slate-700">
          <li>
            <strong>Install VS Code:</strong> Download Visual Studio Code from{' '}
            <span className="font-mono text-xs text-slate-900">code.visualstudio.com</span> and complete the default installer (on Windows, keep "Add to PATH" checked).
          </li>
          <li>
            <strong>Install JDK 17 or JDK 21:</strong> Download Eclipse Temurin JDK 21 LTS from{' '}
            <span className="font-mono text-xs text-slate-900">adoptium.net</span>. During installation, enable "Set JAVA_HOME variable" and "Add to PATH".
          </li>
          <li>
            <strong>Install Git:</strong> Download Git from{' '}
            <span className="font-mono text-xs text-slate-900">git-scm.com</span> and install with default options.
          </li>
          <li>
            <strong>Configure Java &amp; Live Server in VS Code:</strong> Open VS Code → Extensions (<span className="font-mono text-xs">Ctrl+Shift+X</span>) → install <strong>Extension Pack for Java</strong> (by Microsoft) and <strong>Live Server</strong> (by Ritwick Dey).
          </li>
        </ol>
        <CommandBlock
          id="verify-tools"
          label="Verify installations in VS Code Terminal (Ctrl + `)"
          command={`java -version\njavac -version\ngit --version`}
          copiedId={copiedId}
          onCopy={handleCopy}
        />
      </section>

      {/* Phase 2: Create Structure & Compile */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          02. Create Project Folder, Save Files, Compile &amp; Run
        </h2>
        <p className="text-sm text-slate-700">
          Create a folder named <span className="font-mono text-xs font-semibold">TripCraft</span> on your Desktop or Documents, open it in VS Code, and create the <span className="font-mono text-xs">data/</span>, <span className="font-mono text-xs">src/</span>, and <span className="font-mono text-xs">web/</span> subfolders. Copy each file from the <strong>Source Files</strong> tab and save with <span className="font-mono text-xs">Ctrl+S</span>.
        </p>

        <CommandBlock
          id="create-folders"
          label="Create folder structure quickly (macOS / Linux / Git Bash)"
          command={`mkdir -p TripCraft/data TripCraft/src TripCraft/web TripCraft/out\ncd TripCraft`}
          copiedId={copiedId}
          onCopy={handleCopy}
        />

        <CommandBlock
          id="compile-run"
          label="Compile Java files & start backend server on port 8080"
          command={`javac -d out src/*.java\njava -cp out TripCraftServer`}
          copiedId={copiedId}
          onCopy={handleCopy}
        />

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 space-y-2">
          <div className="font-semibold text-slate-900">Test the Backend &amp; Frontend</div>
          <p>
            1. Open your browser to{' '}
            <span className="font-mono text-xs text-teal-800">
              http://localhost:8080/api/plan?city=Bengaluru&amp;budget=1000&amp;hours=8&amp;interest=All
            </span>{' '}
            to verify JSON output directly.
          </p>
          <p>
            2. In VS Code, right-click <span className="font-mono text-xs">web/index.html</span> → click <strong>Open with Live Server</strong>, then click <strong>Generate Schedule</strong>.
          </p>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Common Beginner Troubleshooting
          </h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            <li>
              <strong>"javac is not recognized":</strong> Restart VS Code after installing JDK, or add JDK’s <span className="font-mono text-xs">bin</span> folder to your system PATH.
            </li>
            <li>
              <strong>"Address already in use (port 8080)":</strong> Close any old running <span className="font-mono text-xs">TripCraftServer</span> terminal using <span className="font-mono text-xs">Ctrl+C</span> before starting it again.
            </li>
            <li>
              <strong>"FileNotFoundException: data/places.csv":</strong> Make sure your terminal’s current working directory is inside the <span className="font-mono text-xs">TripCraft/</span> root folder when running <span className="font-mono text-xs">java -cp out TripCraftServer</span>.
            </li>
          </ul>
        </div>
      </section>

      {/* Phase 3: Solo GitHub Setup */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          03. Solo GitHub Setup &amp; Version Control
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>Sign up or log in at <span className="font-mono text-xs">github.com</span>.</li>
          <li>Click <strong>New Repository</strong>, name it <span className="font-mono text-xs font-semibold">TripCraft</span>, set it to <strong>Public</strong>, and leave "Add a README file" unchecked (since we already created <span className="font-mono text-xs">README.md</span>).</li>
          <li>Copy your repository URL (e.g. <span className="font-mono text-xs">https://github.com/YOUR_USERNAME/TripCraft.git</span>) and run these commands inside <span className="font-mono text-xs">TripCraft/</span>:</li>
        </ol>

        <CommandBlock
          id="git-init"
          label="Initial Git commit & push (run inside TripCraft/)"
          command={`git init\ngit branch -M main\ngit add .\ngit commit -m "Initial commit: TripCraft Java backend, dataset, and frontend"\ngit remote add origin https://github.com/YOUR_USERNAME/TripCraft.git\ngit push -u origin main`}
          copiedId={copiedId}
          onCopy={handleCopy}
        />

        <CommandBlock
          id="git-updates"
          label="Future updates & viewing commit history"
          command={`git status\ngit add .\ngit commit -m "Update itinerary UI and test cases"\ngit push\ngit log --oneline`}
          copiedId={copiedId}
          onCopy={handleCopy}
        />
      </section>

      {/* Phase 4: Vercel Deployment & Backend Communication */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          04. Vercel Frontend Deployment &amp; Backend Connection Explained
        </h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>Sign in at <span className="font-mono text-xs">vercel.com</span> using your GitHub account.</li>
          <li>Click <strong>Add New → Project</strong> and import your <span className="font-mono text-xs">TripCraft</span> GitHub repository.</li>
          <li>In Vercel project settings, set <strong>Root Directory</strong> to <span className="font-mono text-xs font-semibold">web</span> and leave Build Command empty (static HTML/CSS/JS), then click <strong>Deploy</strong>.</li>
          <li>Vercel gives you a live HTTPS URL (for example, <span className="font-mono text-xs">https://tripcraft-app.vercel.app</span>).</li>
        </ol>

        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-2">
          <div className="font-semibold">
            Important: Why localhost:8080 Will Not Work for Other Users on Vercel
          </div>
          <p>
            When <span className="font-mono text-xs">web/app.js</span> calls <span className="font-mono text-xs">http://localhost:8080</span>, each visitor’s browser looks for port 8080 on <em>their own laptop</em>, not yours. Additionally, HTTPS websites block insecure HTTP calls unless targeted at localhost or an HTTPS backend.
          </p>
          <p className="font-medium">Three clean ways to handle this for your demo or public users:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Option A (Classroom Laptop Demo — Easiest):</strong> Run <span className="font-mono text-xs">java -cp out TripCraftServer</span> on your demonstration laptop and open <span className="font-mono text-xs">web/index.html</span> via Live Server (or open the Vercel URL on the same laptop with <span className="font-mono text-xs">localhost:8080</span> running locally—browsers allow HTTPS pages to call <span className="font-mono text-xs">localhost</span>).
            </li>
            <li>
              <strong>Option B (Temporary Public Demo Tunnel):</strong> Run <span className="font-mono text-xs">ngrok http 8080</span> on your laptop to get an HTTPS URL (e.g., <span className="font-mono text-xs">https://abc123.ngrok-free.app</span>), update <span className="font-mono text-xs">API_BASE_URL</span> in <span className="font-mono text-xs">web/app.js</span>, and push to GitHub so Vercel updates automatically.
            </li>
            <li>
              <strong>Option C (Permanent Public Hosting):</strong> Package <span className="font-mono text-xs">TripCraftServer</span> in a small <span className="font-mono text-xs">Dockerfile</span> (using <span className="font-mono text-xs">eclipse-temurin:21-jdk</span> and reading <span className="font-mono text-xs">System.getenv("PORT")</span>), deploy to Render or Railway, and set <span className="font-mono text-xs">API_BASE_URL</span> in <span className="font-mono text-xs">web/app.js</span> to that public HTTPS service URL.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
};

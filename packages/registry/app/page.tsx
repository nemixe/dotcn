"use client";

import { Search, Copy, Check, ExternalLink, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Sandpack } from "@codesandbox/sandpack-react";
import Link from "next/link";

interface Component {
  id: string;
  name: string;
  description?: string;
  category?: string;
  project: string;
  projectName?: string;
  dependencies?: string[];
  files?: { path: string; type?: string }[];
}

// Preview component sources (simplified for Sandpack)
const PREVIEW_SOURCES: Record<string, string> = {
  Button: `export default function Button() {
  return (
    <button className="btn-base btn-default">
      Click me
    </button>
  );
}`,
  Input: `export default function Input() {
  return (
    <input 
      type="text" 
      className="input-base" 
      placeholder="Type something..."
    />
  );
}`,
  Card: `export default function Card() {
  return (
    <div className="card-base" style={{ width: '300px' }}>
      <div className="card-header">
        <h3 className="card-title">Card Title</h3>
        <p className="card-description">A simple card component</p>
      </div>
      <div className="card-content">
        <p style={{ fontSize: '14px', color: '#4b5563' }}>
          This is the card content area. You can put anything here.
        </p>
      </div>
      <div className="card-footer">
        <button className="btn-base btn-default btn-sm">
          Action
        </button>
      </div>
    </div>
  );
}`,
};

const PREVIEW_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 150px;
}
.btn-base {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  padding: 8px 16px;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s;
}
.btn-default { background: #000; color: #fff; }
.btn-default:hover { background: #333; }
.btn-sm { padding: 6px 12px; font-size: 12px; }
.input-base {
  height: 36px;
  width: 100%;
  max-width: 280px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  background: #fff;
  padding: 0 12px;
  font-size: 14px;
}
.input-base:focus { outline: none; border-color: #000; }
.input-base::placeholder { color: #9ca3af; }
.card-base {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.card-header { padding: 16px 20px; border-bottom: 1px solid #e5e7eb; }
.card-title { font-size: 16px; font-weight: 600; }
.card-description { font-size: 13px; color: #6b7280; margin-top: 2px; }
.card-content { padding: 16px 20px; }
.card-footer { padding: 12px 20px; border-top: 1px solid #e5e7eb; }
`;

export default function HomePage() {
  const [components, setComponents] = useState<Component[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/components")
      .then((res) => res.json())
      .then((data) => {
        setComponents(data.components || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredComponents = components.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = async (id: string) => {
    await navigator.clipboard.writeText(`dotcn add ${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getPreviewSource = (name: string) => {
    return PREVIEW_SOURCES[name] || `export default function ${name}() { return <div>${name}</div>; }`;
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">d</span>
            </div>
            <h1 className="text-xl font-bold">dotcn</h1>
          </Link>
          <nav className="flex items-center gap-4">
            <a
              href="https://github.com/nemixe/dotcn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-600 hover:text-black flex items-center gap-1"
            >
              GitHub <ExternalLink className="w-3 h-3" />
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h2 className="text-4xl font-bold mb-4">
          Component Registry for Self-Hosted GitLab
        </h2>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto mb-8">
          Browse, discover, and install UI components from your organization&apos;s
          private GitLab. Inspired by shadcn/ui.
        </p>

        {/* Search */}
        <div className="max-w-md mx-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="search"
            placeholder="Search components..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Loading state */}
      {loading && (
        <div className="container mx-auto px-4 pb-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
        </div>
      )}

      {/* Components Grid */}
      {!loading && (
        <section className="container mx-auto px-4 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredComponents.map((component) => (
              <Link
                key={component.id}
                href={`/c/${encodeURIComponent(component.id)}`}
                className="border border-gray-200 rounded-xl overflow-hidden hover:border-gray-400 transition-colors"
              >
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">{component.name}</h3>
                      <p className="text-gray-600 text-sm mt-1">
                        {component.description}
                      </p>
                    </div>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {component.category || "component"}
                    </span>
                  </div>
                </div>

                {/* Sandpack Preview */}
                <div className="h-[280px] bg-gray-50">
                  <Sandpack
                    template="react"
                    theme="light"
                    files={{
                      "/App.tsx": `import ${component.name} from "./Component";
export default function App() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
      <${component.name} />
    </div>
  );
}`,
                      "/Component.tsx": getPreviewSource(component.name),
                      "/styles.css": PREVIEW_CSS,
                    }}
                    options={{
                      showNavigator: false,
                      showTabs: false,
                      showLineNumbers: false,
                      showInlineErrors: false,
                      wrapContent: true,
                      editorHeight: 0,
                      autorun: true,
                    }}
                  />
                </div>

                {/* Footer */}
                <div className="p-4 bg-gray-50 border-t border-gray-200">
                  {/* Install command */}
                  <div
                    className="flex items-center gap-2 p-2 bg-gray-100 rounded text-sm font-mono mb-3"
                    onClick={(e) => {
                      e.preventDefault();
                      handleCopy(component.id);
                    }}
                  >
                    <span className="text-gray-500">$</span>
                    <span>dotcn add {component.id}</span>
                    <button className="ml-auto p-1 hover:bg-gray-200 rounded">
                      {copiedId === component.id ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Dependencies */}
                  {component.dependencies && component.dependencies.length > 0 && (
                    <div className="text-xs text-gray-500">
                      Dependencies: {component.dependencies.join(", ")}
                    </div>
                  )}

                  {/* Project */}
                  {component.projectName && (
                    <div className="text-xs text-gray-400 mt-1">
                      From: {component.projectName}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {filteredComponents.length === 0 && !loading && (
            <div className="text-center py-16 text-gray-500">
              No components found for &quot;{search}&quot;
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          <p>Built with ❤️ using Next.js</p>
          <p className="mt-2">
            <a
              href="https://github.com/nemixe/dotcn"
              className="hover:text-black underline underline-offset-4"
            >
              View on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

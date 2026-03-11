"use client";

import { Search, Copy, Check, ExternalLink } from "lucide-react";
import { useState } from "react";

// Mock data - will be replaced with GitLab API
const MOCK_COMPONENTS = [
  {
    id: "@dotcn/primitives/button",
    name: "Button",
    description: "A button component with multiple variants",
    category: "form",
    project: "@dotcn/primitives",
    files: ["button.tsx"],
    dependencies: ["@radix-ui/react-slot", "class-variance-authority"],
  },
  {
    id: "@dotcn/primitives/input",
    name: "Input",
    description: "A text input component",
    category: "form",
    project: "@dotcn/primitives",
    files: ["input.tsx"],
    dependencies: [],
  },
  {
    id: "@dotcn/primitives/card",
    name: "Card",
    description: "A card container with header, content, and footer",
    category: "layout",
    project: "@dotcn/primitives",
    files: ["card.tsx"],
    dependencies: [],
  },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredComponents = MOCK_COMPONENTS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = async (id: string) => {
    await navigator.clipboard.writeText(`dotcn add ${id}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">d</span>
            </div>
            <h1 className="text-xl font-bold">dotcn</h1>
          </div>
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

      {/* Components Grid */}
      <section className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredComponents.map((component) => (
            <div key={component.id} className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{component.name}</h3>
                  <p className="text-gray-600 text-sm mt-1">
                    {component.description}
                  </p>
                </div>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {component.category}
                </span>
              </div>

              <div className="space-y-3">
                {/* Preview placeholder */}
                <div className="h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="text-sm text-gray-500">
                    Preview
                  </span>
                </div>

                {/* Install command */}
                <div className="flex items-center gap-2 p-2 bg-gray-100 rounded text-sm font-mono">
                  <span className="text-gray-500">$</span>
                  <span>dotcn add {component.id}</span>
                  <button
                    className="ml-auto p-1 hover:bg-gray-200 rounded"
                    onClick={() => handleCopy(component.id)}
                  >
                    {copiedId === component.id ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Dependencies */}
                {component.dependencies.length > 0 && (
                  <div className="text-xs text-gray-500">
                    Dependencies: {component.dependencies.join(", ")}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredComponents.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No components found for &quot;{search}&quot;
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          <p>
            Built with ❤️ using Next.js
          </p>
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

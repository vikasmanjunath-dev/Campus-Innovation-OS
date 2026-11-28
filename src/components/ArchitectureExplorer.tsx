"use client";
import React, { useEffect, useState } from 'react';

declare global { interface Window { mermaid: any; } }

/**
 * Interactive System Architecture Explorer – Sunrise Gold visual identity.
 *
 * Features:
 *   • Simple / Technical view toggle (keyboard‑accessible).
 *   • Colour legend.
 *   • Mermaid diagram with graceful fallback if the CDN fails.
 *   • Accessible textual description for screen‑reader users.
 *   • Focus indicators and ARIA attributes.
 */

const simpleDiagram = `
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#E5A000", "primaryBorderColor": "#FFB52E", "primaryTextColor": "#171923", "secondaryColor": "#FFF1D6", "edgeLabelBackground":"#FFFAF2", "fontSize": "14px"}}}%%
flowchart TD
    subgraph WS[User Workspaces]
        direction TB
        Student["Student Workspace\n(Manage projects, view progress)"]:::simple
        Mentor["Faculty Mentor Workspace\n(Review evidence, guide teams)"]:::simple
        HOD["Department Pulse (HOD)\n(Analytics, reports)"]:::simple
        Admin["Platform Administration\n(User & role management)"]:::simple
    end
    subgraph SS[Shared Services]
        direction LR
        Profile["Campus Builders Profile"]:::service
        Tracker["Idea‑to‑Impact Tracker"]:::service
        Evidence["Evidence Management"]:::service
        Collab["Collaboration Engine"]:::service
        Achieve["Achievement Verification"]:::service
        Analytics["Analytics & Reporting"]:::service
    end
    Student --> Profile
    Student --> Tracker
    Student --> Evidence
    Student --> Collab
    Mentor --> Profile
    Mentor --> Tracker
    Mentor --> Evidence
    Mentor --> Collab
    Mentor --> Achieve
    HOD --> Tracker
    HOD --> Analytics
    HOD --> Achieve
    Admin --> Profile
    Admin --> Tracker
    Admin --> Evidence
    Admin --> Collab
    Admin --> Achieve
    Admin --> Analytics
    classDef simple fill:#FFFAF2,color:#171923,stroke:#E5A000,stroke-width:2px;
    classDef service fill:#F47738,color:#FFFFFF,stroke:#E5A000,stroke-dasharray:4 2;
`;

const technicalDiagram = `
%%{init: {"theme": "base", "themeVariables": {"primaryColor": "#E5A000", "primaryBorderColor": "#FFB52E", "primaryTextColor": "#FFFFFF", "secondaryColor": "#FFF1D6", "edgeLabelBackground":"#FFFAF2", "fontSize": "14px"}}}%%
flowchart TD
    subgraph WS[User Workspaces]
        direction TB
        Student[Student Workspace]:::simple
        Mentor[Faculty Mentor Workspace]:::simple
        HOD[Department Pulse]:::simple
        Admin[Platform Administration]:::tech
    end
    subgraph SS[Shared Services]
        direction LR
        Profile[Campus Builders Profile]:::service
        Tracker[Idea‑to‑Impact Tracker]:::service
        Evidence[Evidence Management]:::service
        Collab[Collaboration Engine]:::service
        Achieve[Achievement Verification]:::service
        Analytics[Analytics & Reporting]:::service
    end
    subgraph PF[Platform Foundation]
        direction TB
        Auth[Authentication]:::foundation
        RLS[Role‑Based Access Control]:::foundation
        PG[PostgreSQL]:::foundation
        Storage[Private Evidence Storage]:::foundation
        Audit[Audit Logging]:::foundation
    end
    Student --> Profile
    Student --> Tracker
    Student --> Evidence
    Student --> Collab
    Mentor --> Profile
    Mentor --> Tracker
    Mentor --> Evidence
    Mentor --> Collab
    Mentor --> Achieve
    HOD --> Tracker
    HOD --> Analytics
    HOD --> Achieve
    Admin --> Auth
    Admin --> RLS
    Admin --> PG
    Admin --> Storage
    Admin --> Audit
    classDef simple fill:#FFFAF2,color:#171923,stroke:#E5A000,stroke-width:2px;
    classDef tech   fill:#FFF1D6,color:#171923,stroke:#FFB52E,stroke-width:2px;
    classDef service fill:#F47738,color:#FFFFFF,stroke:#E5A000,stroke-dasharray:4 2;
    classDef foundation fill:#E5A000,color:#FFFFFF,stroke:#FFB52E;
`;

// Plain‑text fallback for environments where Mermaid cannot be loaded.
const textFallback = `
Campus Innovation System Architecture (text version)

Workspaces:
- Student Workspace – manage projects, view progress
- Faculty Mentor Workspace – review evidence, guide teams
- Department Pulse (HOD) – analytics, reports
- Platform Administration – user & role management

Shared Services:
- Campus Builders Profile
- Idea‑to‑Impact Tracker
- Evidence Management
- Collaboration Engine
- Achievement Verification
- Analytics & Reporting

Platform Foundation (Technical view only):
- Authentication
- Role‑Based Access Control
- PostgreSQL
- Private Evidence Storage
- Audit Logging
`;

export default function ArchitectureExplorer() {
  const [view, setView] = useState<'simple' | 'technical'>('simple');
  const [mermaidLoaded, setMermaidLoaded] = useState(() => typeof window !== 'undefined' && !!window.mermaid);
  const [mermaidError, setMermaidError] = useState(false);

  useEffect(() => {
    // Prevent loading the script multiple times.
    if (window.mermaid) return;
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js';
    script.async = true;
    script.onload = () => {
      window.mermaid.initialize({ startOnLoad: true });
      setMermaidLoaded(true);
    };
    script.onerror = () => {
      console.error('Failed to load Mermaid CDN');
      setMermaidError(true);
      setMermaidLoaded(false);
    };
    document.body.appendChild(script);
    return () => { if (script.parentNode) script.parentNode.removeChild(script); };
  }, []);

  const diagram = view === 'simple' ? simpleDiagram : technicalDiagram;

  return (
    <div className="p-4 max-w-7xl mx-auto" role="region" aria-labelledby="arch-explorer-heading">
      <h1 id="arch-explorer-heading" className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-primary)' }}>
        Campus Innovation System Architecture Explorer
      </h1>

      {/* View toggle – keyboard accessible with ARIA pressed state */}
      <div className="flex gap-2 mb-4" role="group" aria-label="Diagram view selection">
        <button
          onClick={() => setView('simple')}
          aria-pressed={view === 'simple'}
          className={`px-4 py-2 rounded ${
            view === 'simple' ? 'bg-action text-on-action' : 'bg-fill-3 text-ink'
          }`}
        >
          Simple View
        </button>
        <button
          onClick={() => setView('technical')}
          aria-pressed={view === 'technical'}
          className={`px-4 py-2 rounded ${
            view === 'technical' ? 'bg-action text-on-action' : 'bg-fill-3 text-ink'
          }`}
        >
          Technical View
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4 items-center" aria-hidden="true">
        <div className="flex items-center">
          <span className="inline-block w-4 h-4 bg-[#FFFAF2] border border-[#171923] mr-1" aria-label="Workspaces (Ivory)" />
          <span className="text-sm">Workspaces (Ivory)</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-4 h-4 bg-[#F47738] border border-[#E5A000] mr-1" aria-label="Shared Services (Orange)" />
          <span className="text-sm">Shared Services (Orange)</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-4 h-4 bg-[#E5A000] border border-[#FFB52E] mr-1" aria-label="Technical (Gold)" />
          <span className="text-sm">Technical (Gold)</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-4 h-4 bg-[#FFF1D6] border border-[#E5A000] mr-1" aria-label="Foundation (Champagne)" />
          <span className="text-sm">Foundation (Champagne)</span>
        </div>
      </div>

      {/* Diagram container */}
      {mermaidError && (
        <div className="text-danger-ink mb-2" role="alert">Failed to load Mermaid. Showing fallback.</div>
      )}
      {mermaidLoaded && !mermaidError ? (
        <div className="mermaid" dangerouslySetInnerHTML={{ __html: diagram }} />
      ) : (
        <pre className="whitespace-pre-wrap" aria-label="Diagram fallback text">{textFallback}</pre>
      )}
    </div>
  );
}

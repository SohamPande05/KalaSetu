# KalaSetu Documentation

Welcome to the KalaSetu architecture and planning documentation. This repository contains the complete discovery, product, and technical research performed during the planning phase.

## Phase Overview
The goal of this phase was to perform a complete discovery, market research, product planning, technical research, and architecture design for the KalaSetu application, culminating in a production-ready PRD and TRD. **No application code was modified during this phase.**

## Key Conclusions

1.  **Product:** KalaSetu's core differentiator is its **voice-first, accessible UX** designed specifically for rural artisans, combined with a verifiable **Digital Craft Passport**.
2.  **Market:** The market is shifting towards D2C and authenticity. While competitors like Gaatha focus on editorial curation, and Amazon Karigar on generic retail, KalaSetu focuses on artisan identity and self-service empowerment.
3.  **Architecture:** The recommended stack is **React Native + Expo** for the frontend, powered by **Supabase (PostgreSQL)** for the backend. This provides relational data integrity, predictable costs, and eliminates the need for a custom Node.js backend.
4.  **MVP Scope:** Focus strictly on artisan onboarding (Craft Passport), product catalog creation, customer discovery (browsing/search), and an inquiry system (connecting buyers to artisans). Postpone in-app payments, complex AI, and semantic search for future phases.

## Document Index

Please review the documents in the following order:

### Product & Market
1. [01-Product Discovery](./01-product-discovery.md) - Existing project audit, personas, and user flows.
2. [02-Market Research](./02-market-research.md) - Industry trends and landscape.
3. [03-Competitor Analysis](./03-competitor-analysis.md) - Deep dives into competitors and KalaSetu's positioning.
4. [04-PRD (Product Requirements Document)](./04-PRD.md) - Full feature requirements, MVP definition, and metrics.

### Technical Architecture
5. [05-TRD (Technical Requirements Document)](./05-TRD.md) - Stack selection, frontend architecture, and offline strategy.
6. [06-Architecture](./06-architecture.md) - High-level system design and data flow.
7. [07-Database Design](./07-database-design.md) - PostgreSQL schemas, relationships, and RLS policies.
8. [08-API Design](./08-api-design.md) - PostgREST implementation and Edge Functions.
9. [09-AI Model Research](./09-ai-model-research.md) - Evaluation of AI for voice, translation, and classification.
10. [10-Search Strategy](./10-search-strategy.md) - Phased approach from Postgres FTS to Meilisearch.

### Operations & Planning
11. [11-Security](./11-security.md) - RLS, auth, and data protection.
12. [12-Performance](./12-performance.md) - Optimization for low-end devices and poor connectivity.
13. [13-Testing Strategy](./13-testing-strategy.md) - From static analysis to E2E.
14. [14-Cost Analysis](./14-cost-analysis.md) - Projected infrastructure expenses.
15. [15-Implementation Roadmap](./15-implementation-roadmap.md) - Step-by-step development sequence.
16. [16-Decision Log](./16-decision-log.md) - Record of major technical and product choices.
17. [17-Project Status & Team Handoff](./17-project-status-and-handoff.md) - Live completion log by contributor, database baseline, and team handoff workflow.

# NOVA Development Rules

1. **Build Incrementally**: Implement features step by step without breaking existing functionality.
2. **Preserve Functionality**: Never remove existing features unless explicitly instructed.
3. **Component Reuse**: Reuse existing components instead of duplicating UI patterns.
4. **Strict TypeScript**: Use TypeScript consistently; avoid `any` unless absolutely unavoidable.
5. **Separation of Concerns**: Separate presentation, UI state, data services, and business logic.
6. **Centralized Data Layer**: All product, order, and customer data must flow through centralized services (`src/services/` or `src/context/`) rather than hardcoded inline values.
7. **Security Boundary**: Never trust client-side calculations for inventory, pricing, or order settlement. Prepare all models for server-authoritative Supabase backend validation.
8. **Design Consistency**: Adhere strictly to the editorial tech color palette, typography hierarchy, and minimal visual style.

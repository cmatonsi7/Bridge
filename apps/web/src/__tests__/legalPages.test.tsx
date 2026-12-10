import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { LEGAL_DOCS } from '../features/legal/legalDocs';
import { LegalDocument } from '../pages/public/LegalPage';
import ContactPage from '../pages/public/ContactPage';

const at = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('legal pages', () => {
  for (const key of ['privacy', 'terms', 'refunds', 'safety'] as const) {
    it(`${key}: renders every section, with a contents link to each, and passes axe`, async () => {
      const { container } = at(<LegalDocument docKey={key} />);
      const doc = LEGAL_DOCS[key];
      expect(screen.getByRole('heading', { level: 1, name: doc.title })).toBeTruthy();
      const sections = doc.blocks.filter((b) => b.t === 'h2');
      expect(sections.length).toBeGreaterThan(10);
      for (const s of sections) {
        const h = screen.getByRole('heading', { level: 2, name: s.x });
        expect(container.querySelector(`a[href="#${h.id}"]`)).toBeTruthy();
      }
      expect((await axe(container)).violations).toEqual([]);
    });
  }

  it('shows no draft label and leaves out the notes meant only for the client', () => {
    for (const key of ['privacy', 'terms', 'refunds', 'safety'] as const) {
      const { container, unmount } = at(<LegalDocument docKey={key} />);
      expect(container.textContent).not.toMatch(/draft/i);
      unmount();
    }
    for (const doc of Object.values(LEGAL_DOCS)) for (const b of doc.blocks) expect(b.x).not.toMatch(/^IMPORTANT/);
  });

  it('contact page shows the support email and phone as working links', async () => {
    const { container } = at(<ContactPage />);
    expect(container.querySelector('a[href="mailto:support@sportbridge.co.za"]')).toBeTruthy();
    expect(container.querySelector('a[href="tel:+27817070945"]')).toBeTruthy();
    expect((await axe(container)).violations).toEqual([]);
  });
});

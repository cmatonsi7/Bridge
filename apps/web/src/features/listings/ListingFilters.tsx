import {
  AGE_BANDS,
  LISTING_TYPES,
  PROVINCES,
  SPORTS,
  type ListingFilters as Filters,
} from '@sportbridge/shared';

/**
 * Filters as a single row of chips above the results.
 *
 * They used to sit in a 240px column beside the cards, which spent a quarter of the width on
 * five dropdowns and squeezed the results into a strip. Across the top they cost one row and
 * the cards get the whole page. A chip with a value set is tinted, so active filters are
 * visible without counting them.
 */
export function ListingFilters({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v });
  const select = (
    id: string,
    label: string,
    v: string,
    options: readonly { value: string; label: string }[],
    key: keyof Filters,
    all: string,
  ) => (
    <div className="sb-filter-group" key={id}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        aria-label={label}
        className={v ? 'sb-input is-set' : 'sb-input'}
        value={v}
        onChange={(e) => set(key, e.target.value as never)}
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
  const asOptions = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }));
  const activeCount = [value.sport, value.type, value.province, value.ageBand, value.cost].filter(
    Boolean,
  ).length;

  return (
    <div className="sb-filters" aria-label="Filters">
      <div className="sb-filter-row">
        {select('f-sport', 'Sport', value.sport ?? '', asOptions(SPORTS), 'sport', 'All sports')}
        {select('f-type', 'Type', value.type ?? '', asOptions(LISTING_TYPES), 'type', 'All types')}
        {select(
          'f-province',
          'Province',
          value.province ?? '',
          asOptions(PROVINCES),
          'province',
          'All provinces',
        )}
        {select(
          'f-age',
          'Age',
          value.ageBand ?? '',
          AGE_BANDS.map((b) => ({ value: b.key, label: b.label })),
          'ageBand',
          'All ages',
        )}
        {select(
          'f-cost',
          'Cost',
          value.cost ?? '',
          [
            { value: 'free', label: 'Free' },
            { value: 'paid', label: 'Paid' },
          ],
          'cost',
          'Free and paid',
        )}
        {activeCount > 0 && (
          <button
            type="button"
            className="sb-btn sb-clear-filters"
            onClick={() => onChange({ query: value.query })}
          >
            Clear {activeCount} filter{activeCount === 1 ? '' : 's'}
          </button>
        )}
      </div>
    </div>
  );
}

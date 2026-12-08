'use client';

import { SECTORS } from '@/lib/mock-data';
import { useTaNovo } from '@/components/providers';
import { VehicleCard } from './vehicle-card';

export function SectorBoard() {
  const { orders, moveOrder } = useTaNovo();

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {SECTORS.map((sector) => {
        const items = orders.filter((o) => o.sector === sector.id);
        return (
          <div
            key={sector.id}
            className="flex flex-col rounded-2xl border border-subtle bg-canvas/70 p-3.5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: sector.color }}
                />
                <h3 className="font-display text-xs font-extrabold uppercase tracking-wide text-text-primary">
                  {sector.shortTitle}
                </h3>
              </div>
              <span
                className={`font-data rounded-full px-2.5 py-0.5 text-xs font-bold ${sector.badgeBg}`}
              >
                {items.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {items.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-subtle p-6 text-center text-xs text-text-muted">
                  Box livre neste setor
                </div>
              ) : (
                items.map((order) => (
                  <VehicleCard key={order.id} order={order} onAdvance={moveOrder} />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

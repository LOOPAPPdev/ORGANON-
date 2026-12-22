import { Button, downloadCsv, toCsv, type CsvCell } from '@organon/ui';

/** Exportar o que está na tela: CSV para planilha; impressão do navegador para papel ou PDF. */
export function ExportActions({ filename, headers, rows }: { filename: string; headers: readonly string[]; rows: () => CsvCell[][] }) {
  return (
    <div className="flex flex-wrap gap-[var(--space-2)]" data-print="hide">
      <Button variant="secondary" size="sm" onClick={() => downloadCsv(filename, toCsv(headers, rows()))}>Exportar CSV</Button>
      <Button variant="ghost" size="sm" onClick={() => window.print()}>Imprimir ou PDF</Button>
    </div>
  );
}

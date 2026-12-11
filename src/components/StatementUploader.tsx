import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  Database,
  FileSpreadsheet,
  FileText,
  HelpCircle,
  History,
  Loader2,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';

interface StatementUploaderProps {
  isParsing: boolean;
  onFilesSelected: (files: File[]) => void;
  onLoadSample: () => void;
}

export const StatementUploader: React.FC<StatementUploaderProps> = ({
  isParsing,
  onFilesSelected,
  onLoadSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isParsing) return;
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length > 0) {
      onFilesSelected(files);
    }
    e.target.value = '';
  };

  return (
    <section className="mx-auto max-w-3xl py-8 sm:py-12">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-3xl border bg-[#FFFDF9] p-8 text-center transition sm:p-12 dark:bg-[#182420] ${
          isDragging
            ? 'border-[#2E6F5F] bg-[#E4EDD6]/50 dark:border-[#7BBFA6] dark:bg-[#1D322B]/60'
            : 'border-[#DCDCC8] shadow-2xs dark:border-[#283A34]'
        }`}
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E4EDD6] text-[#2E6F5F] dark:bg-[#1C332B] dark:text-[#7BBFA6]">
          {isParsing ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <UploadCloud className="h-6 w-6" />
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#1A1E1D] sm:text-3xl dark:text-[#F2F1EC]">
          Optimizado para cartolas de Cuenta Corriente y Cuenta Vista del Banco de Chile
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#5C6360] dark:text-[#9CA39F]">
          <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
            Recomendado:
          </strong>{' '}
          descarga tu cartola en Excel (<code className="font-num text-xs">.xls</code> /{' '}
          <code className="font-num text-xs">.xlsx</code>) desde Banco en Línea para una
          lectura instantánea. También aceptamos cartolas emitidas en PDF.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={isParsing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#2E6F5F] px-5 py-2.5 text-sm font-semibold text-white shadow-2xs transition hover:bg-[#245F53] disabled:opacity-60 dark:bg-[#2E7A6A] dark:hover:bg-[#245F53]"
          >
            <UploadCloud className="h-4 w-4" />
            {isParsing ? 'Procesando cartola...' : 'Subir Excel o PDF'}
          </button>

          <button
            type="button"
            disabled={isParsing}
            onClick={onLoadSample}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#DCDCC8] bg-[#F7F2EA] px-5 py-2.5 text-sm font-semibold text-[#1F2D28] transition hover:bg-[#EDE6D8] disabled:opacity-60 dark:border-[#323B38] dark:bg-[#202624] dark:text-[#E8EBE9] dark:hover:bg-[#28302D]"
          >
            <Database className="h-4 w-4 text-[#2E6F5F] dark:text-[#7BBFA6]" />
            Cargar datos de ejemplo
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.xlsx,.xls,.csv"
          className="hidden"
          onChange={handleFileChange}
        />

        {/* Discreet Accordion: How to download from Banco de Chile */}
        <div className="mx-auto mt-6 max-w-lg text-left">
          <button
            type="button"
            aria-expanded={guideOpen}
            onClick={() => setGuideOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#EFECE6] bg-[#FAF9F6] px-4 py-2.5 text-xs font-semibold text-[#4A524F] transition hover:border-[#DCD8CE] hover:text-[#143D32] dark:border-[#262E2B] dark:bg-[#1D2221] dark:text-[#A8AFA9] dark:hover:border-[#36403C] dark:hover:text-[#9FD6C2]"
          >
            <span className="inline-flex items-center gap-2">
              <HelpCircle className="h-3.5 w-3.5 text-[#143D32] dark:text-[#86D1B6]" />
              ¿Cómo descargar mi cartola en Banco de Chile?
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                guideOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {guideOpen && (
            <ol className="mt-2 space-y-2 rounded-xl border border-[#EFECE6] bg-[#FCFBF9] p-4 text-xs leading-relaxed text-[#5C6360] dark:border-[#262E2B] dark:bg-[#1B201F] dark:text-[#A8AFA9]">
              <li className="flex gap-2.5">
                <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F0EC] text-[11px] font-bold text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]">
                  1
                </span>
                <span>
                  Entra a tu sitio privado en{' '}
                  <span className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    bancochile.cl
                  </span>{' '}
                  →{' '}
                  <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    Cuentas
                  </strong>{' '}
                  →{' '}
                  <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    Cartolas
                  </strong>{' '}
                  (o{' '}
                  <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    Saldos y Movimientos
                  </strong>
                  ).
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-num flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E6F0EC] text-[11px] font-bold text-[#143D32] dark:bg-[#19332A] dark:text-[#86D1B6]">
                  2
                </span>
                <span>
                  Selecciona el mes que quieres revisar y descárgala en formato{' '}
                  <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    Excel
                  </strong>{' '}
                  (ideal) o{' '}
                  <strong className="font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
                    PDF
                  </strong>
                  .
                </span>
              </li>
            </ol>
          )}
        </div>

        <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
          <div className="rounded-2xl border border-[#EFECE6] bg-[#FAF9F6] p-4 dark:border-[#262E2B] dark:bg-[#1E2322]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
              <History className="h-4 w-4 text-[#143D32] dark:text-[#8AD0B6]" />
              Historial continuo
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#646B68] dark:text-[#969E9A]">
              Sube cartolas todos los meses sin límite. Deduplicamos automáticamente días solapados.
            </p>
          </div>
          <div className="rounded-2xl border border-[#EFECE6] bg-[#FAF9F6] p-4 dark:border-[#262E2B] dark:bg-[#1E2322]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
              <FileText className="h-4 w-4 text-[#2B5B6C] dark:text-[#8EC4D4]" />
              Cuadratura exacta
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#646B68] dark:text-[#969E9A]">
              Detecta período, cargos y abonos exactos y excluye traspasos propios de tus totales.
            </p>
          </div>
          <div className="rounded-2xl border border-[#EFECE6] bg-[#FAF9F6] p-4 dark:border-[#262E2B] dark:bg-[#1E2322]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1E1D] dark:text-[#F2F1EC]">
              <ShieldCheck className="h-4 w-4 text-[#4A7C6B] dark:text-[#86C7B0]" />
              Privado en tu equipo
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#646B68] dark:text-[#969E9A]">
              Sin cuentas ni servidores. Descartamos tu nombre, RUT, correo y número de cuenta al leer el archivo.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-[#787F7C] dark:text-[#848D89]">
        <FileSpreadsheet className="h-3.5 w-3.5" />
        Formatos soportados: .xls, .xlsx, .csv y .pdf
      </p>
    </section>
  );
};

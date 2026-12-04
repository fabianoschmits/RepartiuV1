'use client';

import { useRef, useState } from 'react';
import { Upload, X, CheckCircle2, FileImage } from 'lucide-react';

export type UploadLabel =
  | 'Nota fiscal da compra'
  | 'Comprovante da compra'
  | 'Comprovante do pagamento'
  | 'Capa do evento';

interface UploadBoxProps {
  label: UploadLabel;
  hint?: string;
  maxMb?: number;
  disabled?: boolean;
  onSelect: (file: File | null) => void;
}

export function UploadBox({
  label,
  hint = 'JPEG, PNG ou WebP até 3 MB',
  maxMb = 3,
  disabled = false,
  onSelect,
}: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleFile(next: File | null) {
    setError(null);
    if (!next) {
      setFile(null);
      setPreview(null);
      onSelect(null);
      return;
    }
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(next.type)) {
      setError('Formato não suportado. Envie uma imagem JPEG, PNG ou WebP.');
      return;
    }
    if (next.size > maxMb * 1024 * 1024) {
      setError(`Arquivo maior que ${maxMb} MB.`);
      return;
    }
    setFile(next);
    const reader = new FileReader();
    reader.onload = () => setPreview(typeof reader.result === 'string' ? reader.result : null);
    reader.readAsDataURL(next);
    onSelect(next);
  }

  return (
    <div>
      <span className="rp-label">{label}</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      {!file ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          style={{
            width: '100%',
            padding: '18px 16px',
            borderRadius: 'var(--radius-md)',
            border: '1.5px dashed var(--line)',
            background: 'var(--bg)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            cursor: disabled ? 'not-allowed' : 'pointer',
            color: 'var(--text)',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 999,
              background: 'rgba(135, 52, 78, 0.2)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--rose)',
            }}
          >
            <Upload size={18} />
          </div>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>{hint}</span>
        </button>
      ) : (
        <div
          className="rp-card-subtle"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            {preview ? (
              <img
                src={preview}
                alt={label}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  objectFit: 'cover',
                  border: '1px solid var(--line)',
                }}
              />
            ) : (
              <FileImage size={24} color="var(--rose)" />
            )}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {file.name}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--green)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <CheckCircle2 size={12} />
                {(file.size / 1024).toFixed(0)} KB pronto para envio
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleFile(null)}
            aria-label="Remover arquivo"
            className="rp-btn rp-btn-ghost"
            style={{ minHeight: 36, padding: '6px 8px' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--red)' }}>{error}</p>
      )}
    </div>
  );
}

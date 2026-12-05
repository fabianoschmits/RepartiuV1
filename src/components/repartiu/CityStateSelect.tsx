'use client';

import { useEffect, useState } from 'react';
import { Label } from './Ui';

type Estado = { id: number; sigla: string; nome: string };
type Municipio = { id: number; nome: string };

export function CityStateSelect({
  value,
  onChange,
  required = false,
}: {
  value: string;
  onChange: (cityWithUf: string) => void;
  required?: boolean;
}) {
  const [estados, setEstados] = useState<Estado[]>([]);
  const [cidades, setCidades] = useState<Municipio[]>([]);
  const [uf, setUf] = useState('');
  const [cidade, setCidade] = useState('');

  useEffect(() => {
    if (value && value.includes(' - ')) {
      const parts = value.split(' - ');
      const parsedUf = parts[parts.length - 1]?.trim().toUpperCase() || '';
      const parsedCity = parts.slice(0, -1).join(' - ').trim();
      if (parsedUf.length === 2) {
        setUf(parsedUf);
        setCidade(parsedCity);
      }
    }
  }, [value]);

  useEffect(() => {
    fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setEstados(Array.isArray(data) ? data : []))
      .catch(() => setEstados([]));
  }, []);

  useEffect(() => {
    if (!uf) {
      setCidades([]);
      return;
    }
    fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${uf}/municipios?orderBy=nome`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setCidades(Array.isArray(data) ? data : []))
      .catch(() => setCidades([]));
  }, [uf]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
      <Label title="Estado (UF)">
        <select
          value={uf}
          required={required}
          onChange={(e) => {
            const nextUf = e.target.value;
            setUf(nextUf);
            setCidade('');
            onChange('');
          }}
        >
          <option value="">UF</option>
          {estados.map((est) => (
            <option key={est.id} value={est.sigla}>
              {est.sigla} — {est.nome}
            </option>
          ))}
        </select>
      </Label>

      <Label title="Cidade">
        <select
          value={cidade}
          required={required}
          disabled={!uf || cidades.length === 0}
          onChange={(e) => {
            const nextCity = e.target.value;
            setCidade(nextCity);
            onChange(nextCity && uf ? `${nextCity} - ${uf}` : '');
          }}
        >
          <option value="">{uf ? 'Selecione a cidade' : 'Escolha o estado'}</option>
          {cidades.map((m) => (
            <option key={m.id} value={m.nome}>
              {m.nome}
            </option>
          ))}
        </select>
      </Label>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Panel, Form, Field, Phone, Btn } from '@/components/repartiu/Ui';
import { CityStateSelect } from '@/components/repartiu/CityStateSelect';
import { db, phoneDigits, formatPhone, validMobile, err, notify, type Row } from '@/lib/repartiu/api';

export default function Page() {
  const router = useRouter();
  const [p, setP] = useState<Row | null>(null);
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    (async () => {
      const s = db();
      const {
        data: { user },
      } = await s.auth.getUser();
      if (!user) return router.replace('/entrar');
      const { data, error } = await s.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (error) throw Error(err(error.message));
      setP({ id: user.id, email: user.email, ...data });
      setCity(data?.city || '');
      setPhone(formatPhone(data?.phone_digits || ''));
    })().catch((e) => notify(err(e), 'error'));
  }, [router]);

  return (
    <div className="stack">
      <div className="row between" style={{ alignItems: 'center' }}>
        <h1>Meu perfil</h1>
        {p && !editing && (
          <Btn secondary onClick={() => setEditing(true)}>
            Editar dados
          </Btn>
        )}
      </div>

      {p && !editing && (
        <Panel>
          <div className="stack" style={{ gap: 12 }}>
            <div>
              <small>Nome</small>
              <div><strong>{p.full_name || 'Não informado'}</strong></div>
            </div>
            <div>
              <small>Estado e cidade</small>
              <div><strong>{p.city || 'Não informado'}</strong></div>
            </div>
            <div>
              <small>WhatsApp</small>
              <div><strong>{p.phone_digits ? formatPhone(p.phone_digits) : 'Não informado'}</strong></div>
            </div>
            <div>
              <small>E-mail</small>
              <div><strong>{p.email}</strong></div>
            </div>
          </div>
        </Panel>
      )}

      {p && editing && (
        <Panel>
          <Form
            label="Salvar dados"
            submit={async (f) => {
              if (!validMobile(phone)) throw Error('Informe um celular válido com DDD.');
              if (!city.trim()) throw Error('Selecione estado e cidade.');
              const fullName = String(f.get('name')).trim();
              if (!fullName) throw Error('Informe seu nome.');
              const digits = phoneDigits(phone);
              const { error } = await db().from('profiles').upsert({
                id: p.id,
                full_name: fullName,
                city: city.trim(),
                phone_digits: digits,
              });
              if (error) throw Error(err(error.message));
              setP({ ...p, full_name: fullName, city: city.trim(), phone_digits: digits });
              setEditing(false);
              notify('Dados salvos com sucesso.', 'success');
            }}
          >
            <Field name="name" title="Nome" value={p.full_name} capitalizeName required />
            <CityStateSelect value={city} onChange={setCity} required />
            <Phone value={phone} onChange={setPhone} required />
            <p className="sub">{p.email}</p>
            <Btn
              secondary
              onClick={() => {
                setCity(p.city || '');
                setPhone(formatPhone(p.phone_digits || ''));
                setEditing(false);
              }}
            >
              Cancelar
            </Btn>
          </Form>
        </Panel>
      )}

      <Btn
        secondary
        onClick={() =>
          void db()
            .auth.signOut()
            .then(() => {
              notify('Você saiu da sua conta.', 'info');
              router.replace('/');
              router.refresh();
            })
        }
      >
        Sair da conta
      </Btn>
    </div>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform } from 'react-native';

import { BackHeader } from '@/components/back-header';
import { Button } from '@/components/button';
import { ChoiceChips } from '@/components/choice-chips';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth';

type Target = 'business' | 'product' | 'review' | 'profile';
type Reason = 'inappropriate' | 'plagiarism' | 'duplicate_account' | 'false_info' | 'scam' | 'fake_review' | 'other';

const REASONS: { value: Reason; label: string }[] = [
  { value: 'inappropriate', label: 'Contenido inapropiado' },
  { value: 'scam', label: 'Estafa o fraude' },
  { value: 'false_info', label: 'Información falsa' },
  { value: 'plagiarism', label: 'Copia fotos o nombre de otro' },
  { value: 'duplicate_account', label: 'Cuenta duplicada' },
  { value: 'fake_review', label: 'Reseña falsa' },
  { value: 'other', label: 'Otro motivo' },
];

const TARGET_LABEL: Record<Target, string> = {
  business: 'este negocio',
  product: 'este producto',
  review: 'esta reseña',
  profile: 'este usuario',
};

function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

// Denuncia de un negocio, producto, reseña o usuario. La revisa un moderador.
export default function ReportScreen() {
  const { session } = useAuth();
  const { target, id, name } = useLocalSearchParams<{ target: Target; id: string; name?: string }>();
  const [reason, setReason] = useState<Reason | null>(null);
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!reason || !session) return;
    setSending(true);
    const { error } = await supabase.from('reports').insert({
      reporter_id: session.user.id,
      target_type: target,
      target_id: id,
      reason,
      details: details.trim() || null,
    });
    setSending(false);
    if (error) {
      notify('No se pudo enviar', 'Probá de nuevo en un rato.');
      return;
    }
    notify('Denuncia enviada', 'Gracias. La revisamos y, si no cumple las reglas, la quitamos.');
    router.back();
  };

  return (
    <Screen>
      <BackHeader title="Denunciar" />
      <ThemedText>
        ¿Por qué querés denunciar {name ? `"${name}"` : TARGET_LABEL[target] ?? 'esto'}?
      </ThemedText>
      <ChoiceChips options={REASONS} value={reason} onChange={setReason} />
      <TextField
        label="Contanos más (opcional)"
        value={details}
        onChangeText={setDetails}
        multiline
        maxLength={500}
        placeholder="Qué pasó, cuándo, cualquier dato que nos ayude"
        style={{ minHeight: 100, textAlignVertical: 'top', paddingTop: 12 }}
      />
      <Button title="Enviar denuncia" disabled={!reason} loading={sending} onPress={send} />
    </Screen>
  );
}

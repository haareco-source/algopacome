import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/lib/supabase';

type Review = { stars: number; comment: string | null; seller_reply: string | null };

export function Stars({ value, size = 18 }: { value: number; size?: number }) {
  const theme = useTheme();
  return (
    <ThemedText style={{ fontSize: size, lineHeight: size + 6, color: theme.primary }}>
      {'★'.repeat(Math.round(value))}
      <ThemedText style={{ fontSize: size, lineHeight: size + 6, color: theme.border }}>
        {'★'.repeat(5 - Math.round(value))}
      </ThemedText>
    </ThemedText>
  );
}

// Calificación del pedido: el cliente la deja una vez entregado; los dos la ven.
export function ReviewCard({ orderId, canReview }: { orderId: string; canReview: boolean }) {
  const theme = useTheme();
  const [review, setReview] = useState<Review | null | undefined>(undefined);
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('reviews')
      .select('stars, comment, seller_reply')
      .eq('order_id', orderId)
      .maybeSingle<Review>()
      .then(({ data }) => setReview(data ?? null));
  }, [orderId]);

  if (review === undefined) return null;
  if (!review && !canReview) return null;

  const send = async () => {
    setSending(true);
    setError(null);
    const { error: insertError } = await supabase
      .from('reviews')
      .insert({ order_id: orderId, stars, comment: comment.trim() || null });
    setSending(false);
    if (insertError) {
      setError('No se pudo guardar. Probá de nuevo.');
      return;
    }
    setReview({ stars, comment: comment.trim() || null, seller_reply: null });
  };

  return (
    <View style={[styles.box, { borderColor: theme.border }]}>
      {review ? (
        <>
          <ThemedText type="defaultBold">Calificación</ThemedText>
          <Stars value={review.stars} size={22} />
          {review.comment ? <ThemedText>{review.comment}</ThemedText> : null}
          {review.seller_reply ? (
            <ThemedText type="small" themeColor="textSecondary">
              Respuesta del negocio: {review.seller_reply}
            </ThemedText>
          ) : null}
        </>
      ) : (
        <>
          <ThemedText type="defaultBold">¿Qué tal estuvo?</ThemedText>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                accessibilityRole="button"
                accessibilityLabel={`${n} estrellas`}
                onPress={() => setStars(n)}
                hitSlop={6}>
                <ThemedText style={{ fontSize: 36, lineHeight: 42, color: n <= stars ? theme.primary : theme.border }}>
                  ★
                </ThemedText>
              </Pressable>
            ))}
          </View>
          <TextField
            label="Comentario (opcional)"
            value={comment}
            onChangeText={setComment}
            maxLength={500}
            multiline
            placeholder="Contale a otros cómo te fue"
            style={{ minHeight: 80, textAlignVertical: 'top', paddingTop: 12 }}
          />
          {error ? (
            <ThemedText type="small" style={{ color: theme.danger }}>
              {error}
            </ThemedText>
          ) : null}
          <Button title="Enviar calificación" disabled={stars === 0} loading={sending} onPress={send} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1.5,
    borderRadius: Radius.card,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  starsRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
});

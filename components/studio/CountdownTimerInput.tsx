'use client';

import { useEffect, useMemo, useState } from 'react';
import { set, unset, type StringInputProps } from 'sanity';
import { Box, Button, Card, Flex, Stack, Text, TextInput } from '@sanity/ui';

function toDatetimeLocalValue(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatRemaining(targetIso?: string, nowMs = Date.now()) {
  if (!targetIso) return null;
  const diff = new Date(targetIso).getTime() - nowMs;
  if (Number.isNaN(diff)) return 'Invalid date';
  if (diff <= 0) return 'Expired';

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86_400);
  const hours = Math.floor((totalSec % 86_400) / 3_600);
  const minutes = Math.floor((totalSec % 3_600) / 60);
  const seconds = totalSec % 60;
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

export function CountdownTimerInput(props: StringInputProps) {
  const { value, onChange, readOnly, elementProps } = props;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!value) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [value]);

  const countdown = useMemo(() => formatRemaining(value, now), [value, now]);

  const applyPresetHours = (hours: number) => {
    const next = new Date(Date.now() + hours * 3_600_000).toISOString();
    onChange(set(next));
  };

  return (
    <Stack gap={3}>
      <Flex gap={2} wrap="wrap" align="center">
        <input
          {...elementProps}
          type="datetime-local"
          disabled={readOnly}
          value={toDatetimeLocalValue(value)}
          onChange={(e) => {
            const raw = e.currentTarget.value;
            if (!raw) {
              onChange(unset());
              return;
            }
            const parsed = new Date(raw);
            onChange(Number.isNaN(parsed.getTime()) ? unset() : set(parsed.toISOString()));
          }}
        />
        {!readOnly && (
          <>
            <Button text="+1h" mode="ghost" fontSize={1} padding={2} onClick={() => applyPresetHours(1)} />
            <Button text="+24h" mode="ghost" fontSize={1} padding={2} onClick={() => applyPresetHours(24)} />
            <Button text="+3d" mode="ghost" fontSize={1} padding={2} onClick={() => applyPresetHours(72)} />
            {value && (
              <Button text="Clear" tone="critical" mode="ghost" fontSize={1} padding={2} onClick={() => onChange(unset())} />
            )}
          </>
        )}
      </Flex>

      {countdown && (
        <Card padding={2} radius={2} border tone={countdown === 'Expired' ? 'caution' : 'primary'}>
          <Flex justify="space-between" align="center" gap={3}>
            <Text size={1} weight="semibold">
              Live Preview: {countdown}
            </Text>
            <Box style={{ minWidth: 0 }}>
              <TextInput readOnly value={value ?? ''} fontSize={1} />
            </Box>
          </Flex>
        </Card>
      )}
    </Stack>
  );
}